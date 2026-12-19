import type { MorningBriefing } from "@/data/morning";

const LEGEND =
  "용신(水) 일간을 돕는 핵심 오행, 희신(金) 용신을 생하는 오행, 기신(土) 용신을 극하는 오행, 구신(火) 기신을 생하는 오행, 한신(木) 용신을 설기하는 오행";

const ROLE_STYLE: Record<string, { backgroundColor: string; color: string }> = {
  용신: { backgroundColor: "#E0F2FE", color: "#0369A1" },
  희신: { backgroundColor: "#F1F5F9", color: "#334155" },
  한신: { backgroundColor: "#E7E5E4", color: "#57534E" },
  구신: { backgroundColor: "#FFEDD5", color: "#C2410C" },
  기신: { backgroundColor: "#FEE2E2", color: "#B91C1C" },
};

const THEMES = {
  calm: { bg: "#F3F7F2", accent: "#3F6B4C" },
  low: { bg: "#F8F1E6", accent: "#8F5E28" },
  mid: { bg: "#F8EFE4", accent: "#9A5C22" },
  high: { bg: "#F8EBE6", accent: "#A24E34" },
  peak: { bg: "#F8E8E4", accent: "#933C2A" },
} as const;

function themeFor(score: number) {
  if (score <= 0) return THEMES.calm;
  if (score === 1) return THEMES.low;
  if (score === 2) return THEMES.mid;
  if (score === 3) return THEMES.high;
  return THEMES.peak;
}

function filledDots(score: number) {
  if (score <= 0) return 1;
  return Math.min(5, score + 1);
}

function RichText({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((chunk, index) =>
    chunk.startsWith("**") && chunk.endsWith("**") ? (
      <strong key={index}>{chunk.slice(2, -2)}</strong>
    ) : (
      <span key={index}>{chunk}</span>
    ),
  );
}

const JUDGMENT = /극충|통근|삼합|삼형|[가-힣]{1,3}(?:충|형|해|파)/;

function ConclusionText({ text }: { text: string }) {
  return text.split(new RegExp(`(${JUDGMENT.source})`, "g")).map((part, index) =>
    JUDGMENT.test(part) ? (
      <strong key={index} className="font-bold">
        {part}
      </strong>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

function LevelDots({ score, accent }: { score: number; accent: string }) {
  const filled = filledDots(score);
  return (
    <span className="flex items-center gap-1" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((dot) => (
        <span
          key={dot}
          className="h-[7px] w-[7px] rounded-full"
          style={{ backgroundColor: dot < filled ? accent : `${accent}33` }}
        />
      ))}
    </span>
  );
}

export function EnergyCard({ energy }: { energy: MorningBriefing["energy"] }) {
  const theme = themeFor(energy.score);
  const readings = energy.parts.filter((part) => part.role);
  const closing = energy.parts.filter((part) => !part.role);

  return (
    <section
      className="rounded-3xl border border-[rgba(86,64,40,0.12)] px-5 py-5 shadow-sm"
      style={{ backgroundColor: theme.bg }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium tracking-[0.16em] text-accent">핵심 명리 요약</p>
          <h2 className="mt-1 min-w-0 text-[1.0625rem] font-semibold leading-snug tracking-[-0.02em]">
            {energy.title}
          </h2>
        </div>
        <p className="flex shrink-0 items-center gap-1.5 pt-1">
          <LevelDots score={energy.score} accent={theme.accent} />
          <span className="text-[12px] text-[#665c53]">{energy.label}</span>
        </p>
      </div>
      <p className="sentence mt-3.5 text-[15px] font-medium leading-relaxed">
        {energy.headline}
      </p>
      {energy.tags.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {energy.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full bg-white/75 px-2.5 py-1 text-[12px] font-medium tracking-[-0.01em] text-accent"
            >
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-4 space-y-2.5">
        {readings.map((part) => (
          <div key={part.label} className="rounded-2xl border border-white/80 bg-white/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 text-[13px] font-semibold" style={{ color: theme.accent }}>
                {part.label}
              </p>
              {part.role ? (
                <span
                  className="shrink-0 rounded-full px-2 py-1 text-[11px] font-medium leading-none"
                  style={ROLE_STYLE[part.role]}
                >
                  {part.role}
                </span>
              ) : null}
            </div>
            {part.bullets && part.bullets.length > 0 ? (
              <ul className="mt-2 space-y-2">
                {part.bullets.map((bullet) => (
                  <li key={`${part.label}-${bullet.keyword}`} className="sentence text-[14px] leading-[1.7]">
                    <span className="text-[#8A8178]">•</span><strong>{bullet.keyword} :</strong> <RichText text={bullet.text} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="sentence mt-2 text-[14px] leading-[1.7]">{part.text}</p>
            )}
          </div>
        ))}
      </div>
      {energy.conclusion ? (
        <div className="mt-4 rounded-2xl bg-[#2F2823] p-5 text-[#FAF7F2]">
          <span
            className="inline-flex items-center justify-center rounded-full px-2.5 pt-[7px] pb-[3px] text-xs font-semibold leading-none"
            style={{ backgroundColor: energy.score >= 4 ? "#B85C4F" : "#8C6D46", color: "#FAF7F2" }}
          >
            한 줄 결론
          </span>
          <p className="sentence mt-3 text-[14px] leading-relaxed text-[#FAF7F2]">
            <ConclusionText text={energy.conclusion} />
          </p>
        </div>
      ) : null}
      {closing.map((part) => (
        <p key={part.label} className="sentence mt-4 text-[14px] leading-[1.7]">
          {part.text}
        </p>
      ))}
      <p className="sentence mt-4 border-t pt-3 text-[11px] leading-[1.6] text-[#8A8178]" style={{ borderColor: `${theme.accent}33` }}>
        {LEGEND}
      </p>
    </section>
  );
}
