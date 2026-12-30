import { expect, test } from "vitest";
import { objectMotionNames, objectMotions, objectPose, objectStyle } from "./timing.js";

test.each(objectMotionNames)("%s works with a seekable or reversed timeline", name => {
  const start = objectPose(name, -1);
  const mid = objectPose(name, 0.4);
  const end = objectPose(name, 1);
  expect(start).toEqual(objectPose(name, 0));
  expect(mid).not.toEqual(end);
  expect(objectPose(name, 2)).toEqual(end);
  expect(objectPose(name, 0.6, 0)).toEqual(end);
  expect(objectMotions[name].render({ progress: 0.4, props: {} })).toEqual(mid);
  expect(objectStyle(name, 0.4).opacity).toBe(mid.opacity);
  for (let i = 0; i <= 100; i++) {
    const pose = objectPose(name, i / 100);
    expect(Object.values(pose).every(Number.isFinite)).toBe(true);
    expect(pose.opacity >= 0 && pose.opacity <= 1 && pose.scaleX >= 0 && pose.scaleY >= 0).toBe(true);
  }
});

test("stamp reaches the surface at contact and invalid choices are rejected", () => {
  expect(objectPose("stamp", objectMotions.stamp.cues.contact!).y).toBeCloseTo(0);
  expect(() => objectPose("stamp", 0, Infinity)).toThrow(RangeError);
  expect(() => objectPose("unknown" as "stamp", 0)).toThrow(RangeError);
});
