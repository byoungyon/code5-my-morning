import type { HourBadge, HourNotice } from "@/lib/dayAnalysis";

const BADGE_STYLE: Record<HourBadge, { backgroundColor: string; color: string; dot: string }> = {
  주의: { backgroundColor: "#F6EBDC", color: "#8F5E28", dot: "#C48A3A" },
  "각별히 조심": { backgroundColor: "#F6DDD6", color: "#933C2A", dot: "#C45C4A" },
  "용희 시간": { backgroundColor: "#EDF4EC", color: "#3F6B4C", dot: "#4F8A62" },
};

export function HourCard({ hours }: { hours: HourNotice[] }) {
  return (
    <section className="sheet px-5 py-5">
      <h2 className="text-[1.0625rem] font-semibold leading-none tracking-[-0.02em] text-ink">
        주의 시간대
      </h2>
      <ol className="relative mt-4">
        <span className="absolute top-2 bottom-2 left-[5px] w-px bg-[#e4d8c8]" aria-hidden="true" />
        {hours.map((hour) => {
          const tone = BADGE_STYLE[hour.badge];
          return (
            <li key={hour.name} className="relative pb-4 pl-6 last:pb-0">
              <span
                className="absolute top-1 left-0 h-[11px] w-[11px] rounded-full ring-2 ring-white"
                style={{ backgroundColor: tone.dot }}
                aria-hidden="true"
              />
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 text-[14px] leading-snug">
                  <span className="font-semibold text-ink" style={hour.amplified ? { color: "#9A6230" } : undefined}>
                    {hour.name}
                  </span>{" "}
                  <span
                    className="font-normal text-[#8A8178] tabular-nums"
                    style={hour.amplified ? { color: "#9A6230" } : undefined}
                  >
                    ({hour.time})
                  </span>
                </p>
                <span
                  className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium leading-none ring-1 ring-black/[0.04] ring-inset"
                  style={{ backgroundColor: tone.backgroundColor, color: tone.color }}
                >
                  {hour.badge}
                </span>
              </div>
              <p className="sentence mt-2 text-[14px] leading-[1.7] text-ink">{hour.text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
