import { FlipCard } from "frilcraft/interactive/flip-card";
import { registerComponent } from "../codegen.js";
import type { PreviewCallbacks } from "../types.js";

type FlipCardPlaygroundProps = {
  front: string;
  back: string;
  axis: string;
  defaultFlipped: boolean;
};

/** The side is controlled here so the card and the Properties panel stay in step. */
function FlipCardPreview({ front, back, axis, defaultFlipped, onPropChange }: FlipCardPlaygroundProps & PreviewCallbacks) {
  return (
    <FlipCard
      front={front}
      back={back}
      axis={axis === "x" ? "x" : "y"}
      flipped={defaultFlipped}
      onFlippedChange={(flipped) => onPropChange("defaultFlipped", flipped)}
    />
  );
}

export const componentDetail = registerComponent<FlipCardPlaygroundProps>({
  id: "flip-card",
  componentName: "FlipCard",
  Preview: FlipCardPreview,
  defaultProps: {
    front: "What does FrilCraft make?",
    back: "Reusable interactive components for React.",
    axis: "y",
    defaultFlipped: false,
  },
  controls: [
    { key: "front", label: "Front text", description: "The front accepts any React content; the Playground edits text.", kind: "textarea", required: true },
    { key: "back", label: "Back text", description: "The back accepts any React content; the Playground edits text.", kind: "textarea", required: true },
    {
      key: "axis",
      label: "Turn axis",
      description: "The axis the card rotates around.",
      kind: "select",
      options: [{ value: "y", label: "Y (sideways)" }, { value: "x", label: "X (top over bottom)" }],
    },
    { key: "defaultFlipped", label: "Show the back", description: "The visible side. Turning the card in the preview updates it.", kind: "boolean" },
  ],
  loadSourceFiles: async () => (await import("./flip-card-source.js")).sourceFiles,
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  previewHint: "Click the card, or use the round button from the keyboard, to turn it over.",
});
