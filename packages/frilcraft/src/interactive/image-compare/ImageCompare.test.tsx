import { StrictMode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ImageCompare } from "./ImageCompare.js";
import type { ImageCompareProps } from "./ImageCompare.js";

const images = { before: "/before.webp", after: "/after.webp", beforeAlt: "Original", afterAlt: "Edited" };

function renderCompare(props: Partial<ImageCompareProps> = {}) {
  const view = render(<ImageCompare {...images} {...props} />);
  const root = view.container.querySelector<HTMLElement>('[data-component="image-compare"]')!;
  vi.spyOn(root, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 50, 400, 200));
  return { ...view, root, slider: screen.getByRole("slider") };
}

describe("ImageCompare", () => {
  it("exposes both images, labels, and a named slider at the initial position", () => {
    const { root, slider } = renderCompare({ initialPosition: 30 });

    expect(screen.getByRole("img", { name: "Original" })).toHaveAttribute("src", "/before.webp");
    expect(screen.getByRole("img", { name: "Edited" })).toHaveAttribute("src", "/after.webp");
    expect(screen.getByText("Before")).toBeInTheDocument();
    expect(screen.getByText("After")).toBeInTheDocument();
    expect(slider).toHaveAccessibleName("Comparison position");
    expect(slider).toHaveAttribute("aria-valuenow", "30");
    expect(slider).toHaveAttribute("aria-valuetext", "30% Before");
    expect(root.style.getPropertyValue("--fc-image-compare-position")).toBe("30%");
  });

  it.each([[-20, "0"], [140, "100"], [Number.NaN, "50"]])("clamps an initial position of %s", (initialPosition, expected) => {
    const { slider } = renderCompare({ initialPosition });
    expect(slider).toHaveAttribute("aria-valuenow", expected);
  });

  it("moves with the keyboard and stops at both ends", async () => {
    const user = userEvent.setup();
    const onPositionChange = vi.fn();
    const { slider } = renderCompare({ onPositionChange });

    await user.tab();
    expect(slider).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(slider).toHaveAttribute("aria-valuenow", "51");
    await user.keyboard("{ArrowLeft}{Shift>}{ArrowLeft}{/Shift}");
    expect(slider).toHaveAttribute("aria-valuenow", "40");
    await user.keyboard("{PageUp}");
    expect(slider).toHaveAttribute("aria-valuenow", "50");
    await user.keyboard("{End}");
    expect(onPositionChange).toHaveBeenLastCalledWith(100);
    onPositionChange.mockClear();
    await user.keyboard("{ArrowRight}");
    expect(slider).toHaveAttribute("aria-valuenow", "100");
    expect(onPositionChange).not.toHaveBeenCalled();
    await user.keyboard("{Home}");
    expect(slider).toHaveAttribute("aria-valuenow", "0");
  });

  it("follows a mouse drag, clamps outside the container, and ignores other buttons", () => {
    const { root, slider } = renderCompare();

    fireEvent.pointerDown(root, { pointerId: 1, button: 2, clientX: 200 });
    expect(slider).toHaveAttribute("aria-valuenow", "50");

    fireEvent.pointerDown(root, { pointerId: 1, button: 0, pointerType: "mouse", clientX: 200 });
    expect(slider).toHaveAttribute("aria-valuenow", "25");
    expect(slider).toHaveFocus();
    fireEvent.pointerMove(root, { pointerId: 1, clientX: 400 });
    expect(slider).toHaveAttribute("aria-valuenow", "75");
    fireEvent.pointerMove(root, { pointerId: 1, clientX: 9000 });
    expect(slider).toHaveAttribute("aria-valuenow", "100");
    fireEvent.pointerUp(root, { pointerId: 1, clientX: 300 });
    fireEvent.pointerMove(root, { pointerId: 1, clientX: 100 });
    expect(slider).toHaveAttribute("aria-valuenow", "50");
  });

  it("drags and taps by touch but leaves a cancelled scroll gesture alone", () => {
    const { root, slider } = renderCompare();
    const touch = { pointerId: 7, button: 0, pointerType: "touch" };

    // Browsers deliver a few moves before they claim the gesture for scrolling.
    fireEvent.pointerDown(root, { ...touch, clientX: 140, clientY: 100 });
    fireEvent.pointerMove(root, { ...touch, clientX: 146, clientY: 120 });
    fireEvent.pointerCancel(root, touch);
    expect(slider).toHaveAttribute("aria-valuenow", "50");

    fireEvent.pointerDown(root, { ...touch, clientX: 300 });
    fireEvent.pointerMove(root, { ...touch, clientX: 180 });
    expect(slider).toHaveAttribute("aria-valuenow", "20");
    fireEvent.pointerUp(root, { ...touch, clientX: 180 });

    fireEvent.pointerDown(root, { ...touch, clientX: 380 });
    fireEvent.pointerUp(root, { ...touch, clientX: 380 });
    expect(slider).toHaveAttribute("aria-valuenow", "70");
  });

  it("uses the vertical axis for a vertical comparison", async () => {
    const user = userEvent.setup();
    const { root, slider } = renderCompare({ direction: "vertical" });

    expect(slider).toHaveAttribute("aria-orientation", "vertical");
    fireEvent.pointerDown(root, { pointerId: 1, button: 0, clientX: 100, clientY: 100 });
    expect(slider).toHaveAttribute("aria-valuenow", "25");
    fireEvent.pointerUp(root, { pointerId: 1, clientX: 100, clientY: 100 });
    await user.keyboard("{ArrowDown}");
    expect(slider).toHaveAttribute("aria-valuenow", "26");
  });

  it("replaces the comparison with the remaining image and recovers with a new source", () => {
    const view = render(<ImageCompare {...images} />);
    fireEvent.error(screen.getByRole("img", { name: "Original" }));

    expect(screen.getByRole("status")).toHaveTextContent("Before: image could not be loaded.");
    expect(screen.getByRole("img", { name: "Edited" })).toBeInTheDocument();
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();

    fireEvent.error(screen.getByRole("img", { name: "Edited" }));
    expect(screen.getByRole("status")).toHaveTextContent("Before / After: image could not be loaded.");

    view.rerender(<ImageCompare {...images} before="/before-2.webp" after="/after-2.webp" />);
    expect(screen.getByRole("slider")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("hides labels, merges classes, and can be removed during a drag under StrictMode", () => {
    const onPositionChange = vi.fn();
    const { container, unmount } = render(
      <StrictMode>
        <ImageCompare {...images} showLabels={false} className="w-72" onPositionChange={onPositionChange} />
      </StrictMode>,
    );
    const root = container.querySelector<HTMLElement>('[data-component="image-compare"]')!;
    vi.spyOn(root, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 100));

    expect(screen.queryByText("Before")).not.toBeInTheDocument();
    expect(root).toHaveClass("w-72");
    expect(root).not.toHaveClass("w-full");

    fireEvent.pointerDown(root, { pointerId: 3, button: 0, clientX: 10 });
    expect(onPositionChange).toHaveBeenCalledExactlyOnceWith(10);
    unmount();
    fireEvent.pointerMove(window, { pointerId: 3, clientX: 90 });
    fireEvent.pointerUp(window, { pointerId: 3, clientX: 90 });
    expect(onPositionChange).toHaveBeenCalledTimes(1);
  });
});
