import { StrictMode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BalanceScale } from "./BalanceScale.js";

function measure(props: Partial<Parameters<typeof BalanceScale>[0]> = {}) {
  const { container, unmount } = render(<StrictMode><BalanceScale left="Value" right="Cost" {...props} /></StrictMode>);
  const root = container.querySelector<HTMLElement>('[data-component="balance-scale"]')!;
  const result = { state: root.dataset.state, tilt: Number.parseFloat(root.style.getPropertyValue("--fc-balance-scale-tilt")) };
  unmount();
  return result;
}

describe("BalanceScale", () => {
  it("is level by default and tips toward the heavier side", () => {
    expect(measure()).toEqual({ state: "balanced", tilt: 0 });
    expect(measure({ leftWeight: 3, rightWeight: 1 })).toEqual({ state: "left", tilt: -7 });
    expect(measure({ leftWeight: 1, rightWeight: 3 })).toEqual({ state: "right", tilt: 7 });
  });

  it("depends on the ratio of the weights, not their size", () => {
    expect(measure({ leftWeight: 300, rightWeight: 100 }).tilt).toBe(measure({ leftWeight: 3, rightWeight: 1 }).tilt);
    expect(measure({ leftWeight: Number.MAX_VALUE, rightWeight: Number.MAX_VALUE / 3 }).tilt).toBe(-7);
  });

  it("reaches the maximum tilt only when one side is empty", () => {
    expect(measure({ leftWeight: 5, rightWeight: 0, maxTilt: 20 }).tilt).toBe(-20);
    expect(measure({ leftWeight: 0, rightWeight: 0 })).toEqual({ state: "balanced", tilt: 0 });
  });

  it("treats invalid weights as empty and limits the angle", () => {
    expect(measure({ leftWeight: Number.NaN, rightWeight: 1 }).state).toBe("right");
    expect(measure({ leftWeight: -4, rightWeight: Number.POSITIVE_INFINITY })).toEqual({ state: "balanced", tilt: 0 });
    expect(measure({ leftWeight: 0, maxTilt: 90 }).tilt).toBe(30);
    expect(measure({ leftWeight: 0, maxTilt: -5 }).tilt).toBe(0);
    expect(measure({ leftWeight: 0, maxTilt: Number.NaN }).tilt).toBe(14);
  });

  it("updates in place when a weight changes", () => {
    const { container, rerender } = render(<BalanceScale left="Value" right="Cost" />);
    const root = container.querySelector<HTMLElement>('[data-component="balance-scale"]')!;
    rerender(<BalanceScale left="Value" right="Cost" rightWeight={2} />);
    expect(container.querySelector('[data-component="balance-scale"]')).toBe(root);
    expect(root).toHaveAttribute("data-state", "right");
  });

  it("names the group, shows labels in order, and hides the drawing", () => {
    const { container } = render(
      <BalanceScale left={<button type="button">Gain</button>} right="Time" leftLabel="Future value" rightLabel="Extra cost" aria-label="Is it worth it?" />,
    );
    const group = screen.getByRole("group", { name: "Is it worth it?" });
    expect(group).toHaveTextContent(/Gain.*Future value.*Time.*Extra cost/);
    expect(screen.getByRole("button", { name: "Gain" })).toBeEnabled();
    expect(container.querySelectorAll("svg:not([aria-hidden='true'])")).toHaveLength(0);
  });

  it("keeps both turns on one timing and disables them for reduced motion", () => {
    const { container } = render(<BalanceScale left="A" right="B" className="max-w-[600px]" panClassName="px-4" style={{ color: "red" }} />);
    const root = container.querySelector<HTMLElement>('[data-component="balance-scale"]')!;
    for (const element of container.querySelectorAll("[data-beam], [data-pan]")) {
      expect(element).toHaveClass("duration-[700ms]", "ease-[cubic-bezier(.3,1.5,.5,1)]", "motion-reduce:transition-none");
    }
    expect(root).toHaveClass("max-w-[600px]");
    expect(root).not.toHaveClass("max-w-[420px]");
    expect(root.style.color).toBe("red");
    expect(container.querySelector("[data-pan]")).toHaveClass("px-4");
  });
});
