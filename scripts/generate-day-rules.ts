import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeDay } from "../src/lib/dayAnalysis";
import { lifeFromDay } from "../src/lib/dayLife";
import { BRANCHES, STEMS } from "../src/lib/myeongri";

const days = Array.from({ length: 60 }, (_, index) => {
  const stem = STEMS[index % 10];
  const branch = BRANCHES[index % 12];
  const analysis = analyzeDay(stem, branch);
  return {
    index,
    ganji: analysis.ganji,
    hanja: analysis.hanja,
    stem,
    branch,
    score: analysis.score,
    level: analysis.level,
    label: analysis.label,
    special: analysis.ganji === "계해" ? "일주복음" : analysis.ganji === "정사" ? "일충" : null,
    signals: analysis.signals,
    hour_amplify: analysis.hourAmplify,
    stem_role: analysis.stemRole,
    branch_role: analysis.branchRole,
    stem_hits: analysis.stemHits,
    branch_hits: analysis.branchHits,
    unseong: analysis.unseong,
    day_master_unseong: analysis.dayMasterUnseong,
    narrative: analysis.narrative,
    life: lifeFromDay({
      stem_role: analysis.stemRole,
      branch_role: analysis.branchRole,
      score: analysis.score,
      signals: analysis.signals,
    }),
  };
});

const payload = {
  meta: {
    natal: {
      year: "갑진",
      month: "신미",
      day: "계해",
      hour: "경신",
    },
    natal_relations: ["신해해(일지-시지)", "신진 반합(시지-년지)", "해미 반합(일지-월지)"],
    level_scale: {
      "0": { id: "normal", label: "평범" },
      "1": { id: "low", label: "가볍게 주의" },
      "2": { id: "mid", label: "살피기" },
      "3": { id: "high", label: "조심" },
      "4": { id: "peak", label: "특히 조심" },
      "-1": { id: "good", label: "용희 유입" },
    },
    day_cycle: {
      reference_date: "2000-01-07",
      reference_ganji: "갑자",
      length: 60,
      note: "일진은 자정 기준이다. 자시(23:30~) 학파는 하루 차이가 날 수 있다.",
    },
    notation: "천간·지지는 갑(甲), 자(子)처럼 한글과 한자를 병기한다.",
    narrative_format: "천간 선제 타격 및 궁위 → 12운성 귀착 → 지지 합충형파해",
    element_roles: {
      용신: "수",
      희신: "금",
      기신: "토",
      구신: "화",
      한신: "목",
    },
    scoring: "일간 천간충 +3, 기타 천간충 +2, 지지충 +2, 형 +1, 기신·구신 가중. 일간충과 기구신 중첩 또는 복수 지지충은 4.",
  },
  days,
};

const out = join(dirname(fileURLToPath(import.meta.url)), "../src/data/saju_day_rules.json");
writeFileSync(out, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
console.log(`wrote ${days.length} days to ${out}`);
const jeongmyo = days.find((day) => day.ganji === "정묘");
console.log(JSON.stringify(jeongmyo, null, 2));
