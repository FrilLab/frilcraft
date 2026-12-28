"use client";

import { useRef } from "react";
import { cn } from "cn";
import { clamp, useTimeline, type PlaybackProps } from "./playback.js";

export interface ComparisonBarsProps extends PlaybackProps {
  items: readonly { label: string; value: number; color?: string }[];
  unit?: string;
  color?: string;
  stagger?: number;
}

export function ComparisonBars({
  items,
  unit = "",
  color = "currentColor",
  stagger = 0.32,
  className,
  ...motion
}: ComparisonBarsProps) {
  const host = useRef<HTMLUListElement>(null);
  const { value } = useTimeline(host, motion);
  const data = items.filter((item) => Number.isFinite(item.value));
  const values = data.map((item) => item.value);
  const min = Math.min(0, ...values);
  const span = Math.max(0, ...values) - min || 1;
  const zero = (-min / span) * 100;
  const spread = data.length < 2 ? 0 : Math.min(0.95, clamp(stagger));

  return (
    <ul
      data-component="comparison-bars"
      ref={host}
      className={cn("fc-comparison-bars m-0 grid list-none gap-5 p-0", className)}
    >
      {data.map((item, i) => {
        const width = (Math.abs(item.value) / span) * 100;
        const negative = item.value < 0;
        const start = (spread * i) / Math.max(1, data.length - 1);
        const t = clamp((value - start) / (1 - spread));
        return (
          <li key={i} className="grid gap-2">
            <div className="flex justify-between gap-3 text-sm">
              <span>{item.label}</span>
              <strong className="tabular-nums">
                {item.value}
                {unit}
              </strong>
            </div>
            <div aria-hidden="true" className="relative h-3 rounded-sm">
              <div className="absolute inset-0 rounded-sm bg-current opacity-[.08]" />
              <div
                className="absolute h-full rounded-sm"
                style={{
                  left: `${negative ? zero - width : zero}%`,
                  width: `${width}%`,
                  backgroundColor: item.color ?? color,
                  transformOrigin: negative ? "right" : "left",
                  transform: `scaleX(${t})`,
                }}
              />
              <div className="absolute -inset-y-1 w-px bg-current opacity-60" style={{ left: `${zero}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export { frameToTime, usePlayback } from "./playback.js";
