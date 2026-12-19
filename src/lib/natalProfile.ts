export const natalProfile = {
  name: "코드파이브",
  appName: "My Morning",
  birth: {
    lunar: "1964년 음력 06월 05일",
    solar: "양력 1964년 7월 13일 신시",
    clock: "16시 00분",
    hour: 16,
  },
  natal: {
    year: { name: "갑진", hanja: "甲辰", stem: "갑", stemHanja: "甲", branch: "진", branchHanja: "辰" },
    month: { name: "신미", hanja: "辛未", stem: "신", stemHanja: "辛", branch: "미", branchHanja: "未" },
    day: { name: "계해", hanja: "癸亥", stem: "계", stemHanja: "癸", branch: "해", branchHanja: "亥" },
    hour: { name: "경신", hanja: "庚申", stem: "경", stemHanja: "庚", branch: "신", branchHanja: "申" },
    dayMaster: { name: "계수", hanja: "癸水" },
  },
  stems: ["갑", "신", "계", "경"] as const,
  branches: ["진", "미", "해", "신"] as const,
  roles: {
    용신: { element: "수", hanja: "水" },
    희신: { element: "금", hanja: "金" },
    기신: { element: "토", hanja: "土" },
    구신: { element: "화", hanja: "火" },
    한신: { element: "목", hanja: "木" },
  },
  structures: {
    natalHarm: {
      name: "신해해",
      hanja: "申亥害",
      summary: "일지 해(亥)와 시지 신(申)의 육해",
    },
    natalHalf: [
      "신자진 수국 반합(申辰)",
      "해미 목국 반합(亥未)",
    ],
  },
} as const;

export const ROLE_ORDER = ["용신", "희신", "기신", "구신", "한신"] as const;
