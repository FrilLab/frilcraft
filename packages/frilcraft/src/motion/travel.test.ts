import { expect, it } from "vitest";
import { stepTravel } from "./timing.js";

it("seeks independently of playback order", () => {
  expect([1, .4, -.5, .5, 2].map(t => stepTravel(t, 3, .5))).toEqual([2, 1, 0, 1, 2]);
  expect(stepTravel(.125, 3, .5)).toBeCloseTo(.5);
  expect(() => stepTravel(.1, 1)).toThrow();
  expect(() => stepTravel(.1, 3, 1)).toThrow();
});

import { tapAt } from "./timing.js";

it("seeks before and after pointer contact", () => {
  expect(tapAt(1).opacity).toBe(0);
  expect(tapAt(.55)).toMatchObject({ pressed: true, arrival: 1, ripple: 0 });
  expect(tapAt(.7).pressed).toBe(false);
  expect(tapAt(-1).opacity).toBe(0);
  expect(tapAt(.8).ripple).toBeGreaterThan(tapAt(.6).ripple);
});
