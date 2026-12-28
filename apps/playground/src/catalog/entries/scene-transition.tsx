import { SceneTransition } from "frilcraft/interactive/scene-transition";
import { registerComponent } from "../codegen.js";
import { MotionPreview, timingControls, type Timing } from "./motion-preview.js";

const presets = {
  push: { effect: "push", axis: "horizontal" },
  up: { effect: "push", axis: "vertical" },
  wipe: { effect: "wipe", axis: "horizontal" },
  fade: { effect: "fade", axis: "horizontal" },
} as const;
type Props = Timing & { preset: keyof typeof presets; from: string; to: string };

function Panel({ title, ready = false }: { title: string; ready?: boolean }) {
  return (
    <div
      className={
        ready
          ? "grid h-full content-between gap-10 bg-neutral-900 p-6 text-white"
          : "grid h-full content-between gap-10 bg-neutral-200 p-6 text-neutral-900"
      }
    >
      <div className="flex justify-between text-xs font-semibold uppercase tracking-widest">
        <span>Release 2.4</span>
        <span>{ready ? "02" : "01"} / 02</span>
      </div>
      <div>
        <svg
          aria-hidden="true"
          viewBox="0 0 40 40"
          className="mb-4 size-10"
          fill="none"
          stroke={ready ? "#73d8bc" : "#946000"}
          strokeWidth="3"
        >
          <circle cx="20" cy="20" r="17" />
          <path d={ready ? "m12 20 6 6 11-12" : "M20 9v12l8 4"} />
        </svg>
        <h3 className="text-2xl font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-4xl">{title}</h3>
        <p className="mt-2 text-sm">{ready ? "12 regions online" : "Running final checks"}</p>
      </div>
    </div>
  );
}

export const componentDetail = registerComponent<Props>({
  id: "scene-transition",
  componentName: "SceneTransition",
  defaultProps: { preset: "push", from: "Staging", to: "Live worldwide", duration: 900, easing: "ease-in-out" },
  Preview: ({ duration, easing, preset, from, to }) => (
    <MotionPreview duration={duration}>
      {(progress) => (
        <SceneTransition
          className="rounded-lg"
          from={<Panel title={from} />}
          to={<Panel title={to} ready />}
          {...presets[preset]}
          {...{ progress, easing }}
        />
      )}
    </MotionPreview>
  ),
  controls: [
    {
      key: "preset",
      label: "Transition",
      kind: "select",
      options: [
        { value: "push", label: "Push left" },
        { value: "up", label: "Push up" },
        { value: "wipe", label: "Wipe" },
        { value: "fade", label: "Fade" },
      ],
      toUsageProps: (value) => presets[value as keyof typeof presets],
    },
    { key: "from", label: "First title", kind: "text", required: true },
    { key: "to", label: "Second title", kind: "text", required: true },
    ...timingControls,
  ],
  timeline: ({ duration }) => ({ duration, loop: false }),
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  loadSourceFiles: async () => (await import("./scene-transition-source.js")).sourceFiles,
  usageNote: "Replace the strings with your own React views.",
  previewHint: "Reverse midway to return to staging. Both views stay mounted, with one interactive at a time.",
});
