import { dayRuleForDate } from "@/lib/dayRules";

const STEMS = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"] as const;
const BRANCHES = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"] as const;
const ELEMENT_NAMES = ["목", "목", "화", "화", "토", "토", "금", "금", "수", "수"] as const;

export type SeoulNow = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  iso: string;
  label: string;
  weekday: string;
  asOf: string;
};

export type DayIljin = {
  hangul: string;
  hanja: string;
  elementName: (typeof ELEMENT_NAMES)[number];
  stem: number;
  branch: number;
};

function part(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes) {
  return parts.find((item) => item.type === type)?.value ?? "";
}

export function seoulNow(date = new Date()): SeoulNow {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const year = Number(part(parts, "year"));
  const month = Number(part(parts, "month"));
  const day = Number(part(parts, "day"));
  const hourValue = Number(part(parts, "hour"));
  const hour = hourValue === 24 ? 0 : hourValue;
  const minute = Number(part(parts, "minute"));
  const weekday = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    weekday: "long",
  }).format(date);

  return {
    year,
    month,
    day,
    hour,
    minute,
    iso: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    label: `${month}월 ${day}일`,
    weekday,
    asOf: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
  };
}

export function iljinForDate(year: number, month: number, day: number): DayIljin {
  const rule = dayRuleForDate(year, month, day);
  const stem = STEMS.indexOf(rule.stem as (typeof STEMS)[number]);
  const branch = BRANCHES.indexOf(rule.branch as (typeof BRANCHES)[number]);
  return {
    hangul: `${rule.ganji}일`,
    hanja: `${rule.hanja}日`,
    elementName: ELEMENT_NAMES[stem] ?? "수",
    stem,
    branch,
  };
}
