import { TrendLine } from "frilcraft/interactive/trend-line";
import { registerComponent } from "../codegen.js";
import { MotionPreview, timingControls, type Timing } from "./motion-preview.js";

const points = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map(
  (label, i) => ({ label, value: [31, 38, 36, 51, 47, 55, 68, 64, 69, 82, 76, 91][i] }),
);
type Props = Timing & { label: string; unit: string; color: string; inspectable: boolean };

export const componentDetail = registerComponent<Props>({
  id: "trend-line",
  componentName: "TrendLine",
  defaultProps: {
    label: "Team adoption",
    unit: "%",
    color: "#2688b5",
    inspectable: true,
    duration: 2000,
    easing: "ease-in-out",
  },
  exampleProps: { points },
  Preview: ({ duration, easing, label, unit, color, inspectable }) => (
    <MotionPreview duration={duration}>
      {(progress) => <TrendLine {...{ points, progress, easing, label, unit, color, inspectable }} />}
    </MotionPreview>
  ),
  controls: [
    { key: "label", kind: "text", label: "Series title", required: true },
    { key: "unit", kind: "text", label: "Unit", required: true },
    { key: "color", kind: "color", label: "Line color", required: true },
    { key: "inspectable", kind: "boolean", label: "Inspect points" },
    ...timingControls,
  ],
  timeline: ({ duration }) => ({ duration, loop: false }),
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  loadSourceFiles: async () => (await import("./trend-line-source.js")).sourceFiles,
  previewHint:
    "Hover, tap or focus the chart and press the arrow keys to inspect a month. Escape returns to playback.",
});
