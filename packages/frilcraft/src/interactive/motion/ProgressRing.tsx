"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "cn";
import { clamp, useTimeline, type PlaybackProps } from "./playback.js";

export interface ProgressRingProps extends PlaybackProps {
  label: string;
  value: number;
  max?: number;
  /** Optional target marker, expressed in the same units as value. */
  goal?: number;
  color?: string;
  children?: ReactNode;
}

export function ProgressRing({
  label,
  value,
  max = 100,
  goal,
  color = "currentColor",
  children,
  className,
  ...motion
}: ProgressRingProps) {
  const host = useRef<HTMLDivElement>(null);
  const { value: reveal } = useTimeline(host, motion);
  const limit = Number.isFinite(max) && max > 0 ? max : 100;
  const amount = Number.isFinite(value) ? Math.max(0, Math.min(limit, value)) : 0;
  const fill = (amount / limit) * reveal;
  const target = goal !== undefined && Number.isFinite(goal) ? clamp(goal / limit) : null;
  return (
    <div
      ref={host}
      data-component="progress-ring"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={amount}
      aria-valuetext={target === null ? undefined : `${amount} of ${limit}, goal ${target * limit}`}
      className={cn(
        "fc-progress-ring relative grid aspect-square w-44 max-w-full place-items-center tabular-nums",
        className,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 120 120" className="absolute inset-0 size-full" fill="none">
        <circle cx="60" cy="60" r="49" stroke="currentColor" strokeOpacity=".1" strokeWidth="9" />
        <circle
          cx="60"
          cy="60"
          r="49"
          pathLength="1"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
          opacity={fill === 0 ? 0 : 1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - fill}
        />
        {target !== null && (
          <path
            d="M60 3v15"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            transform={`rotate(${target * 360} 60 60)`}
          />
        )}
      </svg>
      <div aria-hidden="true" className="relative max-w-[64%] text-center">
        {children ?? <strong className="text-3xl">{Math.round(fill * 100)}%</strong>}
      </div>
    </div>
  );
}

export { frameToTime, usePlayback } from "./playback.js";
