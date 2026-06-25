import { useEffect, useState } from "react";

export const LIVE_CLOCK_INTERVAL_MS = 60_000;

export type Clock = () => Date;

export function getCurrentTime(): Date {
  return new Date();
}

export function useLiveNow({
  clock = getCurrentTime,
  initialNow,
  intervalMs = LIVE_CLOCK_INTERVAL_MS
}: {
  clock?: Clock;
  initialNow?: Date;
  intervalMs?: number;
} = {}): Date {
  const [now, setNow] = useState(() => initialNow ?? clock());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(clock());
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [clock, intervalMs]);

  return now;
}
