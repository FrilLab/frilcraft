import { useRef, useState, type ReactNode } from "react";
import { usePlayback, type PlaybackProps } from "frilcraft/interactive/playback";
import { Button } from "@/components/ui/button";

export type Timing = { duration: number; easing: NonNullable<PlaybackProps["easing"]> };
export const timingControls = [
  { key: "duration", label: "Duration (ms)", kind: "number", min: 100, max: 30000, step: 100, required: true },
  {
    key: "easing",
    label: "Easing",
    kind: "select",
    required: true,
    options: [
      { value: "linear", label: "Linear" },
      { value: "smooth", label: "Ease in and out" },
      { value: "out", label: "Ease out" },
    ],
  },
] as const;

export function MotionPreview({
  duration,
  children,
}: {
  duration: number;
  children: (position: number, seek: (position: number) => void) => ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [paused, pause] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [loop, setLoop] = useState(false);
  const { position, seek, finished } = usePlayback(host, { duration, paused, reverse, loop });
  const playing = !paused && !finished;

  return (
    <div ref={host} className="mx-auto grid max-w-xl gap-6">
      <div
        data-frame=""
        className="grid min-h-72 w-full min-w-0 grid-cols-1 items-center sm:min-h-[360px] rounded-xl border bg-background p-5 sm:p-8"
      >
        {children(position, (next) => {
          pause(true);
          seek(next);
        })}
      </div>
      <div className="flex items-center gap-3">
        <input
          type="range"
          className="h-6 min-w-0 flex-1 cursor-pointer accent-primary"
          aria-label="Playback progress"
          min={0}
          max={1000}
          value={Math.round(position * 1000)}
          aria-valuetext={`${Math.round(position * 100)}%`}
          onChange={(event) => {
            pause(true);
            seek(event.target.valueAsNumber / 1000);
          }}
        />
        <span className="text-xs tabular-nums text-muted-foreground">
          {((position * duration) / 1000).toFixed(2)} / {(duration / 1000).toFixed(2)} s
        </span>
      </div>
      <p className="hidden text-xs text-muted-foreground motion-reduce:block">
        Reduced motion is on. Scrub to preview any frame.
      </p>
      <div className="flex flex-wrap gap-2 motion-reduce:hidden">
        <Button
          size="sm"
          className="w-20"
          onClick={() => {
            if (finished) seek(reverse ? 1 : 0);
            pause(playing);
          }}
        >
          {playing ? "Pause" : finished ? "Replay" : "Play"}
        </Button>
        <Button
          size="sm"
          variant={reverse ? "default" : "outline"}
          aria-pressed={reverse}
          onClick={() => {
            setReverse(!reverse);
            pause(false);
          }}
        >
          Reverse
        </Button>
        <Button
          size="sm"
          variant={loop ? "default" : "outline"}
          aria-pressed={loop}
          onClick={() => {
            setLoop(!loop);
            if (!loop) pause(false);
          }}
        >
          Loop
        </Button>
      </div>
    </div>
  );
}
