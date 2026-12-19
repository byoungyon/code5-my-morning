import rules from "@/data/saju_day_rules.json";
import { hourNoticesFor, type DayRole, type HourNotice } from "@/lib/dayAnalysis";
import { lifeFromDay, type DayLife } from "@/lib/dayLife";

export type { DayRole, HourNotice, HourBadge } from "@/lib/dayAnalysis";

export type DayRule = {
  index: number;
  ganji: string;
  hanja: string;
  stem: string;
  branch: string;
  score: number;
  level: string;
  label: string;
  stem_role: DayRole;
  branch_role: DayRole;
  signals?: string[];
  hour_amplify?: string[];
  narrative: {
    title: string;
    headline: string;
    parts: { label: string; role?: string; text: string; bullets?: { keyword: string; text: string }[] }[];
    conclusion?: string;
    conduct_title: string;
    conduct: string;
    boost_title: string;
    boost: string;
  };
  life?: DayLife;
};

const data = rules as {
  meta: { day_cycle: { reference_date: string; length: number } };
  days: DayRule[];
};

function utcDay(year: number, month: number, day: number) {
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

export function dayIndex(year: number, month: number, day: number) {
  const [refYear, refMonth, refDay] = data.meta.day_cycle.reference_date.split("-").map(Number);
  const diff = utcDay(year, month, day) - utcDay(refYear, refMonth, refDay);
  const length = data.meta.day_cycle.length;
  return ((diff % length) + length) % length;
}

export function dayRuleForDate(year: number, month: number, day: number) {
  const index = dayIndex(year, month, day);
  const rule = data.days.find((item) => item.index === index) ?? data.days[index];
  if (!rule) throw new Error(`일진 규칙을 찾지 못했습니다. index ${index}`);
  return rule;
}

export function colorFromDay(day: DayRule) {
  const water = day.stem_role === "용신" || day.branch_role === "용신";
  const metal = day.stem_role === "희신" || day.branch_role === "희신";
  if (water) {
    return {
      name: "남색",
      hex: "#1F3A5F",
      text: "용신 수(水)에 대응하는 남색이다. 흑·남 계열로 수기를 유지한다.",
    };
  }
  if (metal) {
    return {
      name: "백색",
      hex: "#D9D3C7",
      text: "희신 금(金)에 대응하는 백색이다. 금생수로 용신 수(水)를 보조한다.",
    };
  }
  return {
    name: "남색",
    hex: "#1F3A5F",
    text: "기신 토(土)·구신 화(火)가 있는 날은 용신 수(水)의 남색을 기준으로 보정한다.",
  };
}

export function teaFromDay(day: DayRule) {
  if (day.stem_role === "기신" || day.branch_role === "기신") return "기신 토(土) 극수, 수분 보충";
  if (day.stem_role === "구신" || day.branch_role === "구신") return "구신 화(火) 조열, 수기 유지";
  if (day.stem_role === "용신" || day.branch_role === "용신") return "용신 수(水) 유입, 담백한 수분";
  return "용신 수(水) 기준, 과한 화기 음식은 줄인다.";
}

export function hourNotices(day: DayRule): HourNotice[] {
  return hourNoticesFor(day.stem, day.branch, day.hour_amplify ?? []);
}

function tagsFor(day: DayRule) {
  const tags = [`#${day.stem_role}`, `#${day.branch_role}`];
  for (const signal of day.signals ?? []) {
    if (/충|형|해/.test(signal)) tags.push(`#${signal}`);
    if (tags.length >= 4) break;
  }
  return [...new Set(tags)].slice(0, 4);
}

export function lifeCardsFromDay(day: DayRule) {
  return day.life ?? lifeFromDay(day);
}

export function energyFromDay(day: DayRule) {
  return {
    title: day.narrative.title,
    hanja: day.hanja,
    tags: tagsFor(day),
    label: day.label,
    score: day.score,
    headline: day.narrative.headline,
    parts: day.narrative.parts,
    conclusion: day.narrative.conclusion ?? "",
    conductTitle: day.narrative.conduct_title,
    conduct: day.narrative.conduct,
    boostTitle: day.narrative.boost_title,
    boost: day.narrative.boost,
  };
}
