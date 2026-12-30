import { expect, it } from "vitest";
import { stepTravel } from "./timing.js";

it("seeks independently of playback order", () => {
  expect([1, .4, -.5, .5, 2].map(t => stepTravel(t, 3, .5))).toEqual([2, 1, 0, 1, 2]);
  expect(stepTravel(.125, 3, .5)).toBeCloseTo(.5);
  expect(() => stepTravel(.1, 1)).toThrow();
  expect(() => stepTravel(.1, 3, 1)).toThrow();
});
