import { useRef, useState, type ReactNode } from "react";
import { useTimeline, type PlaybackProps } from "frilcraft/interactive/playback";
import { PlaybackControls } from "../../components/PlaybackControls.js";
import { Button } from "@/components/ui/button";

export type Timing = { duration: number; easing: Extract<PlaybackProps["easing"], string> };
export const timingControls = [
  { key: "duration", label: "Duration (ms)", kind: "number", min: 100, max: 30000, step: 100, required: true },
  {
    key: "easing",
    label: "Easing",
    kind: "select",
    required: true,
    options: [
      { value: "linear", label: "Linear" },
      { value: "ease-in-out", label: "Ease in and out" },
      { value: "ease-out", label: "Ease out" },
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
  const { playback, position, seek, finished } = useTimeline(host, { duration, paused, reverse, loop });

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
      <PlaybackControls
        playback={{
          ...playback,
          pause: () => pause(true),
          play: () => {
            if (finished) seek(reverse ? 1 : 0);
            pause(false);
            playback.play();
          },
        }}
        label="Playback progress"
        position={Math.round(position * 1000)}
        max={1000}
        text={`${((position * duration) / 1000).toFixed(2)} s`}
        onSeek={(n) => seek(n / 1000)}
      />
      <div className="flex flex-wrap gap-2 motion-reduce:hidden">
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
