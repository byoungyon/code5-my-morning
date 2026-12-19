import type { MorningBriefing, TipId } from "@/data/morning";
import { OutfitIcon, TeaIcon, UmbrellaIcon, WeatherIcon } from "@/components/icons";
import { SeoulClock } from "@/components/seoul-clock";

const tipIcons: Partial<Record<TipId, (props: { className?: string }) => React.ReactNode>> = {
  outfit: OutfitIcon,
  umbrella: UmbrellaIcon,
  tea: TeaIcon,
};

export function MorningHeader({
  date,
  iljin,
  weather,
  greeting,
}: Pick<MorningBriefing, "date" | "iljin" | "weather" | "greeting">) {
  const tips = greeting.tips.filter((tip) => tip.id === "outfit" || tip.id === "umbrella" || tip.id === "tea");

  return (
    <header>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 pb-0.5">
          <p className="flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] text-accent">
            <span className="h-px w-5 bg-accent/45" aria-hidden="true" />
            My Morning
          </p>
          <h1 className="mt-2.5 text-[2.05rem] font-semibold leading-none tracking-[-0.03em] text-ink">
            {date.label}
          </h1>
          <p className="mt-2 text-[13px] tracking-[0.06em] text-muted">{date.weekday}</p>
        </div>
        <div className="seal" aria-label={`${iljin.hangul} ${iljin.hanja}`}>
          <span className="text-[13px] font-semibold leading-none tracking-[-0.03em] text-accent">
            {iljin.hangul}
          </span>
          <span className="mt-1 text-[9px] tracking-[0.16em] text-muted">{iljin.hanja}</span>
        </div>
      </div>

      <div className="sheet mt-5 px-4 py-3.5">
        <div className="flex items-center gap-3.5">
          <span className="mark h-9 w-9">
            <WeatherIcon className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-medium tracking-[0.04em] text-muted">
              서울 실황
              <SeoulClock />
            </p>
            <p className="mt-1 text-[14px] font-medium leading-snug text-ink">
              {weather.condition}
              <span className="font-normal text-muted"> · {weather.extra}</span>
            </p>
          </div>
          <div className="shrink-0 pl-1 text-right">
            <p className="text-[1.85rem] font-semibold leading-none tabular-nums text-ink">
              {weather.temperature}
            </p>
            <p className="mt-1.5 text-[11px] tabular-nums tracking-[0.02em] text-muted">체감 {weather.feelsLike}</p>
          </div>
        </div>
        <ul className="mt-4 flex flex-col gap-3.5 border-t border-line pt-4">
          {tips.map((tip) => {
            const Icon = tipIcons[tip.id];
            return (
              <li key={tip.id} className="flex gap-3">
                {Icon ? (
                  <span className="mark mt-0.5">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                ) : null}
                <span className="min-w-0">
                  <span className="block text-[11px] font-medium tracking-[0.08em] text-accent">{tip.label}</span>
                <span className="sentence mt-0.5 block text-[14px] leading-[1.65] text-ink">{tip.text}</span>
              </span>
            </li>
          );
          })}
        </ul>
      </div>
    </header>
  );
}
