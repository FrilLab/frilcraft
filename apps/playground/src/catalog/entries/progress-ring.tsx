import { ProgressRing } from "frilcraft/interactive/progress-ring";
import { registerComponent } from "../codegen.js";
import { MotionPreview, timingControls, type Timing } from "./motion-preview.js";

type Props = Timing & { value: number; goal: number; color: string };
const label = "Weekly focus hours";
export const componentDetail = registerComponent<Props>({
  id: "progress-ring",
  componentName: "ProgressRing",
  defaultProps: { value: 18, goal: 20, color: "#318795", duration: 1600, easing: "ease-in-out" },
  exampleProps: { label, max: 24 },
  Preview: ({ duration, easing, value, goal, color }) => (
    <MotionPreview duration={duration}>
      {(progress) => (
        <div className="flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8">
          <ProgressRing {...{ value, goal, label, color, easing, progress }} max={24} />
          <div className="text-center sm:text-left">
            <h3 className="text-sm font-semibold">{label}</h3>
            <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
              {value} <span className="text-lg text-muted-foreground">/ 24 h</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {value >= goal ? "Goal reached" : `${goal - value} h until goal`} · {goal} h target
            </p>
          </div>
        </div>
      )}
    </MotionPreview>
  ),
  controls: [
    { key: "value", label: "Focus hours", kind: "number", min: 0, max: 24, step: 1, required: true },
    { key: "goal", label: "Goal (hours)", kind: "number", min: 0, max: 24, step: 1, required: true },
    { key: "color", label: "Arc color", kind: "color", required: true },
    ...timingControls,
  ],
  timeline: ({ duration }) => ({ duration, loop: false }),
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  loadSourceFiles: async () => (await import("./progress-ring-source.js")).sourceFiles,
  previewHint: "Set the goal marker, then replay the week to see how close the team came to its target.",
});
