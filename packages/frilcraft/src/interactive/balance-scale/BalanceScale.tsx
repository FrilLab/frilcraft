"use client";

import { cn } from "cn";
import type { CSSProperties, ReactNode } from "react";

export interface BalanceScaleProps {
  /** Content resting on the left pan. */
  left: ReactNode;
  /** Content resting on the right pan. */
  right: ReactNode;
  /** Relative weight of the left pan. Negative and non-finite values count as 0. */
  leftWeight?: number;
  /** Relative weight of the right pan. Negative and non-finite values count as 0. */
  rightWeight?: number;
  /** Caption under the left pan. */
  leftLabel?: ReactNode;
  /** Caption under the right pan. */
  rightLabel?: ReactNode;
  /** Beam angle in degrees when all the weight is on one side, from 0 to 30. */
  maxTilt?: number;
  className?: string;
  /** Classes for both pans. */
  panClassName?: string;
  style?: CSSProperties;
  /** Accessible name for the whole comparison. */
  "aria-label"?: string;
}

// Static utilities let Tailwind discover every class in workspace, package, and
// copied-source builds. Pans turn against the beam with the same timing, so they
// stay level during the whole movement. The vertical padding is relative to the
// width, like the beam ends' travel, so a full tilt stays inside the root. The pan
// padding covers the inward travel, so pans never cross the stand. Text inherits the
// page color and the drawing uses a mid gray, so both stay visible on light and dark.
const motion = `transition-transform duration-[700ms] ease-[cubic-bezier(.3,1.5,.5,1)]
  motion-reduce:transition-none`;
const styles = {
  root: `relative mx-auto box-border w-full max-w-[420px] px-0 py-[14%]`,
  stand: `absolute top-[14%] bottom-0 left-1/2 w-[6px] -translate-x-1/2 rounded-full bg-[#737373]`,
  base: `absolute bottom-0 left-1/2 h-[6px] w-[28%] -translate-x-1/2 rounded-full bg-[#737373]`,
  beam: `relative grid grid-cols-2 items-start origin-top
    [transform:rotate(var(--fc-balance-scale-tilt))] ${motion}`,
  bar: `absolute top-[-3px] right-1/4 left-1/4 h-[6px] rounded-full bg-[#737373]`,
  pan: `relative flex min-w-0 origin-top flex-col items-center px-[9%]
    [transform:rotate(calc(var(--fc-balance-scale-tilt)*-1))] ${motion}`,
  load: `relative box-border flex min-h-[112px] w-full items-end justify-center px-3 pt-9 pb-1`,
  strings: `absolute inset-0 size-full overflow-visible text-[#737373]`,
  content: `relative min-w-0 max-w-full text-center [overflow-wrap:anywhere]`,
  tray: `h-[14px] w-full rounded-b-full bg-[#737373]`,
  label: `mt-2 max-w-full text-center text-sm font-medium [overflow-wrap:anywhere]`,
} as const;

const toWeight = (value: number) => (Number.isFinite(value) && value > 0 ? value : 0);

/** Compare two things on a scale that tips toward the heavier side. */
export function BalanceScale({
  left,
  right,
  leftWeight = 1,
  rightWeight = 1,
  leftLabel,
  rightLabel,
  maxTilt = 14,
  className,
  panClassName,
  style,
  "aria-label": ariaLabel,
}: BalanceScaleProps) {
  // Scale by the larger weight first so very large weights cannot overflow the sum.
  const weights = [toWeight(leftWeight), toWeight(rightWeight)] as const;
  const largest = Math.max(...weights);
  const [l, r] = largest === 0 ? [0, 0] : [weights[0] / largest, weights[1] / largest];
  const limit = Number.isFinite(maxTilt) ? Math.min(30, Math.max(0, maxTilt)) : 14;
  const tilt = l === r ? 0 : ((r - l) / (l + r)) * limit;

  const renderPan = (side: "left" | "right", content: ReactNode, label: ReactNode) => (
    <div className={cn(styles.pan, panClassName)} data-pan={side}>
      <div className={styles.load}>
        <svg className={styles.strings} viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d="M50 0 2 100M50 0 98 100" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className={styles.content}>{content}</div>
      </div>
      <div className={styles.tray} aria-hidden="true" />
      {label != null && <div className={styles.label}>{label}</div>}
    </div>
  );

  return (
    <div
      className={cn(styles.root, className)}
      role="group"
      aria-label={ariaLabel}
      data-component="balance-scale"
      data-state={l === r ? "balanced" : l > r ? "left" : "right"}
      style={{ ...style, "--fc-balance-scale-tilt": `${Number(tilt.toFixed(3))}deg` } as CSSProperties}
    >
      <div className={styles.stand} aria-hidden="true" />
      <div className={styles.base} aria-hidden="true" />
      <div className={styles.beam} data-beam="">
        <div className={styles.bar} aria-hidden="true" />
        {renderPan("left", left, leftLabel)}
        {renderPan("right", right, rightLabel)}
      </div>
    </div>
  );
}
