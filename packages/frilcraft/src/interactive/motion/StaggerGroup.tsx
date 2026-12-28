"use client";

import { Children, useRef, type ReactNode } from "react";
import { cn } from "cn";
import { clamp, usePlayback, type PlaybackProps } from "./playback.js";

export interface StaggerGroupProps extends PlaybackProps {
  children: ReactNode;
  stagger?: number;
  order?: "first" | "last" | "center";
  distance?: number;
}

export function StaggerGroup({
  children,
  stagger = 0.58,
  order = "first",
  distance = 22,
  className,
  ...motion
}: StaggerGroupProps) {
  const host = useRef<HTMLDivElement>(null);
  const { value } = usePlayback(host, { ...motion, easing: motion.easing ?? "linear" });
  const items = Children.toArray(children);
  const last = items.length - 1;
  const spread = last < 1 || (order === "center" && last === 1) ? 0 : Math.min(0.95, clamp(stagger));
  return (
    <div ref={host} data-component="stagger-group" className={cn("fc-stagger-group grid gap-3", className)}>
      {Children.map(items, (child, index) => {
        const rank =
          order === "center"
            ? Math.floor(Math.abs(index - last / 2)) / Math.max(1, Math.floor(last / 2))
            : (order === "last" ? last - index : index) / Math.max(1, last);
        const t = clamp((value - spread * rank) / (1 - spread));
        const offset = (1 - t) ** 3;
        return (
          <div
            inert={t === 0}
            style={{
              opacity: 1 - (1 - t) ** 2,
              transform:
                t === 1
                  ? "none"
                  : `translateY(${offset * (Number.isFinite(distance) ? distance : 0)}px) scale(${1 - 0.035 * offset})`,
            }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
}
