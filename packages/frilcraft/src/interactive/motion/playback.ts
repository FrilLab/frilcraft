"use client";

import { useEffect, useState, type RefObject } from "react";

export interface PlaybackProps {
  /** Normalized timeline position. Supplying it disables the local clock. */
  progress?: number;
  /** One traversal in milliseconds. */
  duration?: number;
  easing?: "linear" | "smooth" | "out";
  paused?: boolean;
  reverse?: boolean;
  /** Alternate between the endpoints without a jump. */
  loop?: boolean;
  className?: string;
}

export function clamp(value: number) {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

export function progressAt(elapsed: number, duration: number) {
  return duration > 0 ? clamp(elapsed / duration) : 1;
}

export function ease(position: number, easing: PlaybackProps["easing"] = "smooth") {
  const t = clamp(position);
  if (easing === "linear") return t;
  if (easing === "out") return 1 - (1 - t) ** 3;
  return t * t * (3 - 2 * t);
}

/** Keep the playhead in timeline space so reversal never changes the current pose. */
export function usePlayback(
  host: RefObject<Element | null>,
  { progress, duration = 1400, easing, paused, reverse, loop }: PlaybackProps,
) {
  const [phase, setPhase] = useState(reverse ? 1 : 0);
  const position = phase <= 1 ? phase : 2 - phase;
  const seek = (next: number) => setPhase(clamp(next));
  const controlled = progress !== undefined;
  const end = reverse ? 0 : 1;
  const finished = !loop && position === end;

  useEffect(() => {
    const element = host.current;
    if (controlled || !element || paused || finished) return;
    if (!(duration > 0 && Number.isFinite(duration))) {
      setPhase(end);
      return;
    }
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let visible = typeof IntersectionObserver === "undefined";
    let request: number | undefined;
    let previous: number | undefined;

    function tick(now: number) {
      const delta = (now - (previous ?? now)) / duration;
      previous = now;
      setPhase((current) => {
        const start = !loop && current > 1 ? 2 - current : current;
        const next = start + (reverse ? -delta : delta);
        return loop ? ((next % 2) + 2) % 2 : clamp(next);
      });
      request = requestAnimationFrame(tick);
    }

    function stop() {
      if (request !== undefined) cancelAnimationFrame(request);
      request = previous = undefined;
    }

    function sync() {
      if (disposed) return;
      stop();
      if (reduce?.matches) setPhase(end);
      else if (visible && !document.hidden) request = requestAnimationFrame(tick);
    }

    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
          });
    observer?.observe(element);
    document.addEventListener("visibilitychange", sync);
    reduce?.addEventListener("change", sync);
    sync();
    return () => {
      stop();
      disposed = true;
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduce?.removeEventListener("change", sync);
    };
  }, [host, controlled, duration, paused, reverse, loop, finished, end]);

  const time = controlled ? clamp(progress) : position;
  return { position: time, value: ease(time, easing), seek, finished: time === end && !loop };
}
