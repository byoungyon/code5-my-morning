import type { MorningBriefing } from "@/data/morning";
import { weatherClosing } from "@/data/weatherClosings";
import { colorFromDay, dayIndex, dayRuleForDate, energyFromDay, hourNotices, lifeCardsFromDay, teaFromDay } from "@/lib/dayRules";
import { iljinForDate, seoulNow, type DayIljin, type SeoulNow } from "@/lib/iljin";
import { buildBriefingPrompt, buildDailySajuReading } from "@/lib/sajuEngine";
import { fetchSeoulWeather, type LiveWeather } from "@/lib/weather";

export type DailyBriefing = {
  date: MorningBriefing["date"];
  iljin: MorningBriefing["iljin"];
  weather: MorningBriefing["weather"];
  greeting: MorningBriefing["greeting"];
  hours: MorningBriefing["hours"];
  energy: MorningBriefing["energy"];
  life: MorningBriefing["life"];
  actions: MorningBriefing["actions"];
  source: "gemini" | "live";
};

const MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest"];

let rankedModels: string[] | null = null;

function modelRank(name: string) {
  if (/image|tts|live|audio|embedding|vision|robotics|computer-use/i.test(name)) return 100;
  if (!/flash/i.test(name)) return 80;
  let score = 20;
  if (/lite/i.test(name)) score += 8;
  if (/preview|exp|thinking/i.test(name)) score += 4;
  if (/^gemini-[\d.]+-flash$/.test(name)) score -= 10;
  return score;
}

async function modelCandidates(key: string) {
  if (rankedModels) return rankedModels;
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
      headers: { "x-goog-api-key": key },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return [...MODELS];
    const data = (await response.json()) as {
      models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>;
    };
    const names = (data.models ?? [])
      .filter((model) => model.supportedGenerationMethods?.includes("generateContent"))
      .map((model) => model.name?.replace(/^models\//, "") ?? "")
      .filter(Boolean)
      .sort((a, b) => modelRank(a) - modelRank(b) || b.localeCompare(a));
    const ranked = names.filter((name) => modelRank(name) < 80).slice(0, 2);
    rankedModels = ranked.length > 0 ? ranked : [...MODELS];
    return rankedModels;
  } catch {
    return [...MODELS];
  }
}

type CacheEntry = {
  proseKey: string;
  greeting: MorningBriefing["greeting"];
  source: DailyBriefing["source"];
  at: number;
  ttl: number;
};

function alignGreeting(
  greeting: MorningBriefing["greeting"],
  weather: LiveWeather,
  index: number,
): MorningBriefing["greeting"] {
  const message = weatherMessage(weather, index);
  const keywords: Record<string, string> = {
    outfit: outfitLine(weather),
    umbrella: weather.umbrella,
    tea: teaLine(weather),
  };
  const tips = greeting.tips.map((tip) =>
    keywords[tip.id] ? { ...tip, text: keywords[tip.id] } : tip,
  );
  return { ...greeting, message, tips };
}

let cache: CacheEntry | null = null;
let pending: Promise<DailyBriefing> | null = null;

function sentence(text: string, max: number) {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (trimmed.length < 8 || trimmed.length > max) return null;
  if (/[{}`]/.test(trimmed)) return null;
  return trimmed;
}

function keyword(text: string) {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (trimmed.length < 2 || trimmed.length > 22) return null;
  if (/[{}`]|세요|니다|어요|아요|예요|해요/.test(trimmed)) return null;
  return trimmed;
}

function outfitLine(weather: LiveWeather) {
  const temperature = weather.temperatureC;
  if (temperature === null) return "기온 미확인, 외출 전 실측 기온을 확인한다.";
  if (temperature <= 0) return "영하권, 방한 외투와 말단 보온이 필요하다.";
  if (temperature <= 8) {
    return weather.windKmh >= 15 ? "저온에 바람이 겹친다. 방풍 외투를 착용한다." : "한랭, 코트 또는 두꺼운 상의가 필요하다.";
  }
  if (temperature <= 16) return "일교차가 있다. 얇은 겉옷을 준비한다.";
  if (temperature <= 23) return "긴팔이면 충분하다. 실내외 온도차에 대비한다.";
  return "고온, 통풍 의복을 우선한다.";
}

function teaLine(weather: LiveWeather) {
  const temperature = weather.temperatureC;
  if (temperature === null || temperature <= 5) return "온수";
  if (temperature <= 15) return "따뜻한 수분";
  if (temperature <= 23) return "미온수";
  return "냉수";
}

function weatherMessage(weather: LiveWeather, index: number) {
  if (!weather.available) return "서울 실황을 수신하지 못했다. 외출 전 현장 기상만 확인한다.";
  const closing = weatherClosing(weather.kind, weather.feelsLikeC ?? weather.temperatureC, index);
  return closing.split(/(?<=\.)\s+/)[0] ?? closing;
}

function liveGreeting(now: SeoulNow, weather: LiveWeather): MorningBriefing["greeting"] {
  return {
    message: weatherMessage(weather, dayIndex(now.year, now.month, now.day)),
    tips: [
      { id: "outfit", label: "옷차림", text: outfitLine(weather) },
      { id: "umbrella", label: "우산", text: weather.umbrella },
      { id: "tea", label: "수분", text: teaLine(weather) },
    ],
  };
}

function greetingPrompt(now: SeoulNow, _iljin: DayIljin, weather: LiveWeather) {
  const message = weatherMessage(weather, dayIndex(now.year, now.month, now.day));
  return [
    buildBriefingPrompt(),
    "",
    `오늘 날짜: ${now.label} ${now.weekday} (${now.iso})`,
    `실시간 날씨: ${weather.summaryForPrompt}`,
    `인사 문장, 이 문장을 그대로 쓰세요: ${message}`,
    "날씨 문장은 실황 수치만 쓰고 건조한 서술로 작성한다.",
    `기준 문장: ${message}`,
    `옷차림: ${outfitLine(weather)}`,
    `우산: ${weather.umbrella}`,
    "날짜를 만들지 않는다. 명리 해석은 이 카드에 넣지 않는다.",
    'JSON만 출력한다. {"message":"서울 실황 문장","outfit":"옷차림","umbrella":"우산","tea":"수분"}',
  ].join("\n");
}

function parseGreeting(text: string): MorningBriefing["greeting"] | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced?.[1] ?? text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const record = parsed as Record<string, unknown>;
  const message = typeof record.message === "string" ? sentence(record.message, 560) : null;
  const outfit = typeof record.outfit === "string" ? sentence(record.outfit, 180) : null;
  const umbrella = typeof record.umbrella === "string" ? sentence(record.umbrella, 180) : null;
  const tea = typeof record.tea === "string" ? keyword(record.tea) : null;
  if (!message || !outfit || !umbrella || !tea) return null;
  return {
    message,
    tips: [
      { id: "outfit", label: "옷차림", text: outfit },
      { id: "umbrella", label: "우산", text: umbrella },
      { id: "tea", label: "수분", text: tea },
    ],
  };
}

async function askModel(model: string, prompt: string, key: string, schema: boolean) {
  const generationConfig: Record<string, unknown> = {
    temperature: 0.7,
    maxOutputTokens: 512,
    responseMimeType: "application/json",
  };
  if (schema) {
    generationConfig.responseSchema = {
      type: "OBJECT",
      properties: {
        message: { type: "STRING" },
        outfit: { type: "STRING" },
        umbrella: { type: "STRING" },
        tea: { type: "STRING" },
      },
      required: ["message", "outfit", "umbrella", "tea"],
    };
  }
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    },
  );
  if (!response.ok) return { ok: false as const, status: response.status };
  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
  };
  const text =
    data.candidates?.[0]?.content?.parts
      ?.filter((part) => !part.thought)
      .map((part) => part.text ?? "")
      .join("") ?? "";
  return { ok: true as const, text };
}

async function geminiGreeting(now: SeoulNow, iljin: DayIljin, weather: LiveWeather) {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key.includes("붙여넣기") || key.length < 20) {
    console.info("[briefing] gemini skipped");
    return null;
  }
  const prompt = greetingPrompt(now, iljin, weather);
  for (const model of await modelCandidates(key)) {
    try {
      let result = await askModel(model, prompt, key, true);
      if (!result.ok && (result.status === 503 || result.status === 429)) {
        await new Promise((resolve) => setTimeout(resolve, 800));
        result = await askModel(model, prompt, key, true);
      }
      if (!result.ok && result.status === 400) {
        result = await askModel(model, prompt, key, false);
      }
      if (!result.ok) {
        console.info(`[briefing] ${model} ${result.status}`);
        if (result.status === 401 || result.status === 403) return null;
        continue;
      }
      const greeting = parseGreeting(result.text);
      if (greeting) return greeting;
      console.info(`[briefing] ${model} unparsed`);
    } catch {
      console.info(`[briefing] ${model} failed`);
    }
  }
  return null;
}

function toDaily(
  now: SeoulNow,
  iljin: DayIljin,
  weather: LiveWeather,
  greeting: MorningBriefing["greeting"],
  source: DailyBriefing["source"],
): DailyBriefing {
  const reading = buildDailySajuReading(iljin);
  const day = dayRuleForDate(now.year, now.month, now.day);
  const color = colorFromDay(day);
  return {
    date: { iso: now.iso, label: now.label, weekday: now.weekday },
    iljin: { hangul: iljin.hangul, hanja: iljin.hanja },
    weather: {
      place: weather.place,
      asOf: weather.asOf,
      condition: weather.condition,
      extra: weather.extra,
      temperature: weather.temperature,
      feelsLike: weather.feelsLike,
    },
    greeting: {
      ...greeting,
      tips: greeting.tips.map((tip) => (tip.id === "tea" ? { ...tip, text: teaFromDay(day) } : tip)),
    },
    hours: hourNotices(day),
    energy: energyFromDay(day),
    life: lifeCardsFromDay(day),
    actions: { luckyColor: color, lunch: reading.actions.lunch },
    source,
  };
}

async function buildDailyBriefing(): Promise<DailyBriefing> {
  const now = seoulNow();
  const iljin = iljinForDate(now.year, now.month, now.day);
  const weather = await fetchSeoulWeather(now.asOf, now.iso);
  const index = dayIndex(now.year, now.month, now.day);
  const proseKey = `${now.iso}|${weather.condition}|${weather.kind}|${weather.extra}`;
  if (cache && cache.proseKey === proseKey && Date.now() - cache.at < cache.ttl) {
    return toDaily(now, iljin, weather, alignGreeting(cache.greeting, weather, index), cache.source);
  }

  const generated = await geminiGreeting(now, iljin, weather);
  const source = generated ? "gemini" : "live";
  const greeting = alignGreeting(generated ?? liveGreeting(now, weather), weather, index);
  cache = {
    proseKey,
    greeting,
    source,
    at: Date.now(),
    ttl: source === "gemini" ? 20 * 60 * 1000 : 2 * 60 * 1000,
  };
  return toDaily(now, iljin, weather, greeting, source);
}

export function createDailyBriefing() {
  if (!pending) {
    pending = buildDailyBriefing().finally(() => {
      pending = null;
    });
  }
  return pending;
}
