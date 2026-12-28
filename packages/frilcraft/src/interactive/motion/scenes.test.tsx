import { fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { SceneTransition } from "./SceneTransition.js";
import { ProgressRing } from "./ProgressRing.js";
import { CueTrack } from "./CueTrack.js";
import { FocusZoom } from "./FocusZoom.js";

it.each(["push", "wipe", "fade"] as const)(
  "keeps both scenes mounted and transfers interactivity during %s",
  (effect) => {
    const frame = (progress: number) => (
      <SceneTransition
        effect={effect}
        axis="vertical"
        progress={progress}
        from={<input aria-label="Draft" />}
        to={<button>Publish</button>}
      />
    );
    const view = render(frame(0.49));
    const draft = screen.getByLabelText("Draft");
    const publish = screen.getByText("Publish");
    expect(publish.parentElement).toHaveAttribute("inert");
    expect(draft.parentElement).not.toHaveAttribute("inert");
    view.rerender(frame(0.5));
    expect(publish.parentElement).not.toHaveAttribute("inert");
    expect(draft.parentElement).toHaveAttribute("inert");
    view.rerender(frame(0.49));
    expect(screen.getByLabelText("Draft")).toBe(draft);
    expect(draft.parentElement).not.toHaveAttribute("inert");
  },
);

it("reports the actual progress while animating toward a clamped target", () => {
  const view = render(<ProgressRing label="Hours" value={15} max={20} goal={10} progress={0.5} easing="linear" />);
  const ring = screen.getByRole("progressbar", { name: "Hours" });
  expect(ring).toHaveAttribute("aria-valuenow", "15");
  expect(ring.querySelector("path")).toHaveAttribute("transform", "rotate(180 60 60)");
  expect(ring.querySelector("[stroke-dashoffset]")).toHaveAttribute("stroke-dashoffset", "0.625");
  view.rerender(
    <ProgressRing label="Hours" value={25} max={20} progress={1}>
      Done
    </ProgressRing>,
  );
  expect(ring).toHaveAttribute("aria-valuenow", "20");
  expect(ring).toHaveTextContent("Done");
  view.rerender(<ProgressRing label="Hours" value={-1} max={0} progress={1} />);
  expect(ring).toHaveAttribute("aria-valuenow", "0");
  expect(ring.innerHTML).not.toMatch(/NaN|Infinity/);
});

it("clamps interactive focus and keeps the controlled origin until the parent applies changes", () => {
  const onFocusChange = vi.fn();
  const view = render(
    <FocusZoom zoom={4} progress={0.5} interactive focus={{ x: 0.9, y: 0.02 }} onFocusChange={onFocusChange}>
      Map
    </FocusZoom>,
  );
  const host = screen.getByRole("group");
  fireEvent.keyDown(host, { key: "ArrowRight", shiftKey: true });
  expect(onFocusChange).toHaveBeenCalledWith({ x: 1, y: 0.02 });
  expect(screen.getByText("Map")).toHaveStyle({ transformOrigin: "90% 2%", transform: "scale(2)" });
  view.rerender(
    <FocusZoom progress={1} interactive>
      Map
    </FocusZoom>,
  );
  fireEvent.keyDown(host, { key: "ArrowUp", shiftKey: true });
  expect(screen.getByText("Map")).toHaveStyle({ transformOrigin: "50% 25%" });
  fireEvent.keyDown(host, { key: "Home" });
  expect(screen.getByText("Map")).toHaveStyle({ transformOrigin: "50% 50%" });
});

it("renders a static zoom from a frame without exposing panning", () => {
  const frame = (
    <FocusZoom progress={0.42} focus={{ x: 1.2, y: -1 }}>
      Detail
    </FocusZoom>
  );
  render(frame);
  const server = document.createElement("div");
  server.innerHTML = renderToStaticMarkup(frame);

  expect(screen.getByText("Detail").style.transform).toBe(
    server.querySelector<HTMLElement>(".size-full")?.style.transform,
  );
  expect(screen.queryByRole("group")).toBeNull();
  expect(screen.getByText("Detail")).toHaveStyle({ transformOrigin: "100% 0%" });
});

const cues = [
  { text: "One", startMs: 0, endMs: 400 },
  { text: "Two", startMs: 500, endMs: 1000 },
  { text: "Invalid", startMs: -1, endMs: 0 },
];

it("respects cue gaps and half-open boundaries, including after a backward seek", () => {
  const onSeek = vi.fn();
  const frame = (progress: number) => <CueTrack progress={progress} onSeek={onSeek} cues={cues} />;
  const { rerender, container } = render(frame(0.5));
  expect(screen.getByText("Two")).toHaveAttribute("aria-current", "time");
  expect(screen.queryByText("Invalid")).toBeNull();
  rerender(frame(0.4));
  expect(container.querySelector("[aria-current]")).toBeNull();
  fireEvent.click(screen.getByText("Two"));
  expect(onSeek).toHaveBeenCalledWith(500);
  expect(container.querySelector("[aria-current]")).toBeNull();
  rerender(<CueTrack progress={0.2} cues={cues} />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByText("One").firstElementChild).toHaveStyle({ transform: "scaleX(0.5)" });
});

it("seeks an uncontrolled paused transcript without starting playback", () => {
  render(<CueTrack paused cues={cues} />);
  fireEvent.click(screen.getByRole("button", { name: "Two" }));
  expect(screen.getByText("Two")).toHaveAttribute("aria-current", "time");
});

it("lands on a cue even when a millisecond round trip would produce 1000.999...", () => {
  render(<CueTrack paused cues={[{ text: "Precise", startMs: 1001, endMs: 2000 }]} />);
  const phrase = screen.getByRole("button", { name: "Precise" });
  fireEvent.click(phrase);
  expect(phrase).toHaveAttribute("aria-current", "time");
});
