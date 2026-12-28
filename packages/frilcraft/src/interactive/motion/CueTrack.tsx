"use client";

import { useMemo, useRef } from "react";
import { cn } from "cn";
import { clamp, useTimeline, type PlaybackProps } from "./playback.js";

export interface CueTrackProps extends Omit<PlaybackProps, "easing"> {
  cues: readonly { text: string; startMs: number; endMs: number }[];
  color?: string;
  onSeek?: (timeMs: number) => void;
}

export function CueTrack({ cues, color = "currentColor", onSeek, className, ...motion }: CueTrackProps) {
  const host = useRef<HTMLDivElement>(null);
  const track = useMemo(
    () =>
      cues.filter(
        (cue) =>
          Number.isFinite(cue.startMs) &&
          Number.isFinite(cue.endMs) &&
          cue.startMs >= 0 &&
          cue.endMs > cue.startMs,
      ),
    [cues],
  );
  const lastEnd = track.reduce((end, cue) => Math.max(end, cue.endMs), 0);
  const requested = motion.duration ?? lastEnd;
  const duration = Number.isFinite(requested) ? Math.max(requested, lastEnd) : lastEnd;
  const { position, seek } = useTimeline(host, { ...motion, duration, easing: "linear" });
  const controlled = motion.progress !== undefined || motion.time !== undefined;
  const interactive = !controlled || !!onSeek;
  return (
    <div
      ref={host}
      data-component="cue-track"
      className={cn("fc-cue-track flex flex-wrap items-baseline gap-x-[.28em] gap-y-[.12em]", className)}
    >
      {track.map(({ text, startMs, endMs }, i) => {
        // Compare in timeline space so seeking to a cue lands exactly on its boundary.
        const start = startMs / duration;
        const end = endMs / duration;
        const current = position >= start && position < end;
        const fill = clamp((position - start) / (end - start));
        const content = (
          <>
            {text}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[.085em] origin-left rounded-full"
              style={{ backgroundColor: color, transform: `scaleX(${fill})` }}
            />
          </>
        );
        const classes = cn(
          "relative max-w-full whitespace-pre-wrap pb-[.1em] [overflow-wrap:anywhere]",
          current && "rounded-sm bg-current/10",
        );
        if (!interactive)
          return (
            <span key={i} aria-current={current ? "time" : undefined} className={classes}>
              {content}
            </span>
          );
        return (
          <button
            type="button"
            key={i}
            className={cn(
              classes,
              "cursor-pointer border-0 px-0 pt-0 text-left text-inherit [font:inherit] focus-visible:outline-2 focus-visible:outline-offset-2",
              !current && "bg-transparent",
            )}
            aria-current={current ? "time" : undefined}
            onClick={() => {
              if (!controlled) seek(start);
              onSeek?.(startMs);
            }}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}

export { frameToTime, usePlayback } from "./playback.js";
