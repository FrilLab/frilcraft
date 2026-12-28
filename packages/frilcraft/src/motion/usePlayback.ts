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
  return useSyncExternalStore(subscribe, () => getQuery()?.matches ?? false, () => false);
}

export interface PlaybackOptions {
  /** Length of the timeline in milliseconds, including any delay. */
  duration: number;
  loop?: boolean;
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
  /** Continue, or start again from 0 when the clock is at the end. */
  readonly play: () => void;
  readonly pause: () => void;
  /** Play from 0. */
  readonly restart: () => void;
  /** Move to a time in milliseconds without changing whether the clock runs. */
  readonly seek: (time: number) => void;
}

/**
 * A clock for timelines in the browser. It renders its component once per frame while
 * it plays. With reduced motion, playing moves straight to the end; seeking still works.
 */
export function usePlayback({ duration, loop = false, autoPlay = false, initialTime = 0 }: PlaybackOptions): Playback {
  const length = duration > 0 ? duration : 0;
  const [clock, setClock] = useState(initialTime);
  const [playing, setPlaying] = useState(autoPlay);
  const reducedMotion = useReducedMotion();
  // Settings may change during playback, and the running frame loop must see them.
  const latest = useRef({ clock, length, loop });
  useLayoutEffect(() => { latest.current = { clock, length, loop }; });

  const seek = useCallback((time: number) => {
    const next = Math.min(latest.current.length, time > 0 ? time : 0);
    latest.current.clock = next;
    setClock(next);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const finish = () => {
      seek(latest.current.length);
      setPlaying(false);
    };
    if (reducedMotion) {
      finish();
      return;
    }
    let previous: number | undefined;
    let frame = requestAnimationFrame(function tick(now) {
      const next = latest.current.clock + (previous === undefined ? 0 : now - previous);
      previous = now;
      const end = latest.current.length;
      if (next >= end && !(latest.current.loop && end > 0)) {
        finish();
        return;
      }
      seek(next >= end ? next % end : next);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, reducedMotion, seek]);

  const play = useCallback(() => {
    if (latest.current.clock >= latest.current.length) seek(0);
    setPlaying(true);
  }, [seek]);
  const pause = useCallback(() => setPlaying(false), []);
  const restart = useCallback(() => {
    seek(0);
    setPlaying(true);
  }, [seek]);

  const time = Math.min(length, clock);
  return { time, progress: length > 0 ? time / length : 1, playing, play, pause, restart, seek };
}
