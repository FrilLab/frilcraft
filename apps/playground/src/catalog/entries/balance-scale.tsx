import { BalanceScale } from "frilcraft/interactive/balance-scale";
import { registerComponent } from "../codegen.js";

type BalanceScalePlaygroundProps = {
  left: string;
  right: string;
  leftLabel: string;
  rightLabel: string;
  leftWeight: number;
  rightWeight: number;
  maxTilt: number;
};

export const componentDetail = registerComponent<BalanceScalePlaygroundProps>({
  id: "balance-scale",
  componentName: "BalanceScale",
  Preview: BalanceScale,
  defaultProps: {
    left: "Learn a new skill",
    right: "Two evenings a week",
    leftLabel: "Value ahead",
    rightLabel: "Time to spend",
    leftWeight: 3,
    rightWeight: 2,
    maxTilt: 14,
  },
  controls: [
    { key: "left", label: "Left content", description: "Each pan accepts any React content; the Playground edits text.", kind: "text", required: true },
    { key: "right", label: "Right content", description: "Each pan accepts any React content; the Playground edits text.", kind: "text", required: true },
    { key: "leftLabel", label: "Left label", description: "Caption under the left pan.", kind: "text", required: true },
    { key: "rightLabel", label: "Right label", description: "Caption under the right pan.", kind: "text", required: true },
    { key: "leftWeight", label: "Left weight", description: "Relative weight of the left pan.", kind: "number", min: 0, max: 10, step: 1, required: true },
    { key: "rightWeight", label: "Right weight", description: "Relative weight of the right pan.", kind: "number", min: 0, max: 10, step: 1, required: true },
    { key: "maxTilt", label: "Maximum tilt", description: "Beam angle in degrees when one side holds all the weight.", kind: "number", min: 0, max: 30, step: 1 },
  ],
  loadSourceFiles: async () => (await import("./balance-scale-source.js")).sourceFiles,
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  previewHint: "Change a weight in Properties to tip the scale.",
});
