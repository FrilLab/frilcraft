import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Animate, objectMotionNames, objectStyle, usePlayback } from "frilcraft/motion/animate";
import { PlaybackControls, PlaybackStage } from "../../components/PlaybackControls.js";
import { registerComponent, serializeString } from "../codegen.js";
import { motionControls, motionDefaults, motionSettings } from "../motion-controls.js";
import type { MotionPlaygroundProps } from "../motion-controls.js";
import type { PreviewCallbacks } from "../types.js";

type AnimatePlaygroundProps = MotionPlaygroundProps & { text: string; delay: number };

function ObjectExamples() {
  const duration = 1600;
  const playback = usePlayback({ duration, initialTime: duration });
  const percent = Math.round(playback.progress * 100);
  return (
    <div role="group" aria-label="Object motion comparison">
      <p className="my-3 text-sm text-muted-foreground">
        Scrub the same timeline across all objects. Use these helpers with your own content.
      </p>
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
        {objectMotionNames.map(name => (
          <div key={name} className="grid min-w-0 justify-items-center gap-4 overflow-hidden rounded-lg border py-5">
            <span aria-hidden="true" className="h-9 w-9 rounded-lg rounded-tr-none bg-foreground"
              style={objectStyle(name, playback.progress)} />
            <code className="text-xs">{name}</code>
          </div>
        ))}
      </div>
      <PlaybackControls playback={playback} label="Object motion progress" position={percent} max={100}
        text={`${percent}%`} onSeek={value => playback.seek(value * duration / 100)} />
      <p className="mt-3 text-sm text-muted-foreground">Example</p>
      <code className="block break-all text-xs">objectStyle("stamp", progress, 0.8)</code>
    </div>
  );
}

function AnimatePreview({ text, delay, loop, onPropChange: _onPropChange, ...motion }: AnimatePlaygroundProps & PreviewCallbacks) {
  const [compare, setCompare] = useState(false);
  return (
    <>
      <PlaybackStage duration={delay + motion.duration} loop={loop} settings={motionSettings({ ...motion, loop }, delay)}>
        {(time) => (
          <Animate {...motion} delay={delay} time={time}>
            <p className="max-w-md rounded-lg border bg-background px-8 py-6 text-center text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]">{text}</p>
          </Animate>
        )}
      </PlaybackStage>
      <Button className="mt-4" variant="outline" aria-expanded={compare} onClick={() => setCompare(!compare)}>
        Compare object motions
      </Button>
      {compare && <ObjectExamples />}
    </>
  );
}

export const componentDetail = registerComponent<AnimatePlaygroundProps>({
  id: "animate",
  module: "motion",
  componentName: "Animate",
  Preview: AnimatePreview,
  defaultProps: { ...motionDefaults, type: "slide", text: "Move any content", delay: 0 },
  controls: [
    { key: "text", label: "Content", description: "Animate accepts any React content; the Playground edits text.", kind: "text", toUsageProps: () => ({}) },
    ...motionControls.map((control) => (control.key === "type" ? { ...control, required: true } : control)),
    { key: "delay", label: "Delay", description: "Milliseconds to wait before the start.", kind: "number", min: 0, max: 5000, step: 50 },
  ],
  exampleChildren: ({ text }) => [`<p>{${serializeString(text)}}</p>`],
  timeline: ({ delay, duration, loop }) => ({ duration: delay + duration, loop }),
  loadSourceFiles: async () => (await import("./animate-source.js")).sourceFiles,
  sourceSetup: { dependencies: [], tailwind: false },
  previewHint: "Press Play, or drag the slider to any point of the motion.",
});
