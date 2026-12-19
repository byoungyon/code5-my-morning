import { colorFromDay, dayIndex, energyFromDay, dayRuleForDate, hourNotices, lifeCardsFromDay } from "@/lib/dayRules";
import type { DayLife } from "@/lib/dayLife";
import type { HourNotice } from "@/lib/dayAnalysis";

export type TipId = "outfit" | "umbrella" | "tea";

export function dayIndexFromIso(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return 0;
  return dayIndex(year, month, day);
}

export type MorningBriefing = {
  date: {
    iso: string;
    label: string;
    weekday: string;
  };
  iljin: {
    hangul: string;
    hanja: string;
  };
  weather: {
    place: string;
    asOf: string;
    condition: string;
    extra: string;
    temperature: string;
    feelsLike: string;
  };
  greeting: {
    message: string;
    tips: { id: TipId; label: string; text: string }[];
  };
  hours: HourNotice[];
  energy: {
    title: string;
    hanja: string;
    tags: string[];
    label: string;
    score: number;
    headline: string;
    parts: { label: string; role?: string; text: string; bullets?: { keyword: string; text: string }[] }[];
    conclusion: string;
    conductTitle: string;
    conduct: string;
    boostTitle: string;
    boost: string;
  };
  actions: {
    luckyColor: { name: string; hex: string; text: string };
    lunch: string;
  };
  life: DayLife;
};

const sample = dayRuleForDate(2026, 12, 19);

export const morningBriefing: MorningBriefing = {
  date: {
    iso: "2026-12-19",
    label: "12월 19일",
    weekday: "토요일",
  },
  iljin: {
    hangul: "정묘일",
    hanja: "丁卯日",
  },
  weather: {
    place: "오늘 날씨",
    asOf: "07:20",
    condition: "구름 많음",
    extra: "강수 거의 없음",
    temperature: "1°",
    feelsLike: "-3°",
  },
  greeting: {
    message: "서울 실황 기준 기온과 강수 여부를 기록한다.",
    tips: [
      { id: "outfit", label: "옷차림", text: "기온에 맞춰 겉옷을 조정한다." },
      { id: "umbrella", label: "우산", text: "강수 예보가 있으면 우산을 지참한다." },
      { id: "tea", label: "수분", text: "용신 수(水) 기준, 과한 화기 음식은 줄인다." },
    ],
  },
  hours: hourNotices(sample),
  energy: energyFromDay(sample),
  actions: {
    luckyColor: colorFromDay(sample),
    lunch: "용신 수(水) 기준, 과한 조열·토기운 음식은 줄인다.",
  },
  life: lifeCardsFromDay(sample),
};
