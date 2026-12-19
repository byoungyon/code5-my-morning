import {
  ACTIVE_HOURS,
  BRANCH_ELEMENT,
  BRANCH_MAIN_STEM,
  NATAL_BRANCHES,
  NATAL_STEMS,
  STEM_ELEMENT,
  banghapHits,
  branchChong,
  branchHae,
  branchHanja,
  branchHyeong,
  branchPa,
  branchYukhap,
  isBranch,
  isStem,
  roleOfBranch,
  roleOfElement,
  roleOfStem,
  samhapHits,
  stemChong,
  stemHanja,
  stemHap,
  stemKeuk,
  tenGod,
  twelveUnseong,
  unseongPower,
  type Branch,
  type RoleName,
  type Stem,
} from "@/lib/myeongri";

export type DayRole = RoleName;

export type NarrativeBullet = { keyword: string; text: string };

export type StemHit = {
  palace: string;
  kind: "합" | "충" | "극" | "비화";
  name: string;
  detail: string;
  damaged?: boolean;
};

export type BranchHit = {
  palace: string;
  kind: "충" | "형" | "파" | "해" | "육합" | "삼합" | "반합" | "방합" | "복음";
  name: string;
  detail: string;
};

export type DayAnalysis = {
  stem: Stem;
  branch: Branch;
  ganji: string;
  hanja: string;
  stemGod: string;
  branchGod: string;
  stemRole: DayRole;
  branchRole: DayRole;
  stemHits: StemHit[];
  branchHits: BranchHit[];
  unseong: Array<{ palace: string; branch: Branch; stage: string; power: string }>;
  dayMasterUnseong: string;
  signals: string[];
  score: number;
  level: string;
  label: string;
  hourAmplify: string[];
  narrative: {
    title: string;
    headline: string;
    parts: { label: string; role?: string; text: string; bullets: NarrativeBullet[] }[];
    conclusion: string;
    conduct_title: string;
    conduct: string;
    boost_title: string;
    boost: string;
  };
};

function hasBatchim(word: string) {
  const code = word.charCodeAt(word.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return false;
  return (code - 0xac00) % 28 !== 0;
}

function gwa(hangul: string, hanja?: string) {
  const particle = hasBatchim(hangul) ? "과" : "와";
  return hanja ? `${hangul}(${hanja})${particle}` : `${hangul}${particle}`;
}

function euro(word: string) {
  const code = word.charCodeAt(word.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return `${word}로`;
  const jong = (code - 0xac00) % 28;
  return `${word}${jong === 0 || jong === 8 ? "로" : "으로"}`;
}

function iga(word: string) {
  return `${word}${hasBatchim(word) ? "이" : "가"}`;
}

function labeled(hangul: string, hanja: string) {
  return `${hangul}(${hanja})`;
}

function subj(hangul: string, hanja: string) {
  return `${labeled(hangul, hanja)}${hasBatchim(hangul) ? "이" : "가"}`;
}

function ro(hangul: string, hanja: string) {
  const code = hangul.charCodeAt(hangul.length - 1);
  const jong = code >= 0xac00 && code <= 0xd7a3 ? (code - 0xac00) % 28 : 0;
  return `${labeled(hangul, hanja)}${jong === 0 || jong === 8 ? "로" : "으로"}`;
}

const LEVELS = [
  { score: -1, id: "good", label: "용희 유입" },
  { score: 0, id: "normal", label: "평범" },
  { score: 1, id: "low", label: "가볍게 주의" },
  { score: 2, id: "mid", label: "살피기" },
  { score: 3, id: "high", label: "조심" },
  { score: 4, id: "peak", label: "특히 조심" },
] as const;

function palaceStemHits(incoming: Stem): StemHit[] {
  const hits: StemHit[] = [];
  let priorDamage = false;

  for (const palace of NATAL_STEMS) {
    const hap = stemHap(incoming, palace.stem);
    const chong = stemChong(incoming, palace.stem);
    const keuk = stemKeuk(incoming, palace.stem);
    const same = incoming === palace.stem;

    if (chong) {
      hits.push({
        palace: palace.palace,
        kind: "충",
        name: chong[2],
        detail: `${subj(incoming, stemHanja(incoming))} ${palace.palace} ${gwa(palace.stem, palace.hanja)} ${chong[2]}한다.`,
      });
      priorDamage = true;
      continue;
    }

    if (hap) {
      const hapRole = roleOfElement(hap[2]);
      hits.push({
        palace: palace.palace,
        kind: "합",
        name: hap[3],
        damaged: priorDamage,
        detail: priorDamage
          ? `${subj(incoming, stemHanja(incoming))} ${palace.palace} ${gwa(palace.stem, palace.hanja)} ${hap[3]}하여 ${hap[2]}(${hapRole})로 화하려 하나, 앞선 궁위에서 충·극이 먼저 성립하여 합력이 훼손된다.`
          : `${subj(incoming, stemHanja(incoming))} ${palace.palace} ${gwa(palace.stem, palace.hanja)} ${hap[3]}한다. 합화 오행은 ${hap[2]}이며 역할은 ${hapRole}이다.`,
      });
      continue;
    }

    if (keuk) {
      hits.push({
        palace: palace.palace,
        kind: "극",
        name: `${incoming}${palace.stem}극`,
        detail: `${gwa(incoming, stemHanja(incoming))} ${palace.palace} ${palace.stem}(${palace.hanja}) 사이에 ${keuk.text}의 극이 성립한다.`,
      });
      priorDamage = true;
      continue;
    }

    if (same) {
      hits.push({
        palace: palace.palace,
        kind: "비화",
        name: `${incoming}${palace.stem}비화`,
        detail: `${subj(incoming, stemHanja(incoming))} ${palace.palace} ${gwa(palace.stem, palace.hanja)} 동일 천간으로 비화한다.`,
      });
    }
  }

  return hits;
}

function branchPool(dayBranch: Branch, hourBranch?: Branch) {
  return [...NATAL_BRANCHES.map((item) => item.branch), dayBranch, ...(hourBranch ? [hourBranch] : [])];
}

function palaceBranchHits(incoming: Branch): BranchHit[] {
  const hits: BranchHit[] = [];
  const pool = branchPool(incoming);

  for (const palace of NATAL_BRANCHES) {
    if (incoming === palace.branch) {
      hits.push({
        palace: palace.palace,
        kind: "복음",
        name: `${palace.palace}복음`,
        detail: `일진 지지 ${subj(incoming, branchHanja(incoming))} ${palace.palace} ${gwa(palace.branch, palace.hanja)} 복음한다.`,
      });
    }

    const chong = branchChong(incoming, palace.branch);
    if (chong) {
      hits.push({
        palace: palace.palace,
        kind: "충",
        name: chong,
        detail: `${subj(incoming, branchHanja(incoming))} ${palace.palace} ${gwa(palace.branch, palace.hanja)} ${chong}한다.`,
      });
    }

    const hyeong = branchHyeong(incoming, palace.branch, pool);
    if (hyeong) {
      hits.push({
        palace: palace.palace,
        kind: "형",
        name: hyeong,
        detail: `${subj(incoming, branchHanja(incoming))} ${palace.palace} ${gwa(palace.branch, palace.hanja)} ${hyeong}한다.`,
      });
    }

    const pa = branchPa(incoming, palace.branch);
    if (pa) {
      hits.push({
        palace: palace.palace,
        kind: "파",
        name: pa,
        detail: `${subj(incoming, branchHanja(incoming))} ${palace.palace} ${gwa(palace.branch, palace.hanja)} ${pa}한다.`,
      });
    }

    const hae = branchHae(incoming, palace.branch);
    if (hae) {
      hits.push({
        palace: palace.palace,
        kind: "해",
        name: hae,
        detail: `${subj(incoming, branchHanja(incoming))} ${palace.palace} ${gwa(palace.branch, palace.hanja)} ${hae}한다.`,
      });
    }

    const yukhap = branchYukhap(incoming, palace.branch);
    if (yukhap) {
      const hapRole = roleOfElement(yukhap[2]);
      hits.push({
        palace: palace.palace,
        kind: "육합",
        name: yukhap[3],
        detail: `${subj(incoming, branchHanja(incoming))} ${palace.palace} ${gwa(palace.branch, palace.hanja)} ${yukhap[3]}한다. 합화 오행은 ${yukhap[2]}이며 역할은 ${hapRole}이다.`,
      });
    }
  }

  for (const group of samhapHits(incoming)) {
    hits.push({
      palace: "원국",
      kind: group.kind === "삼합" ? "삼합" : "반합",
      name: group.name,
      detail:
        group.kind === "삼합"
          ? `일진 ${subj(incoming, branchHanja(incoming))} 원국 지지와 ${group.name} 삼합을 완성한다. 국 오행은 ${group.element}이며 역할은 ${roleOfElement(group.element)}이다.`
          : `일진 ${subj(incoming, branchHanja(incoming))} 원국 지지와 ${group.name} 반합을 이룬다. 국 오행은 ${group.element}이며 역할은 ${roleOfElement(group.element)}이다.`,
    });
  }

  for (const group of banghapHits(incoming)) {
    hits.push({
      palace: "원국",
      kind: "방합",
      name: group.name,
      detail:
        group.kind === "방합"
          ? `일진 ${subj(incoming, branchHanja(incoming))} 원국 지지와 ${group.name} 방합을 완성한다. 오행은 ${group.element}이며 역할은 ${roleOfElement(group.element)}이다.`
          : `일진 ${subj(incoming, branchHanja(incoming))} 원국 지지와 ${group.name} 방합 일부를 이룬다. 오행은 ${group.element}이며 역할은 ${roleOfElement(group.element)}이다.`,
    });
  }

  const natalHasSinHae = true;
  if (natalHasSinHae && (incoming === "신" || incoming === "해")) {
    const already = hits.some((hit) => hit.name === "신해해" && hit.kind === "해");
    if (!already) {
      hits.push({
        palace: "원국",
        kind: "해",
        name: "신해해",
        detail: `원국 일지 해(亥)와 시지 신(申)의 신해해가 일진 ${ro(incoming, branchHanja(incoming))} 재차 동한다.`,
      });
    }
  }

  return hits;
}

function unseongRows(stem: Stem) {
  return NATAL_BRANCHES.map((palace) => {
    const stage = twelveUnseong(stem, palace.branch);
    return {
      palace: palace.palace,
      branch: palace.branch,
      stage,
      power: unseongPower(stage),
    };
  });
}

function scoreDay(stemHits: StemHit[], branchHits: BranchHit[], stemRole: DayRole, branchRole: DayRole) {
  let score = 0;
  const dayClash = stemHits.some((hit) => hit.kind === "충" && hit.palace === "일간");
  const otherClash = stemHits.some((hit) => hit.kind === "충" && hit.palace !== "일간");
  const branchClash = branchHits.filter((hit) => hit.kind === "충").length;
  const punishment = branchHits.filter((hit) => hit.kind === "형").length;
  const harm = branchHits.filter((hit) => hit.kind === "해" || hit.kind === "파").length;
  const gisinCount = [stemRole, branchRole].filter((role) => role === "기신").length;
  const gushinCount = [stemRole, branchRole].filter((role) => role === "구신").length;
  const yongCount = [stemRole, branchRole].filter((role) => role === "용신" || role === "희신").length;

  if (dayClash) score += 3;
  if (otherClash) score += 2;
  score += Math.min(3, branchClash * 2);
  score += Math.min(2, punishment);
  if (harm >= 2) score += 1;
  if (gisinCount === 2) score += 2;
  else if (gisinCount === 1) score += 1;
  if (gushinCount === 2) score += 2;
  else if (gushinCount === 1) score += 1;
  if (yongCount === 2 && score <= 1) score -= 1;
  if (score < -1) score = -1;
  if (score > 4) score = 4;
  if ((dayClash || branchClash >= 1) && (gisinCount + gushinCount >= 1) && score < 3) score = Math.max(score, 3);
  if ((dayClash && (gisinCount + gushinCount >= 1)) || branchClash >= 2 || (branchClash >= 1 && punishment >= 1)) {
    score = 4;
  }
  return score;
}

function godDomain(god: string) {
  if (god === "비견" || god === "겁재") return "비겁";
  if (god === "식신" || god === "상관") return "식상";
  if (god === "편재" || god === "정재") return "재성";
  if (god === "편관" || god === "정관") return "관성";
  return "인성";
}

function eul(word: string) {
  return `${word}${hasBatchim(word) ? "을" : "를"}`;
}

function gwaPlain(word: string) {
  return `${word}${hasBatchim(word) ? "과" : "와"}`;
}

function igaPlain(word: string) {
  return `${word}${hasBatchim(word) ? "이" : "가"}`;
}

function gwaLabeled(hangul: string, labeledText: string) {
  return `${labeledText}${hasBatchim(hangul) ? "과" : "와"}`;
}

function eulLabeled(hangul: string, labeledText: string) {
  return `${labeledText}${hasBatchim(hangul) ? "을" : "를"}`;
}

function igaLabeled(hangul: string, labeledText: string) {
  return `${labeledText}${hasBatchim(hangul) ? "이" : "가"}`;
}

function elementHanja(element: string) {
  if (element === "수") return "水";
  if (element === "금") return "金";
  if (element === "토") return "土";
  if (element === "화") return "火";
  return "木";
}

function natalStemOf(palace: string) {
  return NATAL_STEMS.find((item) => item.palace === palace);
}

function natalBranchOf(palace: string) {
  return NATAL_BRANCHES.find((item) => item.palace === palace);
}

function bulletsText(bullets: NarrativeBullet[]) {
  return bullets.map((item) => `${item.keyword} : ${item.text.replace(/\*\*/g, "")}`).join(" ");
}

function stemBullets(stem: Stem, hits: StemHit[]): NarrativeBullet[] {
  if (hits.length === 0) {
    return [{ keyword: "천간 단독", text: `원국 천간과 합·충·극이 없어 ${stem}(${stemHanja(stem)}) 오행이 단독 투출한다.` }];
  }

  let firstKeuk = true;
  return hits.map((hit) => {
    const palace = natalStemOf(hit.palace);
    const palaceLabel = palace ? `${palace.palace} ${palace.stem}(${palace.hanja})` : hit.palace;
    const palaceGod = palace ? tenGod("계", palace.stem) : "";
    const domain = palaceGod ? godDomain(palaceGod) : "원국";

    if (hit.kind === "충") {
      const clashDomain = hit.palace === "일간" ? godDomain(tenGod("계", stem)) : domain;
      return {
        keyword: `${hit.name}(${stemHanja(stem)}${palace?.hanja ?? ""}沖)`,
        text: `${gwaLabeled(palace?.stem ?? "", palaceLabel)} 정면 충돌하여 ${clashDomain}의 변동이 발생한다.`,
      };
    }

    if (hit.kind === "극") {
      const keuk = palace ? stemKeuk(stem, palace.stem) : null;
      const incomingControls = keuk?.from === stem;
      const incomingHanja = stemHanja(stem);
      const palaceHanja = palace?.hanja ?? "";
      const laterKeuk =
        STEM_ELEMENT[stem] === "화" && palace && STEM_ELEMENT[palace.stem] === "금"
          ? `금·화 대면(${incomingHanja}克${palaceHanja})`
          : `${hit.palace} 극(${incomingHanja}克${palaceHanja})`;
      const keyword = firstKeuk ? `선제 극(${incomingHanja}克${palaceHanja})` : laterKeuk;
      firstKeuk = false;
      const prior = NATAL_STEMS.slice(0, NATAL_STEMS.findIndex((item) => item.palace === hit.palace))
        .map((item) => `${item.palace}(${item.hanja})`)
        .join("·");
      const passed = prior ? `${prior} 통과 후 ` : "";
      return {
        keyword: incomingControls ? keyword : `${hit.palace} 피극(${palaceHanja}克${incomingHanja})`,
        text: incomingControls
          ? `${passed}${eulLabeled(palace?.stem ?? "", palaceLabel)} 극하여 ${domain} 기운이 소모된다.`
          : `${igaLabeled(palace?.stem ?? "", palaceLabel)} ${eulLabeled(stem, `${stem}(${stemHanja(stem)})`)} 극하여 일진 천간의 작용이 제약된다.`,
      };
    }

    if (hit.kind === "합") {
      return {
        keyword: hit.name,
        text: hit.damaged
          ? `${gwaLabeled(palace?.stem ?? "", palaceLabel)} 합하려 하나 앞선 궁위의 충·극으로 합력이 훼손된다.`
          : `${gwaLabeled(palace?.stem ?? "", palaceLabel)} 합한다. ${hit.detail.includes("합화") ? hit.detail.split("합한다. ")[1] ?? "합화 여부를 확인한다." : "합화 여부를 확인한다."}`,
      };
    }

    return {
      keyword: `${hit.palace} 비화`,
      text: `${gwaLabeled(palace?.stem ?? "", palaceLabel)} 동일 천간으로 비화하여 ${domain}이 가중된다.`,
    };
  });
}

function unseongBullets(stem: Stem, branch: Branch, rows: ReturnType<typeof unseongRows>): NarrativeBullet[] {
  const dayStage = twelveUnseong("계", branch);
  const stemOnDay = twelveUnseong(stem, branch);
  const rooted = rows.filter((row) => row.power === "실속");
  const weak = rows.filter((row) => row.power === "무실속");
  const natal = rows
    .map((row) => `${row.branch}(${branchHanja(row.branch)}) **${row.stage}**`)
    .join(", ");
  const role = roleOfStem(stem);
  const element = STEM_ELEMENT[stem];
  const verdict =
    rooted.length > 0
      ? `${rooted.map((row) => `${row.palace} ${row.branch}(${branchHanja(row.branch)}) ${row.stage}`).join("·")}에 통근하여 ${role} ${element}(${elementHanja(element)})의 작용력이 유효함`
      : weak.length >= 3
        ? "사지·묘지·절지·태지가 많아 천간의 기운이 흩어짐"
        : "건록·제왕·장생·관대의 통근이 없어 중간 세력에 머묾";

  return [
    { keyword: "일간 계(癸)", text: `일진 ${branch}(${branchHanja(branch)}) **${dayStage}**` },
    {
      keyword: `들어온 ${stem}(${stemHanja(stem)})`,
      text: `일진 ${branch}(${branchHanja(branch)}) **${stemOnDay}** / 원국 ${natal}`,
    },
    { keyword: "판정", text: verdict },
  ];
}

function branchBullets(branch: Branch, hits: BranchHit[]): NarrativeBullet[] {
  if (hits.length === 0) {
    return [{ keyword: "지지 단독", text: "원국 지지와 뚜렷한 합·충·형·파·해가 없어 지지 오행이 단독 작용한다." }];
  }

  return hits.map((hit) => {
    const palace = natalBranchOf(hit.palace);
    const palaceLabel = palace ? `${palace.palace} ${palace.branch}(${palace.hanja})` : "원국 지지";

    if (hit.kind === "삼합" || hit.kind === "반합") {
      const [combo, guk] = hit.name.split(" ");
      const partnerRows = NATAL_BRANCHES.filter((item) => combo.includes(item.branch) && item.branch !== branch);
      const partners = partnerRows.map((item) => `${item.palace} ${item.branch}(${item.hanja})`).join("·");
      const lastPartner = partnerRows[partnerRows.length - 1]?.branch ?? branch;
      const role = (hit.detail.match(/역할은 ([^.]+)/)?.[1] ?? roleOfBranch(branch)).replace(/이다$/, "");
      const element = (guk ?? "").replace("국", "");
      return {
        keyword: `${combo} ${hit.kind}(${guk})`,
        text: `${gwaLabeled(lastPartner, partners)} ${hit.kind}하여 ${role} ${element}(${elementHanja(element)}) 기운이 ${hit.kind === "삼합" ? "확장된다" : "반국으로 작동한다"}.`,
      };
    }

    if (hit.kind === "방합") {
      const partial = hit.detail.includes("일부");
      return {
        keyword: partial ? `${hit.name} 방합 일부` : `${hit.name} 방합`,
        text: partial ? `원국 지지와 ${hit.name} 방합 일부를 이룬다.` : `원국 지지와 ${hit.name} 방합을 이룬다.`,
      };
    }

    if (hit.kind === "복음") {
      return { keyword: hit.name, text: `${gwaLabeled(palace?.branch ?? "", palaceLabel)} 복음하여 같은 지지 기운이 겹친다.` };
    }

    if (hit.kind === "육합") {
      return { keyword: hit.name, text: `${gwaLabeled(palace?.branch ?? "", palaceLabel)} 육합한다. ${hit.detail.split("한다. ")[1] ?? ""}`.trim() };
    }

    const mark = hit.kind === "충" ? "沖" : hit.kind === "형" ? "刑" : hit.kind === "파" ? "破" : "害";
    if (hit.name === "신해해" && hit.palace === "원국") {
      return { keyword: "신해해(申亥害)", text: `일진 ${branch}(${branchHanja(branch)})로 원국 신해해가 재차 동한다.` };
    }
    const keyword = hit.kind === "형" ? `${hit.name}(${mark})` : `${hit.name}(${branchHanja(branch)}${palace?.hanja ?? ""}${mark})`;
    return {
      keyword,
      text: `${gwaLabeled(palace?.branch ?? "", palaceLabel)} ${hit.kind}${hit.kind === "해" ? "(害)" : ""} 작용이 발생한다.`,
    };
  });
}

function conclusionFor(analysis: {
  stem: Stem;
  branch: Branch;
  stemHits: StemHit[];
  branchHits: BranchHit[];
  unseong: ReturnType<typeof unseongRows>;
  stemRole: DayRole;
}) {
  const dayStage = twelveUnseong("계", analysis.branch);
  const rooted = analysis.unseong.filter((row) => row.power === "실속");
  const stemTargets = analysis.stemHits
    .map((hit) => natalStemOf(hit.palace)?.stem)
    .filter(Boolean)
    .join("·");
  const branchFocus = analysis.branchHits
    .filter((hit) => hit.kind === "삼합" || hit.kind === "충" || hit.kind === "형" || hit.kind === "해")
    .map((hit) => (hit.kind === "삼합" ? `${hit.name.split(" ")[0]} 삼합` : hit.name))
    .slice(0, 2)
    .join("·");
  const dayForce = ["장생", "관대", "건록", "제왕"].includes(dayStage) ? "활동력은 커지나" : "일간 기운이 한쪽으로 기울고";
  const stemLabel = `${analysis.stem}(${stemHanja(analysis.stem)})`;
  const rootText = rooted.length
    ? `${rooted.map((row) => `${row.palace} ${row.stage}`).join("·")}에 통근한 ${analysis.stemRole} ${stemLabel}`
    : `통근이 약한 ${analysis.stemRole} ${stemLabel}`;
  const hitText = stemTargets ? `${eul(stemTargets)} 차례로 극충한다` : "원국 천간과 뚜렷한 극충이 없다";
  const opening = branchFocus
    ? `일간 계(癸)의 ${gwaPlain(dayStage)} ${euro(branchFocus)}`
    : `일간 계(癸)의 ${euro(dayStage)}`;
  return `${opening} ${dayForce}, ${igaLabeled(analysis.stem, rootText)} ${hitText}.`;
}

function headlineFor(analysis: {
  stem: Stem;
  branch: Branch;
  stemHits: StemHit[];
  branchHits: BranchHit[];
  stemRole: DayRole;
  branchRole: DayRole;
  score: number;
}) {
  const clashes = [
    ...analysis.stemHits.filter((hit) => hit.kind === "충").map((hit) => hit.name),
    ...analysis.branchHits.filter((hit) => hit.kind === "충").map((hit) => hit.name),
  ];
  const punishments = analysis.branchHits.filter((hit) => hit.kind === "형").map((hit) => hit.name);
  const harms = analysis.branchHits.filter((hit) => hit.kind === "해").map((hit) => hit.name);
  const unique = (items: string[]) => [...new Set(items)];

  if (analysis.score >= 4) {
    const relations = [
      unique(clashes).length ? unique(clashes).join("·") : null,
      unique(punishments).length ? unique(punishments).join("·") : null,
      unique(harms).length ? unique(harms).join("·") : null,
    ].filter(Boolean);
    const roles = `${analysis.stemRole}·${analysis.branchRole}`;
    const cause = relations.length ? `${euro(relations.join(", "))} ` : "";
    return `${analysis.stem}${analysis.branch}(${stemHanja(analysis.stem)}${branchHanja(analysis.branch)})일은 ${cause}${roles}이 겹친다. 일간 계(癸)와 용신 수(水)에 대한 극충이 분명하므로 신규 착수와 대외 충돌을 금한다.`;
  }

  if (analysis.score >= 3) {
    return `${analysis.stem}(${stemHanja(analysis.stem)}) 천간은 ${analysis.stemRole}, ${analysis.branch}(${branchHanja(analysis.branch)}) 지지는 ${analysis.branchRole}이다. ${unique(clashes).join("·") || "형충"} 작용이 있어 일간 및 용신 수(水)의 손상이 우려된다.`;
  }

  if (analysis.stemRole === "용신" || analysis.branchRole === "용신" || analysis.stemRole === "희신" || analysis.branchRole === "희신") {
    return `${analysis.stem}(${stemHanja(analysis.stem)})·${analysis.branch}(${branchHanja(analysis.branch)}) 일진에 ${analysis.stemRole}·${analysis.branchRole}가 들어온다. 천간 선제 작용과 12운성 통근 여부를 확인한 뒤 용신 수(水)·희신 금(金)의 실속을 판정한다.`.replace("한신가", "한신이").replace("희신가", "희신이").replace("용신가", "용신이").replace("기신가", "기신이").replace("구신가", "구신이");
  }

  return `${analysis.stem}(${stemHanja(analysis.stem)}) 천간 ${analysis.stemRole}, ${analysis.branch}(${branchHanja(analysis.branch)}) 지지 ${analysis.branchRole}. 원국 진(辰)·미(未)·해(亥)·신(申)과의 합충형파해를 기준으로 당일 작용을 판정한다.`;
}

function conductFor(score: number, stemHits: StemHit[], branchHits: BranchHit[]) {
  if (score >= 4) {
    return "신규 계약·이동·언쟁 최소화";
  }
  if (stemHits.some((hit) => hit.kind === "충") || branchHits.some((hit) => hit.kind === "충")) {
    return "일정 변경·대인 충돌 최소화";
  }
  if (score <= 0) {
    return "기존 계획 실행·정리에 집중";
  }
  return "기존 일정 유지, 무리한 확장 자제";
}

function boostFor(stemRole: DayRole, branchRole: DayRole) {
  if (stemRole === "구신" || branchRole === "구신") {
    return "화(火)기 확장 자제, 수(水)·금(金) 보강 우선";
  }
  if (stemRole === "기신" || branchRole === "기신") {
    return "토(土) 과다 자제, 금(金)·수(水) 통관 우선";
  }
  if (stemRole === "용신" || branchRole === "용신") {
    return "수(水)기 유지, 토(土) 재극 자제";
  }
  if (stemRole === "희신" || branchRole === "희신") {
    return "금(金) 보조, 화(火) 극금 자제";
  }
  return "목(木) 과다 자제, 금(金)·수(水) 유지";
}

function hourAmplify(branch: Branch, branchHits: BranchHit[]) {
  const names = new Set<string>();
  for (const slot of ACTIVE_HOURS) {
    const clashDay = branchChong(branch, slot.branch);
    const clashNatal = NATAL_BRANCHES.some((palace) => branchChong(slot.branch, palace.branch));
    const pool = branchPool(branch, slot.branch);
    const punish = branchHyeong(branch, slot.branch, pool) || NATAL_BRANCHES.some((palace) => branchHyeong(slot.branch, palace.branch, pool));
    if (clashDay || (clashNatal && branchHits.some((hit) => hit.kind === "충")) || punish) {
      names.add(slot.name);
    }
  }
  return [...names];
}

export function analyzeDay(stemInput: string, branchInput: string): DayAnalysis {
  if (!isStem(stemInput) || !isBranch(branchInput)) {
    throw new Error(`잘못된 간지: ${stemInput}${branchInput}`);
  }
  const stem = stemInput;
  const branch = branchInput;
  const stemHits = palaceStemHits(stem);
  const branchHits = palaceBranchHits(branch);
  const unseong = unseongRows(stem);
  const stemRole = roleOfStem(stem);
  const branchRole = roleOfBranch(branch);
  const score = scoreDay(stemHits, branchHits, stemRole, branchRole);
  const level = LEVELS.find((item) => item.score === score) ?? LEVELS[2];
  const signals = [...new Set([...stemHits.map((hit) => hit.name), ...branchHits.map((hit) => hit.name)])];
  const ganji = `${stem}${branch}`;
  const hanja = `${stemHanja(stem)}${branchHanja(branch)}`;

  return {
    stem,
    branch,
    ganji,
    hanja,
    stemGod: tenGod("계", stem),
    branchGod: tenGod("계", BRANCH_MAIN_STEM[branch]),
    stemRole,
    branchRole,
    stemHits,
    branchHits,
    unseong,
    dayMasterUnseong: twelveUnseong("계", branch),
    signals,
    score,
    level: level.id,
    label: level.label,
    hourAmplify: hourAmplify(branch, branchHits),
    narrative: {
      title: `오늘의 일진 (${hanja})`,
      headline: headlineFor({ stem, branch, stemHits, branchHits, stemRole, branchRole, score }),
      parts: [
        {
          label: `천간 (${stem}${STEM_ELEMENT[stem]}, ${tenGod("계", stem)}·${stemRole})`,
          role: stemRole,
          bullets: stemBullets(stem, stemHits),
          text: bulletsText(stemBullets(stem, stemHits)),
        },
        {
          label: "12운성 귀착",
          role: stemRole,
          bullets: unseongBullets(stem, branch, unseong),
          text: bulletsText(unseongBullets(stem, branch, unseong)),
        },
        {
          label: `지지 (${branch}${BRANCH_ELEMENT[branch]}, ${tenGod("계", BRANCH_MAIN_STEM[branch])}·${branchRole})`,
          role: branchRole,
          bullets: branchBullets(branch, branchHits),
          text: bulletsText(branchBullets(branch, branchHits)),
        },
      ],
      conclusion: conclusionFor({ stem, branch, stemHits, branchHits, unseong, stemRole }),
      conduct_title: "행동 지침(당일)",
      conduct: conductFor(score, stemHits, branchHits),
      boost_title: "오행 보정",
      boost: boostFor(stemRole, branchRole),
    },
  };
}

export type HourBadge = "주의" | "각별히 조심" | "용희 시간";

export type HourNotice = {
  name: string;
  time: string;
  text: string;
  amplified: boolean;
  badge: HourBadge;
};

function hourHits(dayBranch: Branch, hourBranch: Branch) {
  const notes: string[] = [];
  const pool = branchPool(dayBranch, hourBranch);
  const dayClash = branchChong(dayBranch, hourBranch);
  if (dayClash) notes.push(`일진 지지 ${gwa(dayBranch, branchHanja(dayBranch))} ${dayClash}`);
  const dayHyeong = branchHyeong(dayBranch, hourBranch, pool);
  if (dayHyeong) notes.push(`일진 지지와 ${dayHyeong}`);
  const dayHap = branchYukhap(dayBranch, hourBranch);
  if (dayHap) notes.push(`일진 지지와 ${dayHap[3]}(${dayHap[2]}·${roleOfElement(dayHap[2])})`);
  const dayHae = branchHae(dayBranch, hourBranch);
  if (dayHae) notes.push(`일진 지지와 ${dayHae}`);
  const dayPa = branchPa(dayBranch, hourBranch);
  if (dayPa) notes.push(`일진 지지와 ${dayPa}`);

  for (const palace of NATAL_BRANCHES) {
    const clash = branchChong(hourBranch, palace.branch);
    if (clash) notes.push(`${palace.palace} ${gwa(palace.branch, palace.hanja)} ${clash}`);
    const hyeong = branchHyeong(hourBranch, palace.branch, pool);
    const hap = branchYukhap(hourBranch, palace.branch);
    if (hyeong && hap) notes.push(`${palace.palace} ${gwa(palace.branch, palace.hanja)} ${hap[3]}·형`);
    else {
      if (hyeong) notes.push(`${palace.palace} ${gwa(palace.branch, palace.hanja)} ${hyeong}`);
      if (hap) notes.push(`${palace.palace} ${gwa(palace.branch, palace.hanja)} ${hap[3]}(${hap[2]}·${roleOfElement(hap[2])})`);
    }
    const hae = branchHae(hourBranch, palace.branch);
    if (hae) notes.push(`${palace.palace} ${gwa(palace.branch, palace.hanja)} ${hae}`);
  }

  const samhap = samhapHits(dayBranch, [hourBranch]).filter((group) => group.present.includes(hourBranch));
  for (const group of samhap) {
    notes.push(`${group.name} ${group.kind}(${group.element}·${roleOfElement(group.element)})`);
  }

  return notes;
}

export function hourNoticesFor(stem: string, branch: string, amplify: string[] = []): HourNotice[] {
  if (!isBranch(branch) || !isStem(stem)) return [];
  const amplified = new Set(amplify);
  const scored = ACTIVE_HOURS.map((slot, index) => {
    const notes = hourHits(branch, slot.branch);
    const role = roleOfBranch(slot.branch);
    const clash = notes.some((note) => note.includes("충"));
    const punish = notes.some((note) => note.includes("형"));
    const harm = notes.some((note) => note.includes("해") || note.includes("파"));
    let score = 0;
    if (clash) score += 80;
    if (branchChong(branch, slot.branch)) score += 70;
    if (punish) score += 70;
    if (harm) score += 40;
    if (role === "기신" || role === "구신") score += 20;
    if (amplified.has(slot.name)) score += 100;
    const good = score < 40 && (role === "용신" || role === "희신");
    return { slot, index, notes, role, score, good, clash, punish };
  });

  const cautions = scored.filter((item) => item.score >= 40).sort((a, b) => b.score - a.score || a.index - b.index);
  const goods = scored.filter((item) => item.good).sort((a, b) => a.index - b.index);
  const picked = [...cautions.slice(0, 2), ...goods.slice(0, 1), ...cautions.slice(2)];
  const chosen: typeof picked = [];
  for (const item of picked) {
    if (chosen.length >= 3) break;
    if (chosen.some((kept) => kept.slot.name === item.slot.name)) continue;
    chosen.push(item);
  }
  if (chosen.length < 3) {
    for (const item of scored) {
      if (chosen.length >= 3) break;
      if (chosen.some((kept) => kept.slot.name === item.slot.name)) continue;
      chosen.push(item);
    }
  }
  chosen.sort((a, b) => a.index - b.index);

  return chosen.map((item) => {
    const badge: HourBadge = item.good ? "용희 시간" : item.score >= 80 || amplified.has(item.slot.name) ? "각별히 조심" : "주의";
    const relation = item.notes.length ? item.notes.join(", ") : "일진·원국 지지와 뚜렷한 충형은 없다.";
    const roleLine = `${item.slot.branch}(${branchHanja(item.slot.branch)})${hasBatchim(item.slot.branch) ? "은" : "는"} ${BRANCH_ELEMENT[item.slot.branch]}이며 ${item.role}이다.`;
    const close =
      badge === "용희 시간"
        ? "용신 수(水) 또는 희신 금(金)의 시간대로 통근 여부를 확인한다."
        : badge === "각별히 조심"
          ? "해당 시간 결정·이동 자제."
          : "기신·구신 또는 형해가 작동한다. 용신 수(水)를 손상시키는 행위를 줄인다.";
    const relationJoin = item.notes.length ? `${relation},` : relation;
    return {
      name: item.slot.name,
      time: item.slot.time,
      amplified: amplified.has(item.slot.name),
      badge,
      text: `${roleLine} ${relationJoin} ${close}`,
    };
  });
}
