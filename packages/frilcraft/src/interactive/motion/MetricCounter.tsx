"use client";

import { useMemo, useRef } from "react";
import { cn } from "cn";
import { useTimeline, type PlaybackProps } from "./playback.js";

export interface MetricCounterProps extends PlaybackProps {
  from?: number;
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
}

export function MetricCounter({
  from = 0,
  to,
  decimals = 0,
  prefix = "",
  suffix = "",
  locale = "en-US",
  className,
  ...motion
}: MetricCounterProps) {
  const host = useRef<HTMLSpanElement>(null);
  const { value } = useTimeline(host, { ...motion, easing: motion.easing ?? "ease-out" });
  const digitsForDisplay = Math.min(12, Math.max(0, Math.floor(decimals) || 0));
  const formatter = useMemo(() => {
    const digits = digitsForDisplay;
    const options = { minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: "auto" } as const;
    try {
      return new Intl.NumberFormat(locale, options);
    } catch {
      return new Intl.NumberFormat("en-US", options);
    }
  }, [locale, digitsForDisplay]);
  const start = Number.isFinite(from) ? from : 0;
  const end = Number.isFinite(to) ? to : 0;
  const format = (number: number) =>
    prefix + formatter.format(Math.abs(number) < 0.5 * 10 ** -digitsForDisplay ? 0 : number) + suffix;
  return (
    <span
      ref={host}
      data-component="metric-counter"
      className={cn("fc-metric-counter inline-grid tabular-nums", className)}
    >
      <span className="sr-only">{format(motion.reverse && motion.progress === undefined ? start : end)}</span>
      {[start, end].map((n, i) => (
        <span key={i} aria-hidden="true" className="invisible col-start-1 row-start-1">
          {format(n)}
        </span>
      ))}
      <span aria-hidden="true" className="col-start-1 row-start-1">
        {format(start * (1 - value) + end * value)}
      </span>
    </span>
  );
}

export { frameToTime, usePlayback } from "./playback.js";
