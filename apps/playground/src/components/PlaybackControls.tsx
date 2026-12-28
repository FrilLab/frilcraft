import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import Pause from "lucide-react/icons/pause";
import Play from "lucide-react/icons/play";
import RotateCcw from "lucide-react/icons/rotate-ccw";
import { usePlayback, useReducedMotion } from "frilcraft/motion/animate";
import type { Playback } from "frilcraft/motion/animate";
import { Button } from "@/components/ui/button";

/** Play, restart, and scrub one timeline. Position and maximum use the caller's unit. */
export function PlaybackControls({ playback, label, position, max, step = 1, text, onSeek }: {
  playback: Playback;
  label: string;
  position: number;
  max: number;
  step?: number;
  text: string;
  onSeek: (position: number) => void;
}) {
  const reducedMotion = useReducedMotion();
  return (
    <div className="grid gap-2">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" aria-label={playback.playing ? "Pause" : "Play"} onClick={playback.playing ? playback.pause : playback.play}>
          {playback.playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Back to start"
          onClick={() => { playback.pause(); playback.seek(0); }}
        >
          <RotateCcw aria-hidden="true" />
        </Button>
        <input
          className="h-9 min-w-0 flex-1 cursor-pointer accent-primary"
          type="range"
          aria-label={label}
          aria-valuetext={text}
          min={0}
          max={max}
          step={step}
          value={position}
          onChange={(event) => { playback.pause(); onSeek(Number(event.target.value)); }}
        />
        <output className="w-16 text-right font-mono text-xs text-muted-foreground tabular-nums">{text}</output>
      </div>
      {reducedMotion && <p className="text-xs text-muted-foreground">Your system asks for less motion, so Play goes to the end. Drag the slider to see each step.</p>}
    </div>
  );
}

/**
 * Preview a component that takes a `time`. It opens at rest and plays only on request.
 * Changing `settings` replays a finished motion so the change is visible.
 */
export function PlaybackStage({ duration, loop, settings, children }: {
  duration: number;
  loop: boolean;
  settings: string;
  children: (time: number) => ReactNode;
}) {
  const playback = usePlayback({ duration, loop, initialTime: duration });
  const { progress, restart, seek } = playback;
  const last = useRef({ duration, settings, progress });

  useLayoutEffect(() => {
    const before = last.current;
    if (before.settings !== settings && before.progress === 1) restart();
    // A new duration keeps the same place in the motion, not the same millisecond.
    else if (before.duration !== duration) seek(before.progress * duration);
  }, [duration, settings, restart, seek]);
  useLayoutEffect(() => { last.current = { duration, settings, progress }; });

  return (
    <div className="grid gap-8">
      <div className="grid min-h-[240px] place-items-center overflow-hidden sm:min-h-[340px]">{children(playback.time)}</div>
      <PlaybackControls
        playback={playback}
        label="Progress"
        position={Math.round(progress * 100)}
        max={100}
        text={`${Math.round(progress * 100)}%`}
        onSeek={(percent) => seek((percent / 100) * duration)}
      />
    </div>
  );
}
