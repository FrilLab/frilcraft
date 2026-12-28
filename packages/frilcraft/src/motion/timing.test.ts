import { describe, expect, it } from "vitest";
import { clampProgress, ease, easingCurves, frameToTime, motionStyle, progressAt, staggerDuration, toCssEasing } from "./timing.js";
import type { EasingName, MotionType } from "./timing.js";

const names = Object.keys(easingCurves) as EasingName[];

describe("easing", () => {
  it.each(names)("%s starts at 0, ends at 1, and never goes back", (name) => {
    expect(ease(0, name)).toBe(0);
    expect(ease(1, name)).toBe(1);
    let previous = 0;
    for (let step = 1; step <= 100; step += 1) {
      const value = ease(step / 100, name);
      expect(value).toBeGreaterThanOrEqual(previous);
      previous = value;
    }
  });

  it("matches the CSS curves", () => {
    // Reference values from the cubic-bezier() definition: solve x(t) = 0.5, then take y(t).
    expect(ease(0.5, "linear")).toBe(0.5);
    expect(ease(0.5, "ease-in-out")).toBeCloseTo(0.5, 6);
    expect(ease(0.5, "ease-in")).toBeCloseTo(0.3153568, 5);
    expect(ease(0.5, "ease-out")).toBeCloseTo(0.6846432, 5);
    expect(ease(0.25, [0.25, 0.1, 0.25, 1])).toBeCloseTo(0.4085, 3);
    expect(toCssEasing("ease-in")).toBe("cubic-bezier(0.42, 0, 1, 1)");
  });

  it("lets a custom curve overshoot", () => {
    expect(ease(0.6, [0.3, 1.8, 0.5, 1])).toBeGreaterThan(1);
  });
});

describe("progress", () => {
  it("limits values and treats invalid ones as the start", () => {
    expect([-1, 0, 0.4, 1, 7, Number.POSITIVE_INFINITY, Number.NaN].map(clampProgress)).toEqual([0, 0, 0.4, 1, 1, 1, 0]);
  });

  it("follows delay and duration, and holds both ends", () => {
    const timing = { duration: 400, delay: 100 };
    expect([-50, 0, 100, 200, 300, 500, 9000].map((time) => progressAt(time, timing))).toEqual([0, 0, 0, 0.25, 0.5, 1, 1]);
    expect(progressAt(99, { duration: 0, delay: 100 })).toBe(0);
    expect(progressAt(100, { duration: 0, delay: 100 })).toBe(1);
  });

  it("repeats without repeating the delay", () => {
    const timing = { duration: 400, delay: 100, loop: true };
    expect([0, 100, 300, 499, 500, 700, 1100].map((time) => progressAt(time, timing))).toEqual([0, 0, 0.5, 0.9975, 0, 0.5, 0.5]);
  });

  it("converts video frames to time and measures a stagger", () => {
    expect(frameToTime(45, 30)).toBe(1500);
    expect(staggerDuration(4, { duration: 500, interval: 60 })).toBe(680);
    expect(staggerDuration(0, { duration: 500, interval: 60 })).toBe(500);
  });
});

describe("motionStyle", () => {
  it.each<[MotionType, string, string]>([
    ["fade", "none", "none"],
    ["slide", "translate(0px, 24px)", "translate(0px, 12px)"],
    ["scale", "scale(0.9)", "scale(0.95)"],
    ["rotate", "rotate(-90deg)", "rotate(-45deg)"],
  ])("gives %s a start, middle, and end", (type, start, middle) => {
    const at = (progress: number) => motionStyle(progress, { type, easing: "linear" });
    expect(at(0)).toEqual({ opacity: 0, transform: start });
    expect(at(0.5)).toEqual({ opacity: 0.5, transform: middle });
    expect(at(1)).toEqual({ opacity: 1, transform: "none" });
  });

  it("slides in all four directions", () => {
    const start = (direction: "up" | "down" | "left" | "right") => motionStyle(0, { type: "slide", direction, distance: 10 }).transform;
    expect(start("up")).toBe("translate(0px, 10px)");
    expect(start("down")).toBe("translate(0px, -10px)");
    expect(start("left")).toBe("translate(10px, 0px)");
    expect(start("right")).toBe("translate(-10px, 0px)");
  });

  it("can move without fading, and keeps opacity in range when a curve overshoots", () => {
    expect(motionStyle(0, { type: "rotate", fade: false })).toEqual({ transform: "rotate(-90deg)" });
    expect(motionStyle(0.6, { type: "scale", easing: [0.3, 1.8, 0.5, 1] }).opacity).toBe(1);
  });

  it("gives the same result in any order", () => {
    const frames = Array.from({ length: 31 }, (_, frame) => frame);
    const render = (frame: number) => motionStyle(progressAt(frameToTime(frame, 30), { duration: 1000 }), { type: "slide" });
    const forward = frames.map(render);
    const backward = [...frames].reverse().map(render).reverse();
    expect(backward).toEqual(forward);
  });
});
