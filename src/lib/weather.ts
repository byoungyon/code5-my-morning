import type { MorningBriefing } from "@/data/morning";

const MAPO_JUNG = { latitude: "37.566", longitude: "126.906" };

export type SkyKind = "snow" | "rain" | "drizzle" | "none";

export type LiveWeather = MorningBriefing["weather"] & {
  temperatureC: number | null;
  feelsLikeC: number | null;
  precipitationProbability: number;
  kind: SkyKind;
  windKmh: number;
  available: boolean;
  umbrella: string;
  summaryForPrompt: string;
};

type OpenMeteo = {
  current?: {
    time?: string;
    temperature_2m?: number;
    apparent_temperature?: number;
    weather_code?: number;
    precipitation?: number;
  };
  hourly?: {
    time?: string[];
    precipitation_probability?: Array<number | null>;
    precipitation?: Array<number | null>;
    weather_code?: Array<number | null>;
  };
};

function skyLabel(code: number) {
  if (code === 0) return "맑음";
  if (code === 1) return "구름 조금";
  if (code === 2) return "구름 많음";
  if (code === 3) return "흐림";
  if (code === 45 || code === 48) return "안개";
  if (code >= 51 && code <= 57) return "이슬비";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "비";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "눈";
  if (code >= 95) return "천둥번개";
  return "흐림";
}

function kindFromCode(code: number): SkyKind {
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return "rain";
  if (code >= 51 && code <= 57) return "drizzle";
  return "none";
}

function spokenHour(hour: number) {
  if (hour < 12) return `오전 ${hour}시`;
  if (hour === 12) return "낮 12시";
  if (hour < 18) return `오후 ${hour - 12}시`;
  return `저녁 ${hour - 12}시`;
}

function periodOf(hour: number) {
  if (hour < 12) return "오전";
  if (hour < 18) return "오후";
  return "저녁";
}

function dayForecast(data: OpenMeteo, iso: string) {
  const times = data.hourly?.time ?? [];
  const hits: Array<{ hour: number; snow: boolean; probability: number }> = [];
  let peak = 0;
  times.forEach((time, index) => {
    if (!time.startsWith(iso)) return;
    const hour = Number(time.slice(11, 13));
    if (!Number.isInteger(hour) || hour < 6 || hour > 22) return;
    const probability = data.hourly?.precipitation_probability?.[index] ?? 0;
    const amount = data.hourly?.precipitation?.[index] ?? 0;
    if (typeof probability === "number") peak = Math.max(peak, probability);
    const wet =
      (typeof probability === "number" && probability >= 40) ||
      (typeof amount === "number" && amount >= 0.1);
    if (!wet) return;
    const code = data.hourly?.weather_code?.[index];
    hits.push({
      hour,
      snow: typeof code === "number" && kindFromCode(code) === "snow",
      probability: typeof probability === "number" ? probability : 0,
    });
  });
  if (hits.length === 0) {
    return { expected: false, extra: "강수 거의 없음", umbrella: "주간 강수 예보가 없다. 우산은 선택 사항이다.", probability: peak };
  }
  const chosen = hits.find((hit) => hit.hour >= 12 && hit.hour < 18) ?? hits.find((hit) => hit.hour >= 18) ?? hits[0];
  const period = periodOf(chosen.hour);
  const word = hits.filter((hit) => periodOf(hit.hour) === period).every((hit) => hit.snow) ? "눈" : "비";
  return {
    expected: true,
    extra: `${period} ${word} 예보`,
    umbrella: `${spokenHour(chosen.hour)} 무렵 ${word} 예보. ${period} 강수 가능성이 있어 우산을 지참한다.`,
    probability: peak,
  };
}

export function unavailableWeather(asOf: string): LiveWeather {
  return {
    place: "오늘 날씨",
    asOf,
    condition: "실황 미수신",
    extra: "현장 기상 확인",
    temperature: "—",
    feelsLike: "—",
    temperatureC: null,
    feelsLikeC: null,
    precipitationProbability: 0,
    kind: "none",
    windKmh: 0,
    available: false,
    umbrella: "강수 여부를 현장에서 확인한다.",
    summaryForPrompt: "서울 날씨를 지금 불러오지 못함",
  };
}

export async function fetchSeoulWeather(asOf: string, iso: string): Promise<LiveWeather> {
  const params = new URLSearchParams({
    latitude: MAPO_JUNG.latitude,
    longitude: MAPO_JUNG.longitude,
    current: "temperature_2m,apparent_temperature,precipitation,weather_code",
    hourly: "precipitation_probability,precipitation,weather_code",
    forecast_days: "1",
    timezone: "Asia/Seoul",
  });

  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return unavailableWeather(asOf);
    const data = (await response.json()) as OpenMeteo;
    const current = data.current;
    if (
      !current ||
      typeof current.temperature_2m !== "number" ||
      typeof current.apparent_temperature !== "number" ||
      typeof current.weather_code !== "number"
    ) {
      return unavailableWeather(asOf);
    }

    const observed = current.time?.slice(11, 16);
    const clock = observed && /^\d{2}:\d{2}$/.test(observed) ? observed : asOf;
    const forecast = dayForecast(data, iso);
    const kind = kindFromCode(current.weather_code);
    const temperatureC = Math.round(current.temperature_2m);
    const feelsLikeC = Math.round(current.apparent_temperature);
    const condition = skyLabel(current.weather_code);
    const weather: LiveWeather = {
      place: "오늘 날씨",
      asOf: clock,
      condition,
      extra: forecast.extra,
      temperature: `${temperatureC}°`,
      feelsLike: `${feelsLikeC}°`,
      temperatureC,
      feelsLikeC,
      precipitationProbability: forecast.probability,
      kind,
      windKmh: 0,
      available: true,
      umbrella: forecast.umbrella,
      summaryForPrompt: "",
    };
    weather.summaryForPrompt = `마포 현재 ${condition}, 기온 ${weather.temperature}, 체감 ${weather.feelsLike}. 오늘 6시~22시 ${forecast.extra}. 우산 문구: ${forecast.umbrella}`;
    return weather;
  } catch {
    return unavailableWeather(asOf);
  }
}
