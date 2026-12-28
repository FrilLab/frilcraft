import { StrictMode } from "react";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePlayback } from "./usePlayback.js";
import type { PlaybackOptions } from "./usePlayback.js";

let frames: Map<number, FrameRequestCallback>;
let now: number;

/** Run one animation frame after some time. */
function advance(milliseconds: number) {
  now += milliseconds;
  const pending = [...frames.values()];
  frames.clear();
  act(() => { for (const callback of pending) callback(now); });
}

function setReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
}

const start = (options: PlaybackOptions) => {
  const view = renderHook((props: PlaybackOptions) => usePlayback(props), { initialProps: options, wrapper: StrictMode });
  return { ...view, state: () => view.result.current };
};

beforeEach(() => {
  frames = new Map();
  now = 1000;
  let id = 0;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { frames.set(++id, callback); return id; });
  vi.stubGlobal("cancelAnimationFrame", (handle: number) => { frames.delete(handle); });
});
afterEach(() => vi.unstubAllGlobals());

describe("usePlayback", () => {
  it("waits for play, runs to the end, and plays again from the start", () => {
    const { state } = start({ duration: 400 });
    expect(state()).toMatchObject({ time: 0, progress: 0, playing: false });
    expect(frames.size).toBe(0);

    act(() => state().play());
    advance(0);
    advance(100);
    expect(state()).toMatchObject({ time: 100, progress: 0.25, playing: true });
    advance(500);
    expect(state()).toMatchObject({ time: 400, progress: 1, playing: false });
    expect(frames.size).toBe(0);

    act(() => state().play());
    expect(state()).toMatchObject({ time: 0, playing: true });
  });

  it("pauses without losing its place, then continues and restarts", () => {
    const { state } = start({ duration: 400, autoPlay: true });
    advance(0);
    advance(150);
    act(() => state().pause());
    expect(frames.size).toBe(0);
    advance(5000);
    expect(state()).toMatchObject({ time: 150, playing: false });

    act(() => state().play());
    advance(0);
    advance(50);
    expect(state().time).toBe(200);
    act(() => state().restart());
    expect(state()).toMatchObject({ time: 0, playing: true });
  });

  it("seeks within the timeline, whether or not it is playing", () => {
    const { state } = start({ duration: 400 });
    act(() => state().seek(300));
    expect(state()).toMatchObject({ time: 300, playing: false });
    act(() => state().seek(9000));
    expect(state().time).toBe(400);
    act(() => state().seek(Number.NaN));
    expect(state().time).toBe(0);
  });

  it("loops and picks up settings changed during playback", () => {
    const { state, rerender } = start({ duration: 400, loop: true, autoPlay: true });
    advance(0);
    advance(500);
    expect(state()).toMatchObject({ time: 100, playing: true });
    rerender({ duration: 200, loop: false });
    advance(50);
    expect(state()).toMatchObject({ time: 150, progress: 0.75 });
    advance(100);
    expect(state()).toMatchObject({ time: 200, playing: false });
  });

  it("goes to the end when motion is reduced, but still seeks", () => {
    setReducedMotion(true);
    const { state } = start({ duration: 400, loop: true, autoPlay: true });
    expect(state()).toMatchObject({ time: 400, playing: false });
    expect(frames.size).toBe(0);
    act(() => state().seek(100));
    act(() => state().play());
    expect(state()).toMatchObject({ time: 400, playing: false });
  });

  it("cancels its frame when it unmounts", () => {
    const { unmount } = start({ duration: 400, loop: true, autoPlay: true });
    advance(0);
    expect(frames.size).toBe(1);
    unmount();
    expect(frames.size).toBe(0);
  });
});

it("replays in reverse and handles multiple alternate traversals in a single tick", () => {
  const { state, rerender } = start({ duration: 100, reverse: true, autoPlay: true });
  expect(state().time).toBe(100);
  advance(0);
  advance(120);
  expect(state()).toMatchObject({ time: 0, playing: false });
  act(() => state().play());
  expect(state().time).toBe(100);
  rerender({ duration: 100, reverse: true, loop: true, alternate: true });
  advance(0);
  advance(350);
  expect(state().time).toBe(50);
  advance(20);
  expect(state().time).toBe(70);
});
