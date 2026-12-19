export const STEMS = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"] as const;
export const BRANCHES = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"] as const;
export const STEM_HANJA = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const;
export const BRANCH_HANJA = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;

export type Stem = (typeof STEMS)[number];
export type Branch = (typeof BRANCHES)[number];
export type ElementKo = "목" | "화" | "토" | "금" | "수";
export type RoleName = "용신" | "희신" | "기신" | "구신" | "한신";
export type Unseong =
  | "장생"
  | "목욕"
  | "관대"
  | "건록"
  | "제왕"
  | "쇠"
  | "병"
  | "사"
  | "묘"
  | "절"
  | "태"
  | "양";

export const STEM_ELEMENT: Record<Stem, ElementKo> = {
  갑: "목",
  을: "목",
  병: "화",
  정: "화",
  무: "토",
  기: "토",
  경: "금",
  신: "금",
  임: "수",
  계: "수",
};

export const BRANCH_ELEMENT: Record<Branch, ElementKo> = {
  자: "수",
  축: "토",
  인: "목",
  묘: "목",
  진: "토",
  사: "화",
  오: "화",
  미: "토",
  신: "금",
  유: "금",
  술: "토",
  해: "수",
};

export const BRANCH_MAIN_STEM: Record<Branch, Stem> = {
  자: "계",
  축: "기",
  인: "갑",
  묘: "을",
  진: "무",
  사: "병",
  오: "정",
  미: "기",
  신: "경",
  유: "신",
  술: "무",
  해: "임",
};

export const ELEMENT_ROLE: Record<ElementKo, RoleName> = {
  수: "용신",
  금: "희신",
  토: "기신",
  화: "구신",
  목: "한신",
};

export const ROLE_ELEMENT: Record<RoleName, ElementKo> = {
  용신: "수",
  희신: "금",
  기신: "토",
  구신: "화",
  한신: "목",
};

const GENERATES: Record<ElementKo, ElementKo> = {
  목: "화",
  화: "토",
  토: "금",
  금: "수",
  수: "목",
};

const CONTROLS: Record<ElementKo, ElementKo> = {
  목: "토",
  화: "금",
  토: "수",
  금: "목",
  수: "화",
};

const STEM_HAP: Array<[Stem, Stem, ElementKo, string]> = [
  ["갑", "기", "토", "갑기합"],
  ["을", "경", "금", "을경합"],
  ["병", "신", "수", "병신합"],
  ["정", "임", "목", "정임합"],
  ["무", "계", "화", "무계합"],
];

const STEM_CHONG: Array<[Stem, Stem, string]> = [
  ["갑", "경", "갑경충"],
  ["을", "신", "을신충"],
  ["병", "임", "병임충"],
  ["정", "계", "정계충"],
];

const BRANCH_CHONG: Array<[Branch, Branch, string]> = [
  ["자", "오", "자오충"],
  ["축", "미", "축미충"],
  ["인", "신", "인신충"],
  ["묘", "유", "묘유충"],
  ["진", "술", "진술충"],
  ["사", "해", "사해충"],
];

const BRANCH_YUKHAP: Array<[Branch, Branch, ElementKo, string]> = [
  ["자", "축", "토", "자축합"],
  ["인", "해", "목", "인해합"],
  ["묘", "술", "화", "묘술합"],
  ["진", "유", "금", "진유합"],
  ["사", "신", "수", "사신합"],
  ["오", "미", "화", "오미합"],
];

const BRANCH_HAE: Array<[Branch, Branch, string]> = [
  ["자", "미", "자미해"],
  ["축", "오", "축오해"],
  ["인", "사", "인사해"],
  ["묘", "진", "묘진해"],
  ["신", "해", "신해해"],
  ["유", "술", "유술해"],
];

const BRANCH_PA: Array<[Branch, Branch, string]> = [
  ["자", "유", "자유파"],
  ["축", "진", "축진파"],
  ["인", "해", "인해파"],
  ["묘", "오", "묘오파"],
  ["사", "신", "사신파"],
  ["미", "술", "미술파"],
];

const SAMHAP: Array<{ branches: [Branch, Branch, Branch]; element: ElementKo; name: string }> = [
  { branches: ["신", "자", "진"], element: "수", name: "신자진 수국" },
  { branches: ["해", "묘", "미"], element: "목", name: "해묘미 목국" },
  { branches: ["인", "오", "술"], element: "화", name: "인오술 화국" },
  { branches: ["사", "유", "축"], element: "금", name: "사유축 금국" },
];

const BANGHAP: Array<{ branches: [Branch, Branch, Branch]; element: ElementKo; name: string }> = [
  { branches: ["해", "자", "축"], element: "수", name: "해자축 북방수" },
  { branches: ["인", "묘", "진"], element: "목", name: "인묘진 동방목" },
  { branches: ["사", "오", "미"], element: "화", name: "사오미 남방화" },
  { branches: ["신", "유", "술"], element: "금", name: "신유술 서방금" },
];

const UNSEONG_ORDER: Unseong[] = ["장생", "목욕", "관대", "건록", "제왕", "쇠", "병", "사", "묘", "절", "태", "양"];

const JANGSAENG_BRANCH: Record<Stem, Branch> = {
  갑: "해",
  을: "오",
  병: "인",
  정: "유",
  무: "인",
  기: "유",
  경: "사",
  신: "자",
  임: "신",
  계: "묘",
};

export const NATAL_STEMS: Array<{ palace: "년간" | "월간" | "일간" | "시간"; stem: Stem; hanja: string }> = [
  { palace: "년간", stem: "갑", hanja: "甲" },
  { palace: "월간", stem: "신", hanja: "辛" },
  { palace: "일간", stem: "계", hanja: "癸" },
  { palace: "시간", stem: "경", hanja: "庚" },
];

export const NATAL_BRANCHES: Array<{ palace: "년지" | "월지" | "일지" | "시지"; branch: Branch; hanja: string }> = [
  { palace: "년지", branch: "진", hanja: "辰" },
  { palace: "월지", branch: "미", hanja: "未" },
  { palace: "일지", branch: "해", hanja: "亥" },
  { palace: "시지", branch: "신", hanja: "申" },
];

export const HOUR_SLOTS = [
  { name: "자시", branch: "자" as Branch, time: "23:30~01:30" },
  { name: "축시", branch: "축" as Branch, time: "01:30~03:30" },
  { name: "인시", branch: "인" as Branch, time: "03:30~05:30" },
  { name: "묘시", branch: "묘" as Branch, time: "05:30~07:30" },
  { name: "진시", branch: "진" as Branch, time: "07:30~09:30" },
  { name: "사시", branch: "사" as Branch, time: "09:30~11:30" },
  { name: "오시", branch: "오" as Branch, time: "11:30~13:30" },
  { name: "미시", branch: "미" as Branch, time: "13:30~15:30" },
  { name: "신시", branch: "신" as Branch, time: "15:30~17:30" },
  { name: "유시", branch: "유" as Branch, time: "17:30~19:30" },
  { name: "술시", branch: "술" as Branch, time: "19:30~21:30" },
  { name: "해시", branch: "해" as Branch, time: "21:30~23:30" },
] as const;

export const ACTIVE_HOURS = HOUR_SLOTS.filter((slot) =>
  ["묘시", "진시", "사시", "오시", "미시", "신시", "유시", "술시"].includes(slot.name),
);

export function stemIndex(stem: string) {
  return STEMS.indexOf(stem as Stem);
}

export function branchIndex(branch: string) {
  return BRANCHES.indexOf(branch as Branch);
}

export function stemHanja(stem: string) {
  return STEM_HANJA[stemIndex(stem)] ?? stem;
}

export function branchHanja(branch: string) {
  return BRANCH_HANJA[branchIndex(branch)] ?? branch;
}

export function isStem(value: string): value is Stem {
  return STEMS.includes(value as Stem);
}

export function isBranch(value: string): value is Branch {
  return BRANCHES.includes(value as Branch);
}

export function tenGod(dayStem: Stem, otherStem: Stem) {
  const day = stemIndex(dayStem);
  const other = stemIndex(otherStem);
  const rel = (Math.floor(other / 2) - Math.floor(day / 2) + 5) % 5;
  const same = day % 2 === other % 2;
  const names = [
    ["비견", "겁재"],
    ["식신", "상관"],
    ["편재", "정재"],
    ["편관", "정관"],
    ["편인", "정인"],
  ] as const;
  return names[rel][same ? 0 : 1];
}

export function twelveUnseong(stem: Stem, branch: Branch): Unseong {
  const start = branchIndex(JANGSAENG_BRANCH[stem]);
  const target = branchIndex(branch);
  const yang = stemIndex(stem) % 2 === 0;
  const offset = yang ? (target - start + 12) % 12 : (start - target + 12) % 12;
  return UNSEONG_ORDER[offset];
}

export function unseongPower(stage: Unseong): "실속" | "중간" | "무실속" {
  if (stage === "장생" || stage === "관대" || stage === "건록" || stage === "제왕") return "실속";
  if (stage === "사" || stage === "묘" || stage === "절" || stage === "태") return "무실속";
  return "중간";
}

export function pairMatch<T extends string>(left: T, right: T, a: T, b: T) {
  return (left === a && right === b) || (left === b && right === a);
}

export function stemHap(a: Stem, b: Stem) {
  return STEM_HAP.find(([left, right]) => pairMatch(a, b, left, right)) ?? null;
}

export function stemChong(a: Stem, b: Stem) {
  return STEM_CHONG.find(([left, right]) => pairMatch(a, b, left, right)) ?? null;
}

export function stemKeuk(a: Stem, b: Stem) {
  const left = STEM_ELEMENT[a];
  const right = STEM_ELEMENT[b];
  if (CONTROLS[left] === right) return { from: a, to: b, text: `${a}(${stemHanja(a)})克${b}(${stemHanja(b)})` };
  if (CONTROLS[right] === left) return { from: b, to: a, text: `${b}(${stemHanja(b)})克${a}(${stemHanja(a)})` };
  return null;
}

export function branchChong(a: Branch, b: Branch) {
  return BRANCH_CHONG.find(([left, right]) => pairMatch(a, b, left, right))?.[2] ?? null;
}

export function branchYukhap(a: Branch, b: Branch) {
  return BRANCH_YUKHAP.find(([left, right]) => pairMatch(a, b, left, right)) ?? null;
}

export function branchHae(a: Branch, b: Branch) {
  return BRANCH_HAE.find(([left, right]) => pairMatch(a, b, left, right))?.[2] ?? null;
}

export function branchPa(a: Branch, b: Branch) {
  return BRANCH_PA.find(([left, right]) => pairMatch(a, b, left, right))?.[2] ?? null;
}

export function branchHyeong(a: Branch, b: Branch, present: Iterable<Branch> = [a, b]) {
  if (a === b && (a === "진" || a === "오" || a === "유" || a === "해")) return `${a}${a}자형`;
  const pool = new Set(present);
  const groups = [
    { set: ["인", "사", "신"] as Branch[], name: "인사신 삼형" },
    { set: ["축", "술", "미"] as Branch[], name: "축술미 삼형" },
    { set: ["자", "묘"] as Branch[], name: "자묘형" },
  ];
  const group = groups.find((item) => item.set.includes(a) && item.set.includes(b) && a !== b);
  if (!group) return null;
  if (group.set.length === 2 || group.set.every((branch) => pool.has(branch))) return group.name;
  return `${group.set.filter((branch) => branch === a || branch === b).join("")}형`;
}

export function generates(from: ElementKo, to: ElementKo) {
  return GENERATES[from] === to;
}

export function controls(from: ElementKo, to: ElementKo) {
  return CONTROLS[from] === to;
}

export function roleOfElement(element: ElementKo) {
  return ELEMENT_ROLE[element];
}

export function roleOfStem(stem: Stem) {
  return ELEMENT_ROLE[STEM_ELEMENT[stem]];
}

export function roleOfBranch(branch: Branch) {
  return ELEMENT_ROLE[BRANCH_ELEMENT[branch]];
}

type HapHit = {
  branches: [Branch, Branch, Branch];
  element: ElementKo;
  name: string;
  kind: "삼합" | "반합" | "방합" | "방합반";
  present: Branch[];
};

export function samhapHits(dayBranch: Branch, extras: Branch[] = []): HapHit[] {
  const pool = new Set<Branch>([...NATAL_BRANCHES.map((item) => item.branch), dayBranch, ...extras]);
  const hits: HapHit[] = [];
  for (const group of SAMHAP) {
    const present = group.branches.filter((branch) => pool.has(branch));
    if (!present.includes(dayBranch) && extras.every((item) => !group.branches.includes(item))) continue;
    if (present.length === 3) hits.push({ ...group, kind: "삼합", present });
    else if (present.length === 2 && present.includes(dayBranch)) {
      hits.push({ ...group, kind: "반합", present, name: `${present.join("")} ${group.element}국` });
    }
  }
  return hits;
}

export function banghapHits(dayBranch: Branch, extras: Branch[] = []): HapHit[] {
  const pool = new Set<Branch>([...NATAL_BRANCHES.map((item) => item.branch), dayBranch, ...extras]);
  const hits: HapHit[] = [];
  for (const group of BANGHAP) {
    const present = group.branches.filter((branch) => pool.has(branch));
    if (!present.includes(dayBranch) && extras.every((item) => !group.branches.includes(item))) continue;
    if (present.length === 3) hits.push({ ...group, kind: "방합", present });
    else if (present.length === 2 && present.includes(dayBranch)) {
      hits.push({ ...group, kind: "방합반", present, name: present.join("") });
    }
  }
  return hits;
}

export function natalBranchSet(dayBranch: Branch, hourBranch?: Branch) {
  return [...NATAL_BRANCHES.map((item) => item.branch), dayBranch, ...(hourBranch ? [hourBranch] : [])];
}
