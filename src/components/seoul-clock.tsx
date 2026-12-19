"use client";

import { useSyncExternalStore } from "react";

function seoulClock() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return `${hour}:${minute}`;
}

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000);
  const onVisible = () => {
    if (document.visibilityState === "visible") onChange();
  };
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

export function SeoulClock() {
  const time = useSyncExternalStore(subscribe, seoulClock, () => "");
  if (!time) return null;
  return <span className="font-normal text-muted tabular-nums"> · {time}</span>;
}
