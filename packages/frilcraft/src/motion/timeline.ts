"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { clampProgress as clamp, ease, progressAt, type Easing } from "./timing.js";
import { usePlayback } from "./usePlayback.js";

export { clampProgress as clamp, ease, progressAt, frameToTime } from "./timing.js";

export { usePlayback };

export interface PlaybackProps {
  progress?: number;
  time?: number;
  duration?: number;
  easing?: Easing;
  paused?: boolean;
  reverse?: boolean;
  /** Alternate between endpoints. */
  loop?: boolean;
  className?: string;
}

/** Adapt the shared millisecond clock to a visible component or an explicit frame. */
export function useTimeline(
  host: RefObject<Element | null>,
  { progress, time, duration = 1400, easing = "ease-in-out", paused, reverse, loop }: PlaybackProps,
) {
  const length = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const controlled = progress !== undefined || time !== undefined;
  const [visible, setVisible] = useState(false);
  const playback = usePlayback({ duration: length, loop, reverse, alternate: true });
  const { play, pause, seek } = playback;
  const end = reverse ? 0 : 1;
  const local = length > 0 ? playback.progress : end;
  const position =
    progress !== undefined ? clamp(progress) : time !== undefined ? progressAt(time, { duration: length }) : local;
  const finished = !loop && position === end;

  // Preserve the visible position when the duration changes mid-flight.
  const last = useRef({ length, position });
  useLayoutEffect(() => {
    if (!controlled && last.current.length !== length) seek(last.current.position * length);
    last.current = { length, position };
  }, [length, position, controlled, seek]);

  useEffect(() => {
    const element = host.current;
    if (controlled || !element) return;
    let active = true;
    let intersects = typeof IntersectionObserver === "undefined";
    const sync = () => {
      if (active) setVisible(intersects && !document.hidden);
    };
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            intersects = entry.isIntersecting;
            sync();
          });
    observer?.observe(element);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      active = false;
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [host, controlled]);

  useEffect(() => {
    if (controlled || !visible || paused || finished || !length) pause();
    else play();
  }, [controlled, visible, paused, finished, length, play, pause]);

  return {
    playback,
    position,
    value: clamp(ease(position, easing)),
    seek: (next: number) => seek(clamp(next) * length),
    finished,
  };
}
