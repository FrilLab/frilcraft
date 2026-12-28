import { ComparisonBars } from "frilcraft/interactive/comparison-bars";
import { registerComponent } from "../codegen.js";
import { MotionPreview, timingControls, type Timing } from "./motion-preview.js";

const items = [
  { label: "Direct", value: 32 },
  { label: "Organic search", value: 21 },
  { label: "Social", value: -12 },
  { label: "Referrals", value: 17 },
];
type Props = Timing & { unit: string; color: string; stagger: number };

export const componentDetail = registerComponent<Props>({
  id: "comparison-bars",
  componentName: "ComparisonBars",
  defaultProps: { unit: "%", color: "#25849b", stagger: 0.32, duration: 1500, easing: "ease-in-out" },
  exampleProps: { items },
  Preview: ({ duration, easing, unit, color, stagger }) => (
    <MotionPreview duration={duration}>
      {(progress) => (
        <div>
          <h3 className="mb-5 font-semibold">Traffic change · Q2</h3>
          <ComparisonBars {...{ items, progress, easing, unit, color, stagger }} />
        </div>
      )}
    </MotionPreview>
  ),
  controls: [
    { key: "unit", kind: "text", label: "Unit", required: true },
    { key: "color", kind: "color", label: "Bar color", required: true },
    { key: "stagger", label: "Stagger", kind: "number", min: 0, max: 0.95, step: 0.05 },
    ...timingControls,
  ],
  timeline: ({ duration }) => ({ duration, loop: false }),
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  loadSourceFiles: async () => (await import("./comparison-bars-source.js")).sourceFiles,
  previewHint: "Scrub to compare growth and losses. Set stagger to zero to start every bar together.",
});
