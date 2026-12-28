"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const getQuery = () => (typeof window.matchMedia === "function" ? window.matchMedia(reducedMotionQuery) : null);
const subscribe = (onChange: () => void) => {
  const query = getQuery();
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
};

/** Whether the visitor asked the system for less motion. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => getQuery()?.matches ?? false,
    () => false,
  );
}

export interface PlaybackOptions {
  /** Length of the timeline in milliseconds, including any delay. */
  duration: number;
  loop?: boolean;
  /** Run toward zero. Changing direction preserves the current time. */
  reverse?: boolean;
  /** Bounce at each end instead of wrapping when looping. */
  alternate?: boolean;
  /** Start playing after mount. */
  autoPlay?: boolean;
  /** Where the clock starts, in milliseconds. */
  initialTime?: number;
}

export interface Playback {
  /** Current time in milliseconds. */
  readonly time: number;
  /** Current time as a fraction of the duration, from 0 to 1. */
  readonly progress: number;
  readonly playing: boolean;
  /** Continue, or replay after reaching the destination. */
  readonly play: () => void;
  readonly pause: () => void;
  /** Play from the start of the selected direction. */
  readonly restart: () => void;
  /** Move to a time in milliseconds without changing whether the clock runs. */
  readonly seek: (time: number) => void;
}

/**
 * A clock for timelines in the browser. It renders its component once per frame while
 * it plays. With reduced motion, playing moves straight to the destination; seeking still works.
 */
export function usePlayback({
  duration,
  loop = false,
  autoPlay = false,
  reverse = false,
  alternate = false,
  initialTime = reverse ? duration : 0,
}: PlaybackOptions): Playback {
  const length = duration > 0 ? duration : 0;
  const [clock, setClock] = useState(initialTime);
  const [playing, setPlaying] = useState(autoPlay);
  const reducedMotion = useReducedMotion();
  // Settings may change during playback, and the running frame loop must see them.
  const returning = useRef(false);
  const latest = useRef({ clock, length, loop, alternate });
  useLayoutEffect(() => {
    latest.current = { clock, length, loop, alternate };
    if (!loop || !alternate) returning.current = false;
  });

  const seek = useCallback((time: number) => {
    const next = Math.min(latest.current.length, time > 0 ? time : 0);
    latest.current.clock = next;
    setClock(next);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const finish = () => {
      seek(reverse ? 0 : latest.current.length);
      setPlaying(false);
    };
    if (reducedMotion) {
      finish();
      return;
    }
    let previous: number | undefined;
    let frame = requestAnimationFrame(function tick(now) {
      const { clock: current, length: end, loop: repeat, alternate: bounce } = latest.current;
      const delta = previous === undefined ? 0 : now - previous;
      const backwards = reverse !== returning.current;
      const next = current + (backwards ? -delta : delta);
      previous = now;
      if (backwards ? next <= 0 : next >= end) {
        if (!repeat || end <= 0) {
          finish();
          return;
        }
        const past = backwards ? -next : next - end;
        const distance = past % end;
        if (bounce && Math.floor(past / end) % 2 === 0) returning.current = !returning.current;
        seek(reverse !== returning.current ? end - distance : distance);
      } else {
        seek(next);
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, reducedMotion, reverse, seek]);

  const play = useCallback(() => {
    const { clock: time, length: end, loop: repeat, alternate: bounce } = latest.current;
    if (!(repeat && bounce) && (reverse ? time <= 0 : time >= end)) seek(reverse ? end : 0);
    setPlaying(true);
  }, [reverse, seek]);
  const pause = useCallback(() => setPlaying(false), []);
  const restart = useCallback(() => {
    returning.current = false;
    seek(reverse ? latest.current.length : 0);
    setPlaying(true);
  }, [reverse, seek]);

  const time = Math.min(length, clock);
  return { time, progress: length > 0 ? time / length : 1, playing, play, pause, restart, seek };
}
