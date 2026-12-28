"use client";

import { useRef, useState, type ReactNode } from "react";
import { cn } from "cn";
import { clamp, useTimeline, type PlaybackProps } from "./playback.js";

type Focus = { x: number; y: number };

export interface FocusZoomProps extends PlaybackProps {
  children: ReactNode;
  zoom?: number;
  focus?: Focus;
  defaultFocus?: Focus;
  onFocusChange?: (point: Focus) => void;
  interactive?: boolean;
  label?: string;
}

export function FocusZoom({
  children,
  zoom = 2,
  focus,
  defaultFocus = { x: 0.5, y: 0.5 },
  onFocusChange,
  interactive,
  label = "Pan zoomed content",
  className,
  ...motion
}: FocusZoomProps) {
  const host = useRef<HTMLDivElement>(null);
  const { value } = useTimeline(host, motion);
  const [local, setLocal] = useState(defaultFocus);
  const active = focus ?? local;
  const x = clamp(active.x);
  const y = clamp(active.y);
  const factor = Number.isFinite(zoom) ? Math.max(1, zoom) : 1;
  // Interpolate in log space so equal time steps cover equal zoom ratios.
  const scale = factor ** value;
  const enabled =
    (interactive ?? (motion.progress === undefined && motion.time === undefined)) &&
    factor > 1 &&
    (!focus || !!onFocusChange);
  const drag = useRef<{
    id: number;
    left: number;
    top: number;
    width: number;
    height: number;
    origin: Focus;
  } | null>(null);
  function move(nextX: number, nextY: number) {
    const next = { x: clamp(nextX), y: clamp(nextY) };
    if (!focus) setLocal(next);
    onFocusChange?.(next);
  }
  return (
    <div
      ref={host}
      data-component="focus-zoom"
      className={cn(
        "fc-focus-zoom overflow-hidden",
        enabled && "focus-visible:outline-2 focus-visible:outline-offset-4",
        enabled && scale > 1 && "touch-none cursor-grab select-none active:cursor-grabbing",
        className,
      )}
      role={enabled ? "group" : undefined}
      aria-label={enabled ? label : undefined}
      tabIndex={enabled ? 0 : undefined}
      onKeyDown={(event) => {
        if (!enabled || event.target !== event.currentTarget) return;
        const step = event.shiftKey ? 0.25 : 0.08;
        switch (event.key) {
          case "ArrowLeft":
            move(x - step, y);
            break;
          case "ArrowRight":
            move(x + step, y);
            break;
          case "ArrowUp":
            move(x, y - step);
            break;
          case "ArrowDown":
            move(x, y + step);
            break;
          case "Home":
            move(defaultFocus.x, defaultFocus.y);
            break;
          default:
            return;
        }
        event.preventDefault();
      }}
      onPointerDown={(event) => {
        if (!enabled || event.button !== 0 || !event.isPrimary || scale <= 1) return;
        const { width, height } = event.currentTarget.getBoundingClientRect();
        if (!width || !height) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = {
          id: event.pointerId,
          left: event.clientX,
          top: event.clientY,
          width,
          height,
          origin: { x, y },
        };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!enabled || !start || event.pointerId !== start.id || scale <= 1) return;
        move(
          start.origin.x + (start.left - event.clientX) / (start.width * (scale - 1)),
          start.origin.y + (start.top - event.clientY) / (start.height * (scale - 1)),
        );
      }}
      onLostPointerCapture={(event) => {
        if (event.pointerId === drag.current?.id) drag.current = null;
      }}
    >
      <div
        className="size-full"
        style={{ transformOrigin: `${x * 100}% ${y * 100}%`, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}

export { frameToTime, usePlayback } from "./playback.js";
