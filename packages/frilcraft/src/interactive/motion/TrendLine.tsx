"use client";

import { useMemo, useRef, useState, type PointerEvent } from "react";
import { cn } from "cn";
import { clamp, useTimeline, type PlaybackProps } from "./playback.js";

export interface TrendLineProps extends PlaybackProps {
  points: readonly { label: string; value: number }[];
  label: string;
  unit?: string;
  color?: string;
  inspectable?: boolean;
}

export function TrendLine({
  points,
  label,
  unit = "",
  color = "currentColor",
  inspectable = true,
  className,
  ...motion
}: TrendLineProps) {
  const host = useRef<HTMLElement>(null);
  const { value } = useTimeline(host, motion);
  const [selection, select] = useState<number | null>(null);
  const series = useMemo(() => {
    const data = points.filter((point) => Number.isFinite(point.value));
    const values = data.map((point) => point.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const ys = values.map((n) => (max === min ? 50 : 92 - (84 * (n - min)) / (max - min)));
    const line = ys.map((y, i) => `${(100 * i) / Math.max(1, ys.length - 1)},${y}`).join(" ");
    return { data, ys, line };
  }, [points]);
  const { data, ys, line } = series;
  const last = data.length - 1;
  const position = value * last;
  const inspecting = inspectable && selection !== null;
  const active = inspecting ? Math.min(selection, last) : position;
  const index = Math.max(0, Math.floor(active));
  const y = ys[index] + ((ys[index + 1] ?? ys[index]) - ys[index]) * (active - index);
  const x = last > 0 ? active / last : 0;
  const point = data[index];

  function inspect(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    select(Math.round(clamp((event.clientX - rect.left) / rect.width) * last));
  }

  return (
    <figure ref={host} data-component="trend-line" className={cn("fc-trend-line m-0 grid gap-3", className)}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <strong>{label}</strong>
        {point && (
          <span aria-hidden="true" className="tabular-nums">
            {point.label} · {point.value}
            {unit}
          </span>
        )}
      </figcaption>
      {point ? (
        <>
          <ol className="sr-only">
            {data.map((p, i) => (
              <li key={i}>
                {p.label} {p.value}
                {unit}
              </li>
            ))}
          </ol>
          <div className="relative mx-1 h-[9rem]" style={{ color }}>
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible"
            >
              {[8, 50, 92].map((row) => (
                <path
                  key={row}
                  d={`M0,${row} H100`}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity=".18"
                  strokeDasharray="3 4"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              <polyline
                points={line}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                style={{
                  clipPath: `inset(-5% ${inspecting ? -1 : 100 * (1 - value)}% -5% -1%)`,
                }}
              />
            </svg>
            <div
              className="absolute inset-y-0 border-l border-current opacity-30"
              style={{ left: `${x * 100}%` }}
            />
            <div
              className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current shadow-[0_0_0_5px_color-mix(in_srgb,currentColor_15%,transparent)]"
              style={{ left: `${x * 100}%`, top: `${y}%` }}
            />
            {inspectable && last > 0 && (
              <div
                role="slider"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={last}
                aria-valuenow={index}
                aria-valuetext={`${point.label} ${point.value}${unit}`}
                tabIndex={0}
                className="absolute inset-0 cursor-crosshair touch-pan-y rounded focus-visible:outline-2 focus-visible:outline-offset-4"
                onPointerMove={inspect}
                onPointerDown={inspect}
                onPointerCancel={() => select(null)}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse") select(null);
                }}
                onBlur={() => select(null)}
                onKeyDown={(event) => {
                  const keys: Record<string, number> = {
                    ArrowLeft: index - 1,
                    ArrowDown: index - 1,
                    ArrowRight: index + 1,
                    ArrowUp: index + 1,
                    Home: 0,
                    End: last,
                  };
                  if (event.key === "Escape") select(null);
                  if (!Object.hasOwn(keys, event.key)) return;
                  event.preventDefault();
                  select(Math.min(last, Math.max(0, keys[event.key])));
                }}
              />
            )}
          </div>
          <div aria-hidden="true" className="flex justify-between text-xs opacity-75">
            <span>{data[0].label}</span>
            {last > 0 && <span>{data[last].label}</span>}
          </div>
        </>
      ) : (
        <span>No data</span>
      )}
    </figure>
  );
}

export { frameToTime, usePlayback } from "./playback.js";
