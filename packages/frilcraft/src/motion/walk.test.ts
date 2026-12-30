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
