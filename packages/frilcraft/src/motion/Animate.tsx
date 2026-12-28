"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { motionStyle, progressAt, toCssEasing } from "./timing.js";
import type { MotionOptions } from "./timing.js";
import { useReducedMotion } from "./usePlayback.js";

export interface AnimateProps extends MotionOptions, Omit<HTMLAttributes<HTMLElement>, keyof MotionOptions> {
  children?: ReactNode;
  /** Element to render. It must accept transforms, so avoid inline elements. */
  as?: ElementType;
  /** Animate in when true and out when false. */
  show?: boolean;
  /** Animate in on mount. Turn it off to start at rest. */
  appear?: boolean;
  /** Milliseconds from start to end. */
  duration?: number;
  /** Milliseconds to wait before animating in. Animating out starts at once. */
  delay?: number;
  /** Show the state at this time, in milliseconds, and ignore `show`. */
  time?: number;
  /** Show the state at this fraction of the motion, from 0 to 1, and ignore `time` and `show`. */
  progress?: number;
}

/** Fade, slide, scale, or rotate any content, by state or by an external clock. */
export function Animate({
  children,
  as: Element = "div",
  show = true,
  appear = true,
  duration = 500,
  delay = 0,
  time,
  progress,
  type = "fade",
  direction,
  distance,
  scale,
  angle,
  fade = true,
  easing,
  style,
  ...props
}: AnimateProps) {
  const ref = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(!appear);
  const reducedMotion = useReducedMotion();
  const visible = show && entered;
  const position = progress ?? (time === undefined ? undefined : progressAt(time, { duration, delay }));

  // Reading the layout commits the starting style, so the browser has a state to
  // transition from. Both renders finish before the first paint.
  useLayoutEffect(() => {
    ref.current?.getBoundingClientRect();
    setEntered(true);
  }, []);

  const motion = motionStyle(position ?? (visible ? 1 : 0), { type, direction, distance, scale, angle, fade, easing });
  const timing = `${Math.max(0, duration)}ms ${toCssEasing(easing)} ${visible ? delay : 0}ms`;
  const transition = position !== undefined || reducedMotion ? "none" : `opacity ${timing}, transform ${timing}`;

  return (
    <Element
      // Faded content must not stay clickable or focusable. By state it leaves reach as
      // soon as it starts to hide; on a timeline, whenever it is fully transparent.
      inert={position === undefined ? !show && motion.opacity !== undefined : motion.opacity === 0}
      {...props}
      ref={ref}
      data-component="animate"
      style={{ ...style, ...motion, transition }}
    >
      {children}
    </Element>
  );
}
