import { StrictMode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WordReveal } from "./WordReveal.js";
import { TrendLine } from "./TrendLine.js";
import { ComparisonBars } from "./ComparisonBars.js";
import { MetricCounter } from "./MetricCounter.js";
import { ease, progressAt } from "./playback.js";

afterEach(() => vi.unstubAllGlobals());

describe("motion timelines", () => {
  it("clamps frame and time inputs before applying easing", () => {
    expect(progressAt(-1, { duration: 60 })).toBe(0);
    expect(progressAt(30, { duration: 60 })).toBe(progressAt(500, { duration: 1000 }));
    expect(progressAt(1, { duration: 0 })).toBe(1);
    expect(ease(0.5, "ease-out")).toBeGreaterThan(0.5);
    expect(ease(NaN)).toBe(0);
    expect(ease(2)).toBe(1);
  });

  it("seeks in either direction without allocating a clock and matches SSR", () => {
    const raf = vi.fn();
    vi.stubGlobal("requestAnimationFrame", raf);
    const frame = (progress: number) => (
      <MetricCounter from={-2} to={2402} decimals={1} easing="linear" progress={progress} suffix=" km" />
    );
    const view = render(frame(0.5));
    expect(view.container.innerHTML).toBe(renderToStaticMarkup(frame(0.5)));
    expect(view.container.querySelector(".fc-metric-counter > span:last-child")).toHaveTextContent("1,200.0 km");
    view.rerender(frame(1));
    view.rerender(frame(0.5));
    expect(view.container.innerHTML).toBe(renderToStaticMarkup(frame(0.5)));
    expect(raf).not.toHaveBeenCalled();
  });

  it("reverses in place, alternates, pauses and cleans up under StrictMode", () => {
    const pending = new Map<number, FrameRequestCallback>();
    let id = 0;
    vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => {
      pending.set(++id, fn);
      return id;
    });
    vi.stubGlobal("cancelAnimationFrame", (key: number) => pending.delete(key));
    function tick(time: number) {
      expect(pending.size).toBe(1);
      const [key, fn] = [...pending][0];
      pending.delete(key);
      act(() => fn(time));
    }
    const frame = (reverse = false, paused = false) => (
      <StrictMode>
        <MetricCounter to={100} easing="linear" duration={1000} loop reverse={reverse} paused={paused} />
      </StrictMode>
    );
    const view = render(frame());
    const result = () => view.container.querySelector(".fc-metric-counter > span:last-child")?.textContent;
    tick(0);
    tick(400);
    expect(result()).toBe("40");
    view.rerender(frame(true));
    tick(450);
    tick(550);
    expect(result()).toBe("30");
    tick(1050);
    expect(result()).toBe("20");
    view.rerender(frame(true, true));
    expect(pending.size).toBe(0);
    view.rerender(frame());
    view.unmount();
    expect(pending.size).toBe(0);
  });

  it("holds offscreen playback and disconnects the observer", () => {
    let intersect: (visible: boolean) => void = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(fn: (entries: { isIntersecting: boolean }[]) => void) {
          intersect = (visible) => fn([{ isIntersecting: visible }]);
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    const request = vi.fn(() => 12);
    const cancel = vi.fn();
    vi.stubGlobal("requestAnimationFrame", request);
    vi.stubGlobal("cancelAnimationFrame", cancel);
    const view = render(<WordReveal text="Hello" />);
    expect(request).not.toHaveBeenCalled();
    act(() => intersect(true));
    expect(request).toHaveBeenCalledOnce();
    act(() => intersect(false));
    expect(cancel).toHaveBeenCalledWith(12);
    view.unmount();
    expect(disconnect).toHaveBeenCalledOnce();
    act(() => intersect(true));
    expect(request).toHaveBeenCalledOnce();
  });

  it("settles automatically for reduced motion but honors an explicit frame", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    const view = render(<MetricCounter to={100} />);
    expect(view.container.querySelector(".fc-metric-counter > span:last-child")).toHaveTextContent("100");
    view.rerender(<MetricCounter to={100} progress={0.5} easing="linear" />);
    expect(view.container.querySelector(".fc-metric-counter > span:last-child")).toHaveTextContent("50");
  });
});

it("keeps combined emoji intact and exposes the full headline once", () => {
  const text = "한 👩🏽‍🚀\nA";
  const { container } = render(<WordReveal text={text} unit="grapheme" progress={0.5} />);
  expect(container.querySelector(".sr-only")?.textContent).toBe(text);
  const units = container.querySelectorAll("[style]");
  expect(units).toHaveLength(3);
  expect(units[1].textContent).toBe("👩🏽‍🚀");
  expect(units[0]).toHaveStyle({ opacity: "1" });
  expect(units[2]).toHaveStyle({ opacity: "0" });
});

it("orders signed bars on one scale and handles empty or invalid data", () => {
  const items = [
    { label: "Loss", value: -2 },
    { label: "Gain", value: 6 },
    { label: "Invalid", value: NaN },
  ];
  const { container, rerender } = render(<ComparisonBars items={items} progress={1} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  const bars = container.querySelectorAll('[style*="scaleX"]');
  expect(bars[0]).toHaveStyle({ width: "25%", transformOrigin: "right" });
  expect(bars[1]).toHaveStyle({ left: "25%", width: "75%" });
  rerender(<ComparisonBars items={[{ label: "Flat", value: 0 }]} progress={1} />);
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
});

it("inspects points by pointer and keyboard and restores the timeline", () => {
  const points = [
    { label: "Mon", value: 8 },
    { label: "Tue", value: 8 },
    { label: "Wed", value: 9 },
  ];
  const { rerender } = render(<TrendLine points={points} label="Visits" progress={0.5} />);
  const slider = screen.getByRole("slider");
  expect(slider).toHaveAttribute("aria-valuetext", "Tue 8");
  fireEvent.keyDown(slider, { key: "End" });
  expect(slider).toHaveAttribute("aria-valuenow", "2");
  vi.spyOn(slider, "getBoundingClientRect").mockReturnValue({ left: 20, width: 100 } as DOMRect);
  fireEvent.pointerDown(slider, { clientX: 21 });
  expect(slider).toHaveAttribute("aria-valuenow", "0");
  fireEvent.keyDown(slider, { key: "Escape" });
  expect(slider).toHaveAttribute("aria-valuenow", "1");
  rerender(<TrendLine points={[]} label="Visits" progress={1} />);
  expect(screen.getByText("No data")).toBeInTheDocument();
});

it("accepts milliseconds and lets progress override the clock", () => {
  const view = render(<MetricCounter time={250} duration={1000} to={100} easing="linear" />);
  expect(view.container.querySelector(".fc-metric-counter > span:last-child")).toHaveTextContent("25");
  view.rerender(<MetricCounter time={250} progress={0.75} duration={1000} to={100} easing="linear" />);
  expect(view.container.querySelector(".fc-metric-counter > span:last-child")).toHaveTextContent("75");
});
