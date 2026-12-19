import type { SkyKind } from "@/lib/weather";

const COLD = [
  "한랭하다. 방한 조치를 유지한다.",
  "체감 온도가 낮다. 말단 보온이 필요하다.",
  "외기 온도가 낮다. 노출 시간을 줄인다.",
];

const CHILLY = [
  "쌀쌀하다. 겉옷을 준비한다.",
  "일교차가 있다. 보온을 유지한다.",
  "외기가 차다. 얇은 방한층을 추가한다.",
];

const FRESH = [
  "기온이 선선하다. 얇은 겉옷이면 충분하다.",
  "활동하기 무난한 기온이다.",
  "외기가 안정적이다.",
];

const MILD = [
  "온화하다. 가벼운 옷차림이 가능하다.",
  "기온이 적당하다.",
  "외기 부담이 적다.",
];

const WARM = [
  "고온이다. 통풍과 수분 보충이 필요하다.",
  "더위가 예상된다. 노출을 줄인다.",
  "기온이 높다. 얇은 옷차림을 유지한다.",
];

const RAIN = [
  "강수가 있다. 우산을 지참하고 노면 상태를 확인한다.",
  "우천이다. 이동 시간을 여유 있게 잡는다.",
  "빗길이다. 미끄럼을 경계한다.",
];

const SNOW = [
  "강설이다. 노면 결빙을 확인한다.",
  "눈이 내린다. 보행 속도를 낮춘다.",
  "설천이다. 방한과 미끄럼 방지를 병행한다.",
];

function pick(lines: string[], index: number) {
  const slot = ((index % lines.length) + lines.length) % lines.length;
  return lines[slot];
}

function byFeels(feels: number | null) {
  if (feels === null) return COLD;
  if (feels <= 2) return COLD;
  if (feels <= 10) return CHILLY;
  if (feels <= 17) return FRESH;
  if (feels <= 23) return MILD;
  return WARM;
}

export function weatherClosing(kind: SkyKind, feelsLikeC: number | null, index: number) {
  if (kind === "snow") return pick(SNOW, index);
  if (kind === "rain" || kind === "drizzle") return pick(RAIN, index);
  return pick(byFeels(feelsLikeC), index);
}
