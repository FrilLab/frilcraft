import { ImageCompare } from "frilcraft/interactive/image-compare";
import { toPublicPath } from "../../lib/base-path.js";
import { registerComponent } from "../codegen.js";

type ImageCompareSample = {
  label: string;
  before: string;
  after: string;
  beforeAlt: string;
  afterAlt: string;
};

const samples: Record<string, ImageCompareSample> = {
  garden: {
    label: "Color grading",
    before: "garden-before.webp",
    after: "garden-after.webp",
    beforeAlt: "Garden path in flat, muted color",
    afterAlt: "The same garden path in warm evening color",
  },
  layout: {
    label: "Wireframe to design",
    before: "layout-before.svg",
    after: "layout-after.svg",
    beforeAlt: "Wireframe of a hiking website",
    afterAlt: "Finished design of the same hiking website",
  },
};

type ImageComparePlaygroundProps = {
  sample: string;
  initialPosition: number;
  direction: string;
  showLabels: boolean;
};

function sampleProps(value: unknown, directory: string) {
  const { label: _label, before, after, ...alternatives } = samples[String(value)] ?? samples.garden!;
  return { before: `${directory}${before}`, after: `${directory}${after}`, ...alternatives };
}

function ImageComparePreview({ sample, initialPosition, direction, showLabels }: ImageComparePlaygroundProps) {
  return (
    <ImageCompare
      // The position is initial state, so a new starting value needs a new instance.
      key={initialPosition}
      {...sampleProps(sample, toPublicPath("samples/image-compare/"))}
      initialPosition={initialPosition}
      direction={direction === "vertical" ? "vertical" : "horizontal"}
      showLabels={showLabels}
    />
  );
}

export const componentDetail = registerComponent<ImageComparePlaygroundProps>({
  id: "image-compare",
  componentName: "ImageCompare",
  Preview: ImageComparePreview,
  defaultProps: { sample: "garden", initialPosition: 50, direction: "horizontal", showLabels: true },
  controls: [
    {
      key: "sample",
      label: "Example images",
      kind: "select",
      options: Object.entries(samples).map(([value, { label }]) => ({ value, label })),
      toUsageProps: (value) => sampleProps(value, "/images/"),
    },
    { key: "initialPosition", label: "Initial position", description: "Starting share of the before image, from 0 to 100.", kind: "number", min: 0, max: 100, step: 1 },
    {
      key: "direction",
      label: "Direction",
      kind: "select",
      options: [{ value: "horizontal", label: "Horizontal" }, { value: "vertical", label: "Vertical" }],
    },
    { key: "showLabels", label: "Show labels", kind: "boolean" },
  ],
  loadSourceFiles: async () => (await import("./image-compare-source.js")).sourceFiles,
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  usageNote: "Replace the two /images/ paths with images served by your project.",
  previewHint: "Drag anywhere on the image, or focus the handle and use the arrow keys, Page Up, Page Down, Home, and End.",
});
