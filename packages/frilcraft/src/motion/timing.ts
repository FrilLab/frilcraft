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

/**
 * A planted-foot gait for a +Y up, +Z forward biped. Segment lengths are
 * vertical projections in the bind pose, with the knee slightly forward.
 * Phase is distance divided by stride length times 2π. All angles are radians.
 */
export function groundedWalk(phase: number, weight = 1, {
  upper = 0.42, lower = 0.412, bend = 0.014, stride = 1,
  pivotLift = 0, pivotPhase = 0,
} = {}) {
  if (![phase, weight, upper, lower, bend, stride, pivotLift, pivotPhase].every(Number.isFinite) ||
    Math.min(upper, lower, stride) <= 0 || bend < 0 || stride > (upper + lower) * 1.45) {
    throw new RangeError("Invalid gait, leg dimensions or stride length");
  }
  const w = clampProgress(weight);
  const pivot = clampProgress(pivotLift);
  const height = upper + lower;
  const a = Math.hypot(upper, bend);
  const b = Math.hypot(lower, bend);
  const restA = Math.atan2(bend, upper);
  const restB = Math.atan2(bend, lower);
  const sway = height * (-0.027 * Math.sin(phase) * w + 0.026 * Math.sin(pivotPhase) * pivot);
  const drop = height * (0.009 * w + 0.006 * pivot) +
    (stride * w) ** 2 / height * (0.026 + 0.008 * Math.cos(phase * 2));
  const foot = (offset: number) => {
    const p = phase + offset;
    const u = p / (2 * Math.PI);
    const step = u - Math.floor(u);
    const s = Math.max(0, 2 * step - 1);
    // Linear stance cancels forward travel. Hermite swing meets the same velocity.
    const forward = stride * w * (0.25 - step + s * s * (3 - 2 * s));
    const swing = Math.sin(Math.PI * s) ** 2;
    const turn = Math.max(0, Math.sin(pivotPhase + offset)) ** 2 * pivot;
    const pitch = 0.23 * Math.sin(2 * Math.PI * s) * swing * w;
    const up = height * (0.086 * swing * w + 0.049 * turn);
    const vertical = height - drop - up;
    const down = Math.hypot(vertical, sway);
    const c = (down ** 2 + forward ** 2 - a * a - b * b) / (2 * a * b);
    const flex = Math.acos(Math.max(-1, Math.min(1, c)));
    const hip = restA - Math.atan2(forward, down) - Math.atan2(b * Math.sin(flex), a + b * Math.cos(flex));
    const knee = flex - restA - restB;
    return {
      hip, knee, ankle: pitch - hip - knee, roll: -Math.atan2(sway, vertical),
      shoulder: (0.225 * Math.cos(p - 0.19) + 0.025) * w,
      elbow: -0.14 - 0.115 * (0.5 - 0.5 * Math.cos(p - 0.52)) * w,
    };
  };
  return {left: foot(0), right: foot(Math.PI), sway, drop, twist: -0.075 * Math.cos(phase - 0.24) * w};
}

/** Sample accessory follow-through from current and lagged gait samples. */
export function walkDrape(phase: number, weight: number, lagPhase: number, lagWeight: number, turn = 0) {
  if (![phase, weight, lagPhase, lagWeight, turn].every(Number.isFinite)) {
    throw new RangeError("Drape inputs must be finite");
  }
  const w = clampProgress(weight);
  const lag = clampProgress(lagWeight);
  const yaw = Math.min(1, Math.max(-1, turn));
  const sweep = 0.16 * Math.cos(lagPhase) * lag + 0.08 * Math.cos(phase) * w;
  const trail = 0.046 * lag + 0.027 * Math.sin(2 * lagPhase) * lag + 0.043 * (lag - w);
  return {
    leftHem: trail - sweep, rightHem: trail + sweep,
    hemYaw: -0.115 * yaw + 0.044 * Math.sin(lagPhase) * lag,
    bagRoll: 0.065 * Math.sin(lagPhase - 0.5) * lag + 0.083 * yaw,
    bagLift: (0.008 - 0.008 * Math.cos(2 * lagPhase)) * lag,
    bagPitch: 0.066 * lag + 0.038 * Math.cos(lagPhase * 2) * lag + 0.09 * (lag - w),
  };
}

/** Move a marker between stops and hold at each destination, including the final stop. */
export function stepTravel(progress: number, stops: number, dwell = 0.35): number {
  if (!Number.isInteger(stops) || stops < 2 || !Number.isFinite(dwell) || dwell < 0 || dwell >= 1) {
    throw new RangeError("Expected two or more stops and a dwell fraction in [0, 1)");
  }
  const phase = clampProgress(progress) * (stops - 1);
  const index = Math.floor(phase);
  return index + ease(Math.min(1, (phase - index) / (1 - dwell)), "ease-in-out");
}

/** Position and contact of a pointer that approaches, taps once and fades away. */
export function tapAt(progress: number) {
  const p = clampProgress(progress);
  const arrival = ease(Math.min(1, p / 0.55), "smooth");
  const contact = clampProgress((p - 0.55) / 0.45);
  return {
    arrival,
    pressed: p >= 0.55 && p < 0.7,
    ripple: ease(contact, "ease-out"),
    opacity: Math.min(1, p * 8, (1 - p) * 5),
  };
}

/** Local displacement in object widths/heights. Rotation is clockwise in degrees. */
export interface ObjectPose {
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
}

const rest: ObjectPose = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, opacity: 1 };
type PoseCurve = (p: number) => Partial<ObjectPose>;
const arc = (p: number) => Math.sin(Math.PI * p);
const poses = {
  // A single press, a short rebound, then contact with the surface.
  stamp: p => {
    const q = p < 0.55 ? 1 - (p / 0.55) ** 2 : 0;
    const rebound = p < 0.55 ? 0 : arc((p - 0.55) / 0.45);
    return { y: -0.36 * q - 0.04 * rebound, rotation: -12 * q,
      scaleX: 1 + 0.24 * q, scaleY: 1 + 0.24 * q - 0.09 * rebound, opacity: clampProgress(p * 5) };
  },
  hinge: p => ({ scaleY: ease(p, "ease-out"), rotation: 8 * (1 - ease(p)) }),
  swing: p => ({ rotation: 23 * Math.cos(3.5 * Math.PI * p) * (1 - p) ** 2 }),
  glide: p => ({ x: -0.6 * (1 - ease(p)), y: -0.16 * arc(p), opacity: clampProgress(p * 4) }),
  dock: p => ({ y: 0.44 * (1 - ease(p, "ease-in-out")), opacity: clampProgress(p * 3) }),
  unfold: p => ({ scaleX: ease(p, "ease-out"), opacity: clampProgress(p * 4) }),
  inspect: p => ({ x: -0.22 * arc(2 * p) * arc(p), y: -0.12 * arc(p), rotation: 9 * arc(p) }),
  signal: p => ({ scaleX: 1 + 0.14 * arc(2 * p) ** 2, scaleY: 1 + 0.14 * arc(2 * p) ** 2 }),
  unlock: p => ({ rotation: -48 * arc(p) ** 2, y: -0.15 * arc(p) ** 2 }),
  drift: p => ({ x: 0.16 * arc(2 * p), y: -0.12 * arc(p), rotation: -9 * arc(2 * p) }),
  recoil: p => ({ x: 0.12 * Math.sin(6 * Math.PI * p) * (1 - p) ** 2 }),
  compress: p => ({ scaleX: 1 + 0.13 * arc(p), scaleY: 1 - 0.39 * arc(p), y: 0.1 * arc(p) }),
} satisfies Record<string, PoseCurve>;

export type ObjectMotion = keyof typeof poses;
export const objectMotionNames = Object.freeze(Object.keys(poses) as ObjectMotion[]);

/** Zero intensity or reduced motion returns a visible, stationary object. */
export function objectPose(name: ObjectMotion, progress: number, intensity = 1): ObjectPose {
  if (!Object.hasOwn(poses, name)) throw new RangeError("Unknown object motion");
  if (!Number.isFinite(intensity) || intensity < 0 || intensity > 1) throw new RangeError("Expected intensity in [0, 1]");
  const p = clampProgress(progress);
  if (p === 1 || intensity === 0) return { ...rest };
  const target = { ...rest, ...poses[name](p) };
  const result = { ...rest };
  for (const key of Object.keys(rest) as (keyof ObjectPose)[]) {
    result[key] += (target[key] - rest[key]) * intensity;
  }
  return result;
}

export function objectStyle(name: ObjectMotion, progress: number, intensity = 1) {
  const { x, y, rotation, scaleX, scaleY, opacity } = objectPose(name, progress, intensity);
  const transform = `translate(${round(x * 100)}%, ${round(y * 100)}%) rotate(${round(rotation)}deg) scale(${round(scaleX)}, ${round(scaleY)})`;
  return { transform, opacity };
}

/** Named, stateless motion descriptors for consumers with external clocks. */
function descriptor(name: ObjectMotion) {
  const cues: Record<string, number> = {};
  if (name === "stamp") cues.contact = 0.55;
  if (name === "compress" || name === "unlock") cues.peak = 0.5;
  return {
    contractVersion: 1 as const,
    componentId: name,
    cues,
    render({ progress, props }: { progress: number; props: { intensity?: number } }) {
      return objectPose(name, progress, props.intensity);
    },
  };
}
export const objectMotions = Object.fromEntries(
  objectMotionNames.map(name => [name, descriptor(name)]),
) as Record<ObjectMotion, ReturnType<typeof descriptor>>;

/** Coordinate-free contact choreography. Map approach and travel onto separate local paths. */
export const interactionNames = ["press", "slide", "hold", "hesitate", "handoff", "flick"] as const;
export type Interaction = typeof interactionNames[number];

function interactionPhases(name: Interaction) {
  if (!interactionNames.includes(name)) throw new RangeError("Unknown interaction");
  const contact = 0.32;
  const release = name === "hold" ? 0.76 : name === "press" ? 0.46 : name === "flick" ? 0.49 : 0.68;
  return name === "hesitate" ? { hover: contact, retreat: release } : { contact, release };
}

export function interactionAt(name: Interaction, progress: number) {
  if (!Number.isFinite(progress)) throw new RangeError("Expected finite progress");
  const p = clampProgress(progress);
  const cues = interactionPhases(name);
  const start = cues.contact ?? cues.hover;
  const end = cues.release ?? cues.retreat;
  const tween = (a: number, b: number) => ease(clampProgress((p - a) / (b - a)), "ease-in-out");
  const approach = tween(0, start) - tween(end, 1);
  const hover = name === "hesitate";
  const pressure = hover ? 0 : tween(start, start + 0.05) - tween(end - 0.05, end);
  const drag = name === "slide" || name === "handoff" || name === "flick";
  const travel = drag ? tween(start, end) : 0;
  const response = hover ? 0 : name === "hold" || name === "handoff" ? end : start;
  return {
    approach: hover ? approach * 0.83 : approach,
    pressure, travel,
    engaged: !hover && p >= start && p < end,
    lift: name === "handoff" ? arc(travel) : 0,
    // The content continues moving after the finger leaves the glass.
    content: name === "flick" ? 1 - (1 - clampProgress((p - start) / (1 - start))) ** 3 : travel,
    response: hover ? 0 : tween(response, response + 0.16),
    ripple: hover ? 0 : arc(tween(response, response + 0.22)),
  };
}

function interactionDescriptor(name: Interaction) {
  const cues: Record<string, number> = {};
  Object.assign(cues, interactionPhases(name));
  return {
    contractVersion: 1 as const, componentId: name, cues,
    render: ({ progress }: { progress: number }) => interactionAt(name, progress),
  };
}
export const interactionMotions = Object.fromEntries(
  interactionNames.map(name => [name, interactionDescriptor(name)]),
) as Record<Interaction, ReturnType<typeof interactionDescriptor>>;

/**
 * Trace a delivery across a chain of receivers. The destination keeps its
 * receipt after arrival. All coordinates and rendering belong to the caller.
 */
export function relayAt(progress: number, legs: number, dwell = 0.18) {
  if (!Number.isFinite(progress) || !Number.isSafeInteger(legs) || legs < 1 ||
      !Number.isFinite(dwell) || dwell < 0 || dwell >= 1) {
    throw new RangeError("Expected finite progress, positive leg count and dwell in [0, 1)");
  }
  const p = clampProgress(progress);
  const index = Math.min(legs - 1, Math.floor(p * legs));
  const phase = p * legs - index;
  const portion = clampProgress(phase / (1 - dwell));
  const arrived = portion === 1;
  return {
    index,
    travel: ease(portion, "ease-in-out"),
    received: index + Number(arrived),
    inTransit: !arrived && portion > 0,
    settle: arrived && dwell > 0 ? clampProgress((phase - 1 + dwell) / dwell) : 0,
  };
}
