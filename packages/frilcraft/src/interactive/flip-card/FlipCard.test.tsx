import { StrictMode, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FlipCard } from "./FlipCard.js";

function faces(container: HTMLElement) {
  return {
    root: container.querySelector<HTMLElement>('[data-component="flip-card"]')!,
    front: container.querySelector<HTMLElement>('[data-face="front"]')!,
    back: container.querySelector<HTMLElement>('[data-face="back"]')!,
  };
}

describe("FlipCard", () => {
  it("flips from the surface and from the button", async () => {
    const user = userEvent.setup();
    const onFlippedChange = vi.fn();
    const { container } = render(<FlipCard front={<h3>Front</h3>} back={<p>Back</p>} onFlippedChange={onFlippedChange} />);
    const { root } = faces(container);

    expect(root).toHaveAttribute("data-state", "front");
    await user.click(screen.getByText("Front"));
    expect(root).toHaveAttribute("data-state", "back");
    await user.click(screen.getByRole("button", { name: "Show front" }));
    expect(root).toHaveAttribute("data-state", "front");
    expect(onFlippedChange.mock.calls).toEqual([[true], [false]]);
  });

  it("works from the keyboard with one tab stop", async () => {
    const user = userEvent.setup();
    const { container } = render(<FlipCard front="Front" back="Back" />);

    await user.tab();
    expect(screen.getByRole("button", { name: "Show back" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(faces(container).root).toHaveAttribute("data-state", "back");
    await user.keyboard(" ");
    expect(faces(container).root).toHaveAttribute("data-state", "front");
  });

  it("removes the hidden face from focus order and the accessibility tree", async () => {
    const user = userEvent.setup();
    const { container } = render(<FlipCard front={<a href="#front">Front link</a>} back={<a href="#back">Back link</a>} defaultFlipped />);
    const { front, back } = faces(container);

    expect(front).toHaveAttribute("inert");
    expect(back).not.toHaveAttribute("inert");
    expect(screen.getByRole("link", { name: "Back link" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Front link" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show front" }));
    expect(front).not.toHaveAttribute("inert");
    expect(back).toHaveAttribute("inert");
    expect(screen.queryByRole("link", { name: "Back link" })).not.toBeInTheDocument();
  });

  it("does not flip when a control inside the card is used", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const { container } = render(
      <FlipCard front={<><button type="button" onClick={onSave}><span>Save</span></button><label>Note<input /></label></>} back="Back" />,
    );
    const { root } = faces(container);

    await user.click(screen.getByText("Save"));
    await user.type(screen.getByLabelText("Note"), "a b{Enter}");
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText("Note")).toHaveValue("a b");
    expect(root).toHaveAttribute("data-state", "front");
  });

  it("follows controlled state and only reports requests", async () => {
    const user = userEvent.setup();
    const onFlippedChange = vi.fn();
    const { container, rerender } = render(<FlipCard front="Front" back="Back" flipped={false} onFlippedChange={onFlippedChange} />);

    await user.click(screen.getByRole("button", { name: "Show back" }));
    expect(onFlippedChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(faces(container).root).toHaveAttribute("data-state", "front");

    rerender(<FlipCard front="Front" back="Back" flipped onFlippedChange={onFlippedChange} />);
    expect(faces(container).root).toHaveAttribute("data-state", "back");
  });

  it("moves focus to the toggle when a control flips its own face away", async () => {
    const user = userEvent.setup();
    function Example() {
      const [flipped, setFlipped] = useState(false);
      return <FlipCard flipped={flipped} onFlippedChange={setFlipped} front={<button type="button" onClick={() => setFlipped(true)}>Details</button>} back="Back" />;
    }
    render(<StrictMode><Example /></StrictMode>);

    await user.click(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByRole("button", { name: "Show front" })).toHaveFocus();
  });

  it("supports both axes, class overrides, and a button-only mode", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<FlipCard front="Front" back="Back" axis="x" defaultFlipped className="max-w-none" />);
    const { root, back } = faces(container);

    expect(root).toHaveAttribute("data-axis", "x");
    expect(root).toHaveClass("max-w-none");
    expect(root).not.toHaveClass("max-w-[360px]");
    expect(back).toHaveClass("[transform:rotateX(180deg)]");

    rerender(<FlipCard front="Front" back="Back" axis="y" flipOnClick={false} />);
    expect(faces(container).back).toHaveClass("[transform:rotateY(180deg)]");
    await user.click(screen.getByText("Back"));
    expect(faces(container).root).toHaveAttribute("data-state", "back");
  });

  it("disables the turn for reduced motion", () => {
    const { container } = render(<FlipCard front="Front" back="Back" />);
    expect(faces(container).front.parentElement).toHaveClass("transition-transform", "motion-reduce:transition-none");
  });

  it("keeps a text selection instead of flipping", async () => {
    const user = userEvent.setup();
    const { container } = render(<FlipCard front="Selectable copy" back="Back" />);
    const { root, front } = faces(container);

    vi.spyOn(window, "getSelection").mockReturnValue({ isCollapsed: false, anchorNode: front } as unknown as Selection);
    await user.click(screen.getByText("Selectable copy"));
    expect(root).toHaveAttribute("data-state", "front");
    vi.restoreAllMocks();
  });

  it("holds an exact point of its turn when a timeline sets the progress", async () => {
    const user = userEvent.setup();
    const onFlippedChange = vi.fn();
    const at = (progress: number, axis: "x" | "y" = "y") => (
      <FlipCard front="Front" back="Back" axis={axis} progress={progress} flipped onFlippedChange={onFlippedChange} />
    );
    const { container, rerender } = render(at(0));
    const inner = faces(container).front.parentElement!;

    for (const [progress, transform, state] of [
      [0, "rotateY(0deg)", "front"], [0.25, "rotateY(45deg)", "front"], [0.75, "rotateY(135deg)", "back"], [3, "rotateY(180deg)", "back"], [Number.NaN, "rotateY(0deg)", "front"],
    ] as const) {
      rerender(at(progress));
      expect(inner).toHaveStyle({ transform, transition: "none" });
      expect(faces(container).root).toHaveAttribute("data-state", state);
      expect(faces(container).front.hasAttribute("inert")).toBe(state === "back");
    }
    rerender(at(0.5, "x"));
    expect(inner).toHaveStyle({ transform: "rotateX(90deg)" });

    await user.click(screen.getByText("Front"));
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(onFlippedChange).not.toHaveBeenCalled();
  });
});
