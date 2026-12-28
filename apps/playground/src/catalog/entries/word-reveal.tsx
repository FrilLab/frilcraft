import { WordReveal } from "frilcraft/interactive/word-reveal";
import { registerComponent } from "../codegen.js";
import { MotionPreview, timingControls, type Timing } from "./motion-preview.js";

type Props = Timing & { text: string; unit: "word" | "grapheme"; stagger: number };

export const componentDetail = registerComponent<Props>({
  id: "word-reveal",
  componentName: "WordReveal",
  defaultProps: {
    text: "Make space for\ndeep work.",
    unit: "word",
    stagger: 0.62,
    duration: 1500,
    easing: "linear",
  },
  Preview: ({ duration, easing, text, unit, stagger }) => (
    <MotionPreview duration={duration}>
      {(progress) => (
        <div className="min-w-0">
          <p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest">
            <span className="size-2 rounded-full bg-[#c69229]" />
            Field notes · 04
          </p>
          <h3 className="text-[clamp(1.5rem,4vw,3.5rem)] leading-[1.08] font-bold tracking-[-.055em]">
            <WordReveal {...{ text, unit, stagger, progress, easing }} />
          </h3>
          <p className="mt-5 text-sm text-muted-foreground">A guide to distraction-free mornings</p>
        </div>
      )}
    </MotionPreview>
  ),
  controls: [
    { key: "text", label: "Headline", kind: "textarea", required: true },
    {
      key: "unit",
      label: "Split by",
      kind: "select",
      options: [
        { value: "word", label: "Word" },
        { value: "grapheme", label: "Grapheme" },
      ],
    },
    { key: "stagger", label: "Stagger", kind: "number", min: 0, max: 0.95, step: 0.05 },
    ...timingControls,
  ],
  timeline: ({ duration }) => ({ duration, loop: false }),
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  loadSourceFiles: async () => (await import("./word-reveal-source.js")).sourceFiles,
  previewHint: "Try a two-line title or emoji. Drag the playhead to inspect each entrance.",
});
