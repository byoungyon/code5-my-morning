import { natalProfile } from "@/lib/natalProfile";
import { analyzeDay } from "@/lib/dayAnalysis";
import type { DayIljin } from "@/lib/iljin";

const { natal, birth, roles } = natalProfile;

export function analyzeNatalChart() {
  return {
    source: "만세력 1964-07-13 신시 · 갑진 신미 계해 경신",
    pillars: `${natal.year.hanja} ${natal.month.hanja} ${natal.day.hanja} ${natal.hour.hanja}`,
    dayMaster: natal.dayMaster.hanja,
    yongsin: roles.용신.element,
    heesin: roles.희신.element,
    gisin: roles.기신.element,
    gushin: roles.구신.element,
    hansin: roles.한신.element,
    clash: natalProfile.structures.natalHarm.name,
  };
}

export function buildBriefingPrompt() {
  return [
    "본인 전용 일진 브리핑이다. 명리 용어와 한자 병기를 유지하고, 비유·일상어 풀어쓰기를 쓰지 않는다.",
    `생년월일시: ${birth.lunar} (${birth.solar})`,
    `원국: ${natal.year.name}(${natal.year.hanja})년 · ${natal.month.name}(${natal.month.hanja})월 · ${natal.day.name}(${natal.day.hanja})일 · ${natal.hour.name}(${natal.hour.hanja})시`,
    `천간: 갑(甲) · 신(辛) · 계(癸) · 경(庚)`,
    `지지: 진(辰) · 미(未) · 해(亥) · 신(申)`,
    `일간: ${natal.dayMaster.name}(${natal.dayMaster.hanja})`,
    `용신 ${roles.용신.element}(${roles.용신.hanja}), 희신 ${roles.희신.element}(${roles.희신.hanja}), 기신 ${roles.기신.element}(${roles.기신.hanja}), 구신 ${roles.구신.element}(${roles.구신.hanja}), 한신 ${roles.한신.element}(${roles.한신.hanja}).`,
    `원국 지지: ${natalProfile.structures.natalHarm.summary}.`,
  ].join("\n");
}

export function buildDailySajuReading(iljin: DayIljin) {
  const stems = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"] as const;
  const branches = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"] as const;
  const analysis = analyzeDay(stems[iljin.stem], branches[iljin.branch]);
  return {
    analysis,
    actions: {
      luckyColor: { name: "남색", hex: "#1F3A5F", text: "용신 수(水) 대응 남색" },
      lunch: "용신 수(水) 기준, 과한 조열·토기운 음식은 줄인다.",
    },
  };
}

export function buildFallbackBriefing() {
  return {
    healthIntro: "일간 계(癸), 용신 수(水), 기신 토(土)의 극수와 구신 화(火)의 조열을 기준으로 당일 컨디션을 판정한다.",
  };
}
