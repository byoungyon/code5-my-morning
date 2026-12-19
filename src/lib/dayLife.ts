export type LifeBullet = { keyword: string; text: string };

export type LifeCard = {
  title: string;
  bullets: LifeBullet[];
};

export type DayLife = {
  health: LifeCard;
  work: LifeCard;
  money: LifeCard;
};

export type DayLifeInput = {
  stem_role: string;
  branch_role: string;
  score: number;
  signals?: string[];
};

function roles(day: DayLifeInput) {
  const set = new Set([day.stem_role, day.branch_role]);
  return {
    fire: set.has("구신"),
    earth: set.has("기신"),
    wood: set.has("한신"),
    water: set.has("용신"),
    metal: set.has("희신"),
  };
}

function volatile(day: DayLifeInput) {
  return (day.signals ?? []).some((signal) => /충|형|파|해/.test(signal));
}

function healthCard(day: DayLifeInput): LifeCard {
  const role = roles(day);
  const weak = role.fire
    ? "수(水) 저하·화(火) 상승 → **신장·순환기·안구 피로** 주의"
    : role.earth
      ? "토(土) 과다 → **비위·소화·관절** 주의"
      : role.wood
        ? "목(木) 과다 → **간·근골·안구** 주의"
        : "수(水)·금(金) 기준 → **신장·호흡** 컨디션 점검";
  const care = role.fire
    ? "수분 섭취, 열성 음식·카페인 자제, 오후 휴식 확보"
    : role.earth
      ? "소식과 수분 보충, 짠 음식 자제, 가벼운 보행"
      : role.wood
        ? "수면 확보, 과로 자제, 눈 휴식"
        : "수분 유지, 규칙적 식사, 과한 한기 노출 자제";

  return {
    title: "건강",
    bullets: [
      { keyword: "취약 부위", text: weak },
      { keyword: "관리", text: care },
    ],
  };
}

function workCard(day: DayLifeInput): LifeCard {
  const clash = volatile(day);
  const progress =
    day.score >= 4
      ? "신규 착수·조건 변경 보류, 기존 진행 건 점검 우선"
      : clash || day.score >= 3
        ? "일정 변경·신규 착수 최소화, 기존 진행 건 마감 우선"
        : day.score <= 0
          ? "기존 계획 착수·정리 진행"
          : "신규 확장 자제, 진행 중 업무 점검 우선";
  const people =
    day.score >= 4 || clash
      ? "구두 합의 배제, 주요 일정·내용 텍스트 기록 남기기"
      : day.score <= 0
        ? "합의 내용 재확인, 일정 공유"
        : "주요 일정·내용 기록 유지";

  return {
    title: "일",
    bullets: [
      { keyword: "진행 기준", text: progress },
      { keyword: "문서·대인", text: people },
    ],
  };
}

function moneyCard(day: DayLifeInput): LifeCard {
  const role = roles(day);
  const clash = volatile(day);
  const spend =
    day.score >= 4 && role.fire
      ? "신규 결제·충동 지출 차단, 불필요한 이동·교류 비용 절감"
      : role.fire
        ? "확장 지출·충동 결제 제한, 불필요 비용 절감"
        : role.water
          ? "대여·분담 요청 보류, 공동 지출 점검"
          : role.earth
            ? "고정비·책임 비용 점검, 신규 약정 보류"
            : "기존 지출 유지, 불필요 항목 정리";
  const settle =
    day.score >= 4 || clash
      ? "기존 정산·계약 내역의 수치 오차 재확인"
      : "예정 정산·계약 일정 확인";

  return {
    title: "돈",
    bullets: [
      { keyword: "지출 관리", text: spend },
      { keyword: "정산", text: settle },
    ],
  };
}

export function lifeFromDay(day: DayLifeInput): DayLife {
  return {
    health: healthCard(day),
    work: workCard(day),
    money: moneyCard(day),
  };
}
