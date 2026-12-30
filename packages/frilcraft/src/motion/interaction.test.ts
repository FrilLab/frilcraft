import { expect, test } from "vitest";
import { interactionAt, interactionMotions, interactionNames } from "./timing.js";

test.each(interactionNames)("%s synchronizes cursor, receiver and response on seek", name => {
  const sample = (p: number) => interactionAt(name, p);
  const { render, cues } = interactionMotions[name];
  expect(sample(1).approach).toBe(0);
  expect(sample(-1)).toEqual(sample(0));
  expect(sample(2)).toEqual(sample(1));
  for (let i = 100; i >= 0; i--) {
    const state = sample(i / 100);
    expect(render({ progress: i / 100 })).toEqual(state);
    for (const n of Object.values(state)) if (typeof n === "number") {
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThanOrEqual(1);
    }
  }
  if (name === "hesitate") {
    expect(cues.contact).toBeUndefined();
    expect(sample(0.4).engaged).toBe(false);
    expect(sample(1).response).toBe(0);
  } else {
    expect(sample(cues.contact!).engaged).toBe(true);
    expect(sample(cues.release!).engaged).toBe(false);
    expect(sample(1).response).toBe(1);
  }
});

test("contact semantics differ and invalid input is rejected", () => {
  expect(interactionAt("handoff", 0.5).lift).toBeCloseTo(1);
  expect(interactionAt("hold", 0.5).response).toBe(0);
  expect(interactionAt("flick", 0.6).content).toBeLessThan(1);
  expect(interactionAt("slide", 0.7).content).toBe(1);
  expect(() => interactionAt("slide", NaN)).toThrow();
});
