import { StepFlow } from "frilcraft/interactive/step-flow";
import type { StepFlowItem } from "frilcraft/interactive/step-flow";
import { registerComponent } from "../codegen.js";
import type { PreviewCallbacks } from "../types.js";

type StepFlowPlaygroundProps = {
  orientation: string;
  defaultActiveStep: number;
  showSummary: boolean;
  accentColor: string;
};

const demoSteps: readonly StepFlowItem[] = [
  {
    id: "capture",
    tag: "Step 01",
    title: "Capture request",
    description: "Collect user input and validate required fields.",
    tone: "info",
  },
  {
    id: "verify",
    tag: "Step 02",
    title: "Verify integrity",
    description: "Confirm origin, permissions, and schema constraints.",
    tone: "warning",
  },
  {
    id: "confirm",
    tag: "Step 03",
    title: "Confirm result",
    description: "Complete the workflow and display the verified state.",
    tone: "success",
  },
];

function StepFlowPreview({
  orientation,
  defaultActiveStep,
  showSummary,
  accentColor,
  onPropChange,
}: StepFlowPlaygroundProps & PreviewCallbacks) {
  return (
    <StepFlow
      steps={demoSteps}
      orientation={orientation === "horizontal" ? "horizontal" : "vertical"}
      activeStep={defaultActiveStep}
      onActiveStepChange={(next) => onPropChange("defaultActiveStep", next)}
      showSummary={showSummary}
      accentColor={accentColor}
    />
  );
}

export const componentDetail = registerComponent<StepFlowPlaygroundProps>({
  id: "step-flow",
  componentName: "StepFlow",
  Preview: StepFlowPreview,
  defaultProps: {
    orientation: "vertical",
    defaultActiveStep: 1,
    showSummary: true,
    accentColor: "#0284c7",
  },
  controls: [
    {
      key: "orientation",
      label: "Orientation",
      description: "Arrange steps vertically or side by side.",
      kind: "select",
      options: [
        { value: "vertical", label: "Vertical" },
        { value: "horizontal", label: "Horizontal" },
      ],
    },
    {
      key: "defaultActiveStep",
      label: "Active step",
      description: "Zero-based index of the highlighted step.",
      kind: "number",
      min: 0,
      max: 2,
      step: 1,
      required: true,
    },
    {
      key: "showSummary",
      label: "Show summary",
      description: "Display clickable breadcrumb pills above the step cards.",
      kind: "boolean",
    },
    {
      key: "accentColor",
      label: "Accent color",
      description: "Default highlight color for neutral steps and connectors.",
      kind: "color",
    },
  ],
  loadSourceFiles: async () => (await import("./step-flow-source.js")).sourceFiles,
  exampleProps: { steps: demoSteps },
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  previewHint: "Click any step or summary pill, or use Arrow keys, to advance the connected flow.",
});
