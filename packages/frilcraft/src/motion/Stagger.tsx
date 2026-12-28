"use client";

import { Children } from "react";
import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { Animate } from "./Animate.js";
import { clampProgress, staggerDuration } from "./timing.js";
import type { MotionOptions } from "./timing.js";

export interface StaggerProps extends MotionOptions, Omit<HTMLAttributes<HTMLElement>, keyof MotionOptions> {
  /** Each child becomes one item. Give list items stable keys. */
  children?: ReactNode;
  /** Element around the items, such as `ul`. */
  as?: ElementType;
  /** Element around each child, such as `li`. */
  itemAs?: ElementType;
  itemClassName?: string;
  /** Milliseconds between the start of one item and the next. */
  interval?: number;
  /** Animate in one by one when true, and out together when false. */
  show?: boolean;
  /** Animate in on mount. Turn it off to start at rest. */
  appear?: boolean;
  /** Milliseconds each item takes. */
  duration?: number;
  /** Milliseconds to wait before the first item. */
  delay?: number;
  /** Show the state at this time, in milliseconds, and ignore `show`. */
  time?: number;
  /** Show the state at this fraction of the whole sequence, from 0 to 1, and ignore `time` and `show`. */
  progress?: number;
}

/** Animate a group of items one after another. */
export function Stagger({
  children,
  as: Element = "div",
  itemAs,
  itemClassName,
  interval = 60,
  show,
  appear,
  duration = 500,
  delay = 0,
  time,
  progress,
  type,
  direction,
  distance,
  scale,
  angle,
  fade,
  easing,
  ...props
}: StaggerProps) {
  const items = Children.toArray(children);
  // Progress covers the whole sequence, so turn it into a time after the delay.
  const clock = progress === undefined
    ? time
    : delay + clampProgress(progress) * staggerDuration(items.length, { duration, interval });

  return (
    <Element {...props} data-component="stagger">
      {items.map((item, index) => (
        <Animate
          key={typeof item === "object" && "key" in item && item.key !== null ? item.key : index}
          as={itemAs}
          className={itemClassName}
          show={show}
          appear={appear}
          duration={duration}
          delay={delay + index * interval}
          time={clock}
          type={type}
          direction={direction}
          distance={distance}
          scale={scale}
          angle={angle}
          fade={fade}
          easing={easing}
        >
          {item}
        </Animate>
      ))}
    </Element>
  );
}
