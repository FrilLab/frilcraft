"use client";

import { cn } from "cn";
import { Fragment, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";

export type StepFlowTone = "neutral" | "info" | "warning" | "danger" | "success";
export type StepFlowOrientation = "vertical" | "horizontal";

export interface StepFlowItem {
  id: string;
  title: string;
  description?: string;
  tag?: string;
  tone?: StepFlowTone;
}

export interface StepFlowProps {
  /** Ordered stages displayed along the connected flow. */
  steps: readonly StepFlowItem[];
  /** Controlled active step index (0-based). Pair with `onActiveStepChange`. */
  activeStep?: number;
  /** Starting step index when `activeStep` is not provided. */
  defaultActiveStep?: number;
  onActiveStepChange?: (index: number) => void;
  /** Layout direction of the connected step chain. */
  orientation?: StepFlowOrientation;
  /** Render synchronized clickable summary pills above the cards. */
  showSummary?: boolean;
  /** Accent color used for active borders and connectors (defaults to `#0284c7`). */
  accentColor?: string;
  /** Accessible landmark label for the step flow region. */
  ariaLabel?: string;
  className?: string;
  /** Extra classes merged onto each step card button. */
  stepClassName?: string;
  style?: CSSProperties;
}

const clampStep = (index: number, length: number): number => {
  if (length <= 0) return 0;
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(length - 1, Math.trunc(index)));
};

const toneColorMap: Record<StepFlowTone, string> = {
  neutral: "var(--fc-step-flow-accent)",
  info: "#0284c7",
  warning: "#d97706",
  danger: "#e11d48",
  success: "#059669",
};

const styles = {
  root: `box-border flex w-full max-w-[540px] mx-auto flex-col gap-4
    text-[#171717] [--fc-step-flow-accent:#0284c7]`,
  summary: `flex flex-wrap items-center justify-center gap-2`,
  pill: `box-border inline-flex cursor-pointer items-center rounded-full border border-solid
    border-[#d4d4d4] bg-white px-3 py-1 text-[12px] font-semibold text-[#525252]
    transition-[color,border-color,background-color,transform] duration-200
    hover:border-[#737373] hover:text-[#171717]
    focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2
    focus-visible:outline-[#1186ce] motion-reduce:transition-none`,
  pillActive: `border-[color:var(--fc-step-tone)] bg-[#f8fafc] text-[#171717] shadow-xs`,
  arrow: `select-none text-[13px] font-bold text-[#a3a3a3] transition-colors duration-200 motion-reduce:transition-none`,
  listVertical: `flex flex-col items-stretch`,
  listHorizontal: `flex flex-row items-stretch`,
  card: `box-border flex w-full min-w-0 cursor-pointer flex-col items-start gap-1.5 rounded-[12px]
    border-2 border-solid border-[#e5e5e5] bg-white px-4 py-3.5 text-left text-[#171717]
    transition-[border-color,opacity,transform,box-shadow] duration-300 ease-[cubic-bezier(.22,1,.36,1)]
    hover:border-[#a3a3a3]
    focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2
    focus-visible:outline-[#1186ce] motion-reduce:transition-none`,
  cardActive: `border-[color:var(--fc-step-tone)] shadow-[0_10px_28px_-12px_rgba(0,0,0,0.22)]`,
  cardCompleted: `border-[color:var(--fc-step-tone)] opacity-90`,
  cardUpcoming: `opacity-55`,
  headerRow: `flex w-full items-center gap-2.5`,
  indexBadge: `box-border inline-grid size-7 shrink-0 place-items-center rounded-full border border-solid
    border-[#d4d4d4] bg-[#fafafa] text-[12px] font-bold text-[#525252]
    transition-colors duration-200 motion-reduce:transition-none`,
  indexBadgeActive: `border-[color:var(--fc-step-tone)] bg-[color:var(--fc-step-tone)] text-white`,
  tag: `text-[11px] font-bold tracking-[0.06em] uppercase text-[#525252]`,
  title: `m-0 text-[15px] font-bold leading-snug text-[#171717] [overflow-wrap:anywhere]`,
  description: `m-0 text-[13px] leading-relaxed text-[#525252] [overflow-wrap:anywhere]`,
  connectorVertical: `flex h-8 w-full items-center justify-center`,
  connectorHorizontal: `flex w-9 shrink-0 items-center justify-center`,
  connectorPath: `transition-[stroke-dashoffset,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none`,
  empty: `box-border rounded-[12px] border border-dashed border-[#d4d4d4] px-4 py-6 text-center text-[13px] text-[#737373]`,
} as const;

/** An accessible interactive multi-step flow with animated SVG connectors. */
export function StepFlow({
  steps,
  activeStep,
  defaultActiveStep = 0,
  onActiveStepChange,
  orientation = "vertical",
  showSummary = true,
  accentColor = "#0284c7",
  ariaLabel = "Step flow",
  className,
  stepClassName,
  style,
}: StepFlowProps) {
  const [uncontrolledStep, setUncontrolledStep] = useState(() => clampStep(defaultActiveStep, steps.length));
  const stepRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const currentStep = clampStep(activeStep ?? uncontrolledStep, steps.length);

  const selectStep = (nextIndex: number, moveFocus = false) => {
    if (steps.length === 0) return;
    const clamped = clampStep(nextIndex, steps.length);
    if (activeStep === undefined) setUncontrolledStep(clamped);
    if (clamped !== currentStep) onActiveStepChange?.(clamped);
    if (moveFocus) stepRefs.current[clamped]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const nextKey = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
    const prevKey = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";

    if (event.key === nextKey) {
      event.preventDefault();
      selectStep((index + 1) % steps.length, true);
    } else if (event.key === prevKey) {
      event.preventDefault();
      selectStep((index - 1 + steps.length) % steps.length, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectStep(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      selectStep(steps.length - 1, true);
    }
  };

  const rootStyle = {
    ...style,
    "--fc-step-flow-accent": accentColor,
  } as CSSProperties;

  if (steps.length === 0) {
    return (
      <div
        className={cn(styles.root, className)}
        data-component="step-flow"
        data-orientation={orientation}
        data-active-step="0"
        style={rootStyle}
      >
        <div className={styles.empty}>No steps provided.</div>
      </div>
    );
  }

  return (
    <div
      className={cn(styles.root, orientation === "horizontal" && "max-w-[760px]", className)}
      data-component="step-flow"
      data-orientation={orientation}
      data-active-step={String(currentStep)}
      style={rootStyle}
      role="region"
      aria-label={ariaLabel}
    >
      {showSummary ? (
        <div className={styles.summary} aria-label="Flow summary">
          {steps.map((step, idx) => {
            const isActive = idx === currentStep;
            const isReached = idx <= currentStep;
            const toneColor = toneColorMap[step.tone ?? "neutral"];
            return (
              <Fragment key={`pill-${step.id}`}>
                <button
                  type="button"
                  className={cn(styles.pill, isReached && styles.pillActive)}
                  style={{ "--fc-step-tone": toneColor } as CSSProperties}
                  aria-pressed={isActive}
                  onClick={() => selectStep(idx)}
                >
                  {step.title}
                </button>
                {idx < steps.length - 1 ? (
                  <span
                    className={styles.arrow}
                    aria-hidden="true"
                    style={idx < currentStep ? { color: toneColor } : undefined}
                  >
                    →
                  </span>
                ) : null}
              </Fragment>
            );
          })}
        </div>
      ) : null}

      <ol className={cn("m-0 list-none p-0", orientation === "horizontal" ? styles.listHorizontal : styles.listVertical)}>
        {steps.map((step, idx) => {
          const state = idx < currentStep ? "completed" : idx === currentStep ? "active" : "upcoming";
          const toneColor = toneColorMap[step.tone ?? "neutral"];
          const nextStep = steps[idx + 1];
          const connectorActive = idx < currentStep;
          const connectorColor = nextStep ? toneColorMap[nextStep.tone ?? "neutral"] : toneColor;

          return (
            <Fragment key={step.id}>
              <li className={cn("min-w-0", orientation === "horizontal" && "flex-1")}>
                <button
                  ref={(node) => {
                    stepRefs.current[idx] = node;
                  }}
                  type="button"
                  className={cn(
                    styles.card,
                    state === "active" && styles.cardActive,
                    state === "completed" && styles.cardCompleted,
                    state === "upcoming" && styles.cardUpcoming,
                    stepClassName,
                  )}
                  style={{ "--fc-step-tone": toneColor } as CSSProperties}
                  data-step-id={step.id}
                  data-step-state={state}
                  aria-current={state === "active" ? "step" : undefined}
                  onClick={() => selectStep(idx)}
                  onKeyDown={(event) => handleKeyDown(event, idx)}
                >
                  <div className={styles.headerRow}>
                    <span
                      className={cn(
                        styles.indexBadge,
                        (state === "active" || state === "completed") && styles.indexBadgeActive,
                      )}
                      aria-hidden="true"
                    >
                      {state === "completed" ? "✓" : String(idx + 1)}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                      {step.tag ? (
                        <span className={styles.tag} style={state !== "upcoming" ? { color: toneColor } : undefined}>
                          {step.tag}
                        </span>
                      ) : null}
                      <span className={styles.title}>{step.title}</span>
                    </div>
                  </div>
                  {step.description ? <p className={styles.description}>{step.description}</p> : null}
                </button>
              </li>

              {nextStep ? (
                <li
                  aria-hidden="true"
                  className={orientation === "horizontal" ? styles.connectorHorizontal : styles.connectorVertical}
                  data-connector-active={connectorActive ? "true" : "false"}
                >
                  {orientation === "horizontal" ? (
                    <svg width="36" height="24" viewBox="0 0 36 24" fill="none">
                      <line x1="2" y1="12" x2="30" y2="12" stroke="#d4d4d4" strokeWidth="2.5" strokeDasharray="4 4" />
                      <line
                        x1="2"
                        y1="12"
                        x2="30"
                        y2="12"
                        stroke={connectorColor}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        pathLength={1}
                        strokeDasharray="1"
                        strokeDashoffset={connectorActive ? 0 : 1}
                        className={styles.connectorPath}
                      />
                      <path
                        d="M25 7 L31 12 L25 17"
                        stroke={connectorActive ? connectorColor : "#a3a3a3"}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <svg width="24" height="32" viewBox="0 0 24 32" fill="none">
                      <line x1="12" y1="2" x2="12" y2="26" stroke="#d4d4d4" strokeWidth="2.5" strokeDasharray="4 4" />
                      <line
                        x1="12"
                        y1="2"
                        x2="12"
                        y2="26"
                        stroke={connectorColor}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        pathLength={1}
                        strokeDasharray="1"
                        strokeDashoffset={connectorActive ? 0 : 1}
                        className={styles.connectorPath}
                      />
                      <path
                        d="M7 21 L12 27 L17 21"
                        stroke={connectorActive ? connectorColor : "#a3a3a3"}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </li>
              ) : null}
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}
