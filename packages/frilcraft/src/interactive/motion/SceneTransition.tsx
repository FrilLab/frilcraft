"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "cn";
import { useTimeline, type PlaybackProps } from "./playback.js";

export interface SceneTransitionProps extends PlaybackProps {
  from: ReactNode;
  to: ReactNode;
  effect?: "push" | "wipe" | "fade";
  axis?: "horizontal" | "vertical";
}

export function SceneTransition({
  from,
  to,
  effect = "push",
  axis = "horizontal",
  className,
  ...motion
}: SceneTransitionProps) {
  const host = useRef<HTMLDivElement>(null);
  const { value } = useTimeline(host, { ...motion, duration: motion.duration ?? 650 });
  const horizontal = axis === "horizontal";
  const split = value * 100;
  function layer(incoming: boolean) {
    if (effect === "fade") return { opacity: incoming ? value : 1 - value };
    if (effect === "push")
      return { transform: `translate${horizontal ? "X" : "Y"}(${(incoming ? 100 : 0) - split}%)` };
    const inset = incoming ? 100 - split : split;
    return {
      clipPath: horizontal
        ? incoming
          ? `inset(0 ${inset}% 0 0)`
          : `inset(0 0 0 ${inset}%)`
        : incoming
          ? `inset(0 0 ${inset}% 0)`
          : `inset(${inset}% 0 0)`,
    };
  }
  return (
    <div
      ref={host}
      data-component="scene-transition"
      className={cn("fc-scene-transition isolate grid grid-cols-1 overflow-hidden", className)}
    >
      <div className="col-start-1 row-start-1 min-w-0" style={layer(false)} inert={value >= 0.5}>
        {from}
      </div>
      <div className="col-start-1 row-start-1 min-w-0" style={layer(true)} inert={value < 0.5}>
        {to}
      </div>
    </div>
  );
}

export { frameToTime, usePlayback } from "./playback.js";
