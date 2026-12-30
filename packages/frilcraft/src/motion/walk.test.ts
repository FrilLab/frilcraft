import {expect, test} from "vitest";
import {walkCycle} from "./timing.js";

test("walking alternates legs and counter-swings the arms", () => {
  for (const radians of [0, 0.5, 1, Math.PI]) {
    const pose = walkCycle(radians);
    expect(pose.left.knee).toBeGreaterThanOrEqual(0);
    expect(pose.left.hip).toBeCloseTo(walkCycle(radians+Math.PI).right.hip);
    expect(pose.right.shoulder).toBeCloseTo(-pose.left.shoulder);
    expect(pose.drop).toBeCloseTo(walkCycle(radians+2*Math.PI).drop);
  }
});
test("stopping removes stride without locking the elbows", () => {
  expect(walkCycle(2, -1)).toEqual(walkCycle(2, 0));
  expect(walkCycle(1, 2)).toEqual(walkCycle(1));
  expect(walkCycle(2, 0).left.elbow).toBeLessThan(0);
  expect(() => walkCycle(Infinity)).toThrow(RangeError);
});

import {groundedWalk, walkDrape} from "./timing.js";

test("a planted ankle holds position in world space through the support half", () => {
  for (const stride of [0.85, 1, 1.12]) {
    for (let i = 0; i <= 100; i++) {
      const pose = groundedWalk(Math.PI * i / 100, 1, {stride});
      const {hip, knee, ankle, roll} = pose.left;
      const h = hip + knee;
      const down = .42 * Math.cos(hip) + .014 * Math.sin(hip) + .412 * Math.cos(h) - .014 * Math.sin(h);
      const z = -.42 * Math.sin(hip) + .014 * Math.cos(hip) - .412 * Math.sin(h) - .014 * Math.cos(h);
      expect(down * Math.sin(roll) + pose.sway).toBeCloseTo(0, 6);
      expect(down * Math.cos(roll) + pose.drop).toBeCloseTo(.832, 6);
      expect(z + stride * i / 200).toBeCloseTo(stride / 4, 6);
      expect(h + ankle).toBeCloseTo(0, 7);
    }
  }
});

test("pivot steps, rest, wrapping and secondary motion stay seekable", () => {
  const idle = groundedWalk(0, 0);
  expect(idle.left.hip).toBeCloseTo(0, 6);
  expect(groundedWalk(-1).right.hip).toBeCloseTo(groundedWalk(2 * Math.PI - 1).right.hip);
  const pivot = groundedWalk(0, 0, {pivotLift:1, pivotPhase:Math.PI/2});
  expect(pivot.left.knee).toBeGreaterThan(pivot.right.knee);
  const stop = walkDrape(2,0,1,0.5);
  expect(stop.bagPitch).toBeGreaterThan(0);
  expect(walkDrape(2,0,1,0).leftHem).toBe(0);
  expect(walkDrape(2,0,1,0.5)).toEqual(stop);
  expect(() => groundedWalk(0,1,{lower:0})).toThrow(RangeError);
  expect(() => walkDrape(1,0,NaN,0)).toThrow(RangeError);
});
