import { Stagger, staggerDuration } from "frilcraft/motion/stagger";
import { PlaybackStage } from "../../components/PlaybackControls.js";
import { registerComponent } from "../codegen.js";
import { motionControls, motionDefaults, motionSettings } from "../motion-controls.js";
import type { MotionPlaygroundProps } from "../motion-controls.js";
import type { PreviewCallbacks } from "../types.js";

type StaggerPlaygroundProps = MotionPlaygroundProps & { count: number; interval: number };

const tasks = ["Review the brief", "Sketch the layout", "Build the prototype", "Test with five people", "Fix what they found", "Ship it"];

function StaggerPreview({ count, interval, loop, onPropChange: _onPropChange, ...motion }: StaggerPlaygroundProps & PreviewCallbacks) {
  const duration = staggerDuration(count, { duration: motion.duration, interval });
  return (
    <PlaybackStage duration={duration} loop={loop} settings={motionSettings({ ...motion, loop }, count, interval)}>
      {(time) => (
        <Stagger {...motion} as="ul" itemAs="li" className="grid w-full max-w-sm gap-2" interval={interval} time={time}>
          {tasks.slice(0, count).map((task) => <p key={task} className="rounded-md border bg-background px-4 py-3 text-sm font-medium">{task}</p>)}
        </Stagger>
      )}
    </PlaybackStage>
  );
}

export const componentDetail = registerComponent<StaggerPlaygroundProps>({
  id: "stagger",
  module: "motion",
  componentName: "Stagger",
  Preview: StaggerPreview,
  defaultProps: { ...motionDefaults, type: "slide", count: 4, interval: 60 },
  controls: [
    { key: "count", label: "Items", description: "Each child becomes one item; the Playground uses sample tasks.", kind: "number", min: 1, max: tasks.length, step: 1, toUsageProps: () => ({}) },
    { key: "interval", label: "Interval", description: "Milliseconds between the start of one item and the next.", kind: "number", min: 0, max: 1000, step: 10 },
    ...motionControls.map((control) => (control.key === "type" ? { ...control, required: true } : control)),
  ],
  exampleProps: { as: "ul", itemAs: "li" },
  exampleChildren: ({ count }) => tasks.slice(0, count).map((task) => `<p>${task}</p>`),
  timeline: ({ count, duration, interval, loop }) => ({ duration: staggerDuration(count, { duration, interval }), loop }),
  loadSourceFiles: async () => (await import("./stagger-source.js")).sourceFiles,
  sourceSetup: { dependencies: [], tailwind: false },
  previewHint: "Press Play, or drag the slider through the whole sequence.",
});
