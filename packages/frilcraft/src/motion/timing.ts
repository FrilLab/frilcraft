// Pure timing math. Nothing here reads a clock, the DOM, or a random value, so the
// same input always gives the same result in a browser, a test, or a video renderer.

/** Control points `[x1, y1, x2, y2]`, as in CSS `cubic-bezier()`. */
export type CubicBezier = readonly [x1: number, y1: number, x2: number, y2: number];

export const easingCurves = {
  linear: [0, 0, 1, 1],
  "ease-in": [0.42, 0, 1, 1],
  "ease-out": [0, 0, 0.58, 1],
  "ease-in-out": [0.42, 0, 0.58, 1],
  /** Starts fast and settles slowly. Suits menus, panels, and cards. */
  smooth: [0.22, 1, 0.36, 1],
} as const satisfies Record<string, CubicBezier>;

export type EasingName = keyof typeof easingCurves;
export type Easing = EasingName | CubicBezier;

export type MotionType = "fade" | "slide" | "scale" | "rotate";
export type MotionDirection = "up" | "down" | "left" | "right";

export interface MotionOptions {
  type?: MotionType;
  /** The way a slide travels. `up` starts below the resting position. */
  direction?: MotionDirection;
  /** Slide distance in pixels. */
  distance?: number;
  /** Starting size of a scale, where 1 is full size. */
  scale?: number;
  /** Degrees a rotate turns clockwise to reach its resting position. */
  angle?: number;
  /** Fade while moving. A `fade` always fades. */
  fade?: boolean;
  easing?: Easing;
}

export interface TimingOptions {
  /** Milliseconds from start to end. */
  duration: number;
  /** Milliseconds to wait before the first run. */
  delay?: number;
  /** Repeat after the delay. The end of one run is the start of the next. */
  loop?: boolean;
}

/** Limit progress to 0–1. Values that are not numbers count as 0. */
export function clampProgress(progress: number): number {
  return progress > 0 ? Math.min(1, progress) : 0;
}

const toCurve = (easing: Easing): CubicBezier => (typeof easing === "string" ? easingCurves[easing] : easing);

/** Apply an easing curve to linear progress. A custom curve may pass 0 or 1 on the way. */
export function ease(progress: number, easing: Easing = "smooth"): number {
  const x = clampProgress(progress);
  const [x1, y1, x2, y2] = toCurve(easing);
  if (x === 0 || x === 1 || (x1 === y1 && x2 === y2)) return x;
  const bezier = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  // The x curve only rises, so halving the range always closes in on the answer.
  let low = 0;
  let high = 1;
  for (let step = 0; step < 40; step += 1) {
    const middle = (low + high) / 2;
    const sample = bezier(middle, x1, x2);
    if (sample === x) return bezier(middle, y1, y2);
    if (sample < x) low = middle;
    else high = middle;
  }
  return bezier((low + high) / 2, y1, y2);
}

/** The same curve for a CSS transition or animation. */
export function toCssEasing(easing: Easing = "smooth"): string {
  return `cubic-bezier(${toCurve(easing).join(", ")})`;
}

/** Linear progress from 0 to 1 at a point in time, in milliseconds. */
export function progressAt(time: number, { duration, delay = 0, loop = false }: TimingOptions): number {
  const elapsed = time - delay;
  if (duration <= 0) return elapsed >= 0 ? 1 : 0;
  if (elapsed <= 0) return 0;
  return clampProgress((loop ? elapsed % duration : elapsed) / duration);
}

/** Milliseconds at the start of a video frame. */
export function frameToTime(frame: number, fps: number): number {
  return (frame / fps) * 1000;
}

const round = (value: number) => Number(value.toFixed(4));

/** Inline styles for one moment of a motion. Progress 0 is the start and 1 is at rest. */
export function motionStyle(progress: number, {
  type = "fade",
  direction = "up",
  distance = 24,
  scale = 0.9,
  angle = 90,
  fade = true,
  easing = "smooth",
}: MotionOptions = {}): { opacity?: number; transform: string } {
  const eased = ease(progress, easing);
  const remaining = 1 - eased;
  const opacity = type === "fade" || fade ? { opacity: round(clampProgress(eased)) } : {};
  if (remaining === 0 || type === "fade") return { ...opacity, transform: "none" };
  if (type === "scale") return { ...opacity, transform: `scale(${round(scale + (1 - scale) * eased)})` };
  if (type === "rotate") return { ...opacity, transform: `rotate(${round(-angle * remaining)}deg)` };
  const offset = round((direction === "up" || direction === "left" ? distance : -distance) * remaining);
  return {
    ...opacity,
    transform: direction === "up" || direction === "down" ? `translate(0px, ${offset}px)` : `translate(${offset}px, 0px)`,
  };
}

export interface StaggerTiming {
  /** Milliseconds each item takes. */
  duration: number;
  /** Milliseconds between the start of one item and the next. */
  interval: number;
}

/** Milliseconds from the first item's start to the last item's end. */
export function staggerDuration(count: number, { duration, interval }: StaggerTiming): number {
  return duration + interval * Math.max(0, count - 1);
}

/**
 * Rigid-joint walk cycle in radians. +Y up, +Z forward, phase zero
 * at left heel strike. Advance phase by 2π for each full stride.
 */
export function walkCycle(phase: number, weight = 1) {
  if (!Number.isFinite(phase) || !Number.isFinite(weight)) {
    throw new RangeError("Walk phase and weight must be finite");
  }
  const w = Math.min(1, Math.max(0, weight));
  const side = (p: number) => {
    const lift = Math.max(0, -Math.sin(p));
    const knee = w * (0.09 + 0.67 * lift * lift);
    const hip = -0.326 * Math.cos(p) * w - knee / 2;
    return {
      hip,
      knee,
      ankle: -(hip + knee) + 0.14 * lift * w,
      shoulder: 0.225 * Math.cos(p) * w,
      elbow: -0.15 - 0.1 * lift * w,
    };
  };
  return {
    drop: w * (0.023 + 0.021 * Math.cos(phase * 2)),
    twist: 0.097 * Math.cos(phase) * w,
    sway: 0.022 * Math.sin(phase) * w,
    left: side(phase),
    right: side(phase + Math.PI),
  };
}
