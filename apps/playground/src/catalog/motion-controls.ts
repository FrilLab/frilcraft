import type { MotionDirection, MotionType } from "frilcraft/motion/animate";
import type { PlaygroundControl } from "./types.js";

export type MotionPlaygroundProps = {
  type: MotionType;
  direction: MotionDirection;
  distance: number;
  scale: number;
  angle: number;
  fade: boolean;
  duration: number;
  easing: "linear" | "ease-in" | "ease-out" | "ease-in-out" | "smooth";
  loop: boolean;
};

export const motionDefaults: MotionPlaygroundProps = {
  type: "fade",
  direction: "up",
  distance: 24,
  scale: 0.9,
  angle: 90,
  fade: true,
  duration: 500,
  easing: "smooth",
  loop: false,
};

const options = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

/** Motion controls shared by Animate and Stagger. Each appears only while it has an effect. */
export const motionControls: readonly PlaygroundControl<MotionPlaygroundProps>[] = [
  { key: "type", label: "Type", kind: "select", options: options(["fade", "slide", "scale", "rotate"]) },
  { key: "direction", label: "Direction", description: "The way the content travels.", kind: "select", options: options(["up", "down", "left", "right"]), when: ({ type }) => type === "slide" },
  { key: "distance", label: "Distance", description: "Pixels from the start to the resting position.", kind: "number", min: 0, max: 200, step: 1, when: ({ type }) => type === "slide" },
  { key: "scale", label: "Starting scale", description: "1 is full size.", kind: "number", min: 0, max: 2, step: 0.05, when: ({ type }) => type === "scale" },
  { key: "angle", label: "Angle", description: "Degrees the content turns clockwise to reach its resting position.", kind: "number", min: -360, max: 360, step: 15, when: ({ type }) => type === "rotate" },
  { key: "fade", label: "Fade", description: "Fade while moving.", kind: "boolean", when: ({ type }) => type !== "fade" },
  { key: "duration", label: "Duration", description: "Milliseconds from start to end.", kind: "number", min: 0, max: 5000, step: 50 },
  { key: "easing", label: "Easing", description: "How the speed changes. You can also pass four cubic-bezier numbers.", kind: "select", options: options(["smooth", "ease-out", "ease-in-out", "ease-in", "linear"]) },
  { key: "loop", label: "Loop", description: "Repeat while playing. It belongs to the clock, so it appears in the timeline examples.", kind: "boolean", toUsageProps: () => ({}) },
];

/** Identify the motion settings, so a preview can replay when one changes. */
export const motionSettings = ({ type, direction, distance, scale, angle, fade, duration, easing, loop }: MotionPlaygroundProps, ...more: readonly unknown[]) =>
  JSON.stringify([type, direction, distance, scale, angle, fade, duration, easing, loop, ...more]);
