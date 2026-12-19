import { connection } from "next/server";
import { createDailyBriefing } from "@/lib/dailyBriefing";
import { analyzeNatalChart, buildBriefingPrompt, buildFallbackBriefing } from "@/lib/sajuEngine";
import { natalProfile } from "@/lib/natalProfile";

export async function GET() {
  await connection();
  const daily = await createDailyBriefing();
  return Response.json({
    date: daily.date,
    iljin: daily.iljin,
    weather: daily.weather,
    greeting: daily.greeting,
    energy: daily.energy,
    hours: daily.hours,
    life: daily.life,
    actions: daily.actions,
    source: daily.source,
    natal: analyzeNatalChart(),
    profile: natalProfile,
    prompt: buildBriefingPrompt(),
    fallback: buildFallbackBriefing(),
  }, {
    headers: { "Cache-Control": "no-store" },
  });
}
