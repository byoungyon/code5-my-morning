import type { MorningBriefing } from "@/data/morning";
import { MorningHeader } from "@/components/morning-header";
import { NatalCard } from "@/components/natal-card";
import { EnergyCard } from "@/components/energy-card";
import { HourCard } from "@/components/hour-card";
import { LifeCard } from "@/components/life-card";

export function MorningScreen({ briefing }: { briefing: MorningBriefing }) {
  return (
    <main className="safe-pad px-5">
      <MorningHeader
        date={briefing.date}
        iljin={briefing.iljin}
        weather={briefing.weather}
        greeting={briefing.greeting}
      />
      <div className="mt-4 flex flex-col gap-3.5">
        <NatalCard />
        <EnergyCard energy={briefing.energy} />
        <HourCard hours={briefing.hours} />
        <LifeCard life={briefing.life} />
      </div>
      <footer className="mt-6 pb-2 text-center text-[11px] tracking-[0.08em] text-muted">
        My Morning · 코드파이브 · 일간 계(癸) · 용신 수(水)
      </footer>
    </main>
  );
}
