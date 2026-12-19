import { Suspense } from "react";
import { io } from "next/cache";
import { AppFrame } from "@/components/app-frame";
import { MorningScreen } from "@/components/morning-screen";
import { morningBriefing } from "@/data/morning";
import { createDailyBriefing } from "@/lib/dailyBriefing";

function MorningSkeleton() {
  return (
    <div className="safe-pad px-5" aria-hidden="true">
      <div className="flex items-end justify-between">
        <div>
          <div className="h-3 w-28 rounded-full bg-[#EFE6DA]" />
          <div className="mt-3 h-8 w-36 rounded-lg bg-[#EFE6DA]" />
          <div className="mt-2 h-4 w-14 rounded-full bg-[#EFE6DA]" />
        </div>
        <div className="h-[4.5rem] w-[4.5rem] rounded-full bg-[#F4EADC]" />
      </div>
      <div className="sheet mt-5 h-[4.75rem]" />
      <div className="sheet mt-4 h-56" />
      <div className="sheet mt-3.5 h-36" />
    </div>
  );
}

async function LiveMorning() {
  await io();
  const live = await createDailyBriefing();
  return (
    <MorningScreen
      briefing={{
        ...morningBriefing,
        date: live.date,
        iljin: live.iljin,
        weather: live.weather,
        greeting: live.greeting,
        energy: live.energy,
        hours: live.hours,
        life: live.life,
        actions: live.actions,
      }}
    />
  );
}

export default function Home() {
  return (
    <AppFrame>
      <Suspense fallback={<MorningSkeleton />}>
        <LiveMorning />
      </Suspense>
    </AppFrame>
  );
}
