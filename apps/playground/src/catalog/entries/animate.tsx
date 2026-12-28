import { Animate } from "frilcraft/motion/animate";
import { PlaybackStage } from "../../components/PlaybackControls.js";
import { registerComponent, serializeString } from "../codegen.js";
import { motionControls, motionDefaults, motionSettings } from "../motion-controls.js";
import type { MotionPlaygroundProps } from "../motion-controls.js";
import type { PreviewCallbacks } from "../types.js";

type AnimatePlaygroundProps = MotionPlaygroundProps & { text: string; delay: number };

function AnimatePreview({ text, delay, loop, onPropChange: _onPropChange, ...motion }: AnimatePlaygroundProps & PreviewCallbacks) {
  return (
    <PlaybackStage duration={delay + motion.duration} loop={loop} settings={motionSettings({ ...motion, loop }, delay)}>
      {(time) => (
        <Animate {...motion} delay={delay} time={time}>
          <p className="max-w-md rounded-lg border bg-background px-8 py-6 text-center text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]">{text}</p>
        </Animate>
      )}
    </PlaybackStage>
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
