import { StrictMode, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StepFlow } from "./StepFlow.js";
import type { StepFlowItem } from "./StepFlow.js";

const sampleSteps: StepFlowItem[] = [
  { id: "receive", tag: "Step 01", title: "Receive alert", description: "Incoming event triggers the workflow.", tone: "info" },
  { id: "verify", tag: "Step 02", title: "Verify source", description: "Check origin and validate inputs.", tone: "warning" },
  { id: "resolve", tag: "Step 03", title: "Complete action", description: "Finish safely through the official channel.", tone: "success" },
];

describe("StepFlow", () => {
  it("renders steps, summary pills, and updates active state on click", async () => {
    const user = userEvent.setup();
    const onActiveStepChange = vi.fn();
    const { container } = render(<StepFlow steps={sampleSteps} onActiveStepChange={onActiveStepChange} />);
    const root = container.querySelector<HTMLElement>('[data-component="step-flow"]')!;

    expect(root).toHaveAttribute("data-active-step", "0");
    expect(container.querySelector('[data-step-id="receive"]')).toHaveAttribute("aria-current", "step");
    expect(container.querySelector('[data-step-id="verify"]')).toHaveAttribute("data-step-state", "upcoming");

    await user.click(container.querySelector('[data-step-id="verify"]')!);
    expect(root).toHaveAttribute("data-active-step", "1");
    expect(container.querySelector('[data-step-id="receive"]')).toHaveAttribute("data-step-state", "completed");
    expect(container.querySelector('[data-step-id="verify"]')).toHaveAttribute("aria-current", "step");
    expect(container.querySelectorAll('[data-connector-active="true"]')).toHaveLength(1);
    expect(onActiveStepChange).toHaveBeenCalledExactlyOnceWith(1);
  });

  it("supports keyboard navigation in vertical and horizontal orientations", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<StepFlow steps={sampleSteps} orientation="vertical" />);
    const first = container.querySelector<HTMLButtonElement>('[data-step-id="receive"]')!;
    first.focus();

    await user.keyboard("{ArrowDown}");
    expect(container.querySelector('[data-step-id="verify"]')).toHaveFocus();
    expect(container.querySelector('[data-component="step-flow"]')).toHaveAttribute("data-active-step", "1");

    await user.keyboard("{End}");
    expect(container.querySelector('[data-step-id="resolve"]')).toHaveFocus();
    expect(container.querySelector('[data-component="step-flow"]')).toHaveAttribute("data-active-step", "2");

    await user.keyboard("{Home}");
    expect(first).toHaveFocus();
    expect(container.querySelector('[data-component="step-flow"]')).toHaveAttribute("data-active-step", "0");

    rerender(<StepFlow steps={sampleSteps} orientation="horizontal" />);
    expect(container.querySelector('[data-component="step-flow"]')).toHaveAttribute("data-orientation", "horizontal");
    await user.keyboard("{ArrowRight}");
    expect(container.querySelector('[data-step-id="verify"]')).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(first).toHaveFocus();
  });

  it("supports controlled activeStep and clamps out-of-range indices", async () => {
    const user = userEvent.setup();
    const onActiveStepChange = vi.fn();
    function Controlled() {
      const [step, setStep] = useState(0);
      return (
        <StepFlow
          steps={sampleSteps}
          activeStep={step}
          onActiveStepChange={(next) => {
            onActiveStepChange(next);
            setStep(next);
          }}
        />
      );
    }

    const { container } = render(<StrictMode><Controlled /></StrictMode>);
    await user.click(screen.getByRole("button", { name: "Complete action" }));
    expect(onActiveStepChange).toHaveBeenCalledExactlyOnceWith(2);
    expect(container.querySelector('[data-component="step-flow"]')).toHaveAttribute("data-active-step", "2");

    const { container: clamped } = render(<StepFlow steps={sampleSteps} defaultActiveStep={99} />);
    expect(clamped.querySelector('[data-component="step-flow"]')).toHaveAttribute("data-active-step", "2");
  });

  it("handles empty steps gracefully and honors class, accent, summary, and reduced-motion styles", () => {
    const { container: empty } = render(<StepFlow steps={[]} />);
    expect(screen.getByText("No steps provided.")).toBeInTheDocument();
    expect(empty.querySelector('[data-component="step-flow"]')).toHaveAttribute("data-active-step", "0");

    const { container } = render(
      <StepFlow
        steps={sampleSteps}
        showSummary={false}
        accentColor="#10b981"
        className="max-w-none"
      />,
    );
    const root = container.querySelector<HTMLElement>('[data-component="step-flow"]')!;
    expect(root).toHaveClass("max-w-none");
    expect(root).toHaveStyle({ "--fc-step-flow-accent": "#10b981" });
    expect(container.querySelector('[aria-label="Flow summary"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-step-id="receive"]')).toHaveClass("motion-reduce:transition-none");
  });
});
