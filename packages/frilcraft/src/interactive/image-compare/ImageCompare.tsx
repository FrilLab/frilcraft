"use client";

import { cn } from "cn";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";

export type ImageCompareDirection = "horizontal" | "vertical";

export interface ImageCompareProps {
  /** Image revealed on the left (horizontal) or at the top (vertical). */
  before: string;
  /** Image that sets the natural aspect ratio of the comparison. */
  after: string;
  beforeAlt?: string;
  afterAlt?: string;
  /** Starting share of the before image, from 0 to 100. */
  initialPosition?: number;
  direction?: ImageCompareDirection;
  showLabels?: boolean;
  beforeLabel?: string;
  afterLabel?: string;
  /** Accessible name of the slider. */
  label?: string;
  onPositionChange?: (position: number) => void;
  className?: string;
  style?: CSSProperties;
}

const STEP = 1;
const LARGE_STEP = 10;
/** Touch movement, in pixels, that separates a tap from a drag. */
const TOUCH_SLOP = 4;

// Static utilities let Tailwind discover every class in workspace, package, and
// copied-source builds. The position itself travels through a custom property.
const styles = {
  root: `relative box-border w-full overflow-hidden bg-[#e5e5e5] text-[#171717] select-none`,
  image: `block h-full w-full object-cover`,
  before: `absolute inset-0`,
  beforeHorizontal: `[clip-path:inset(0_calc(100%_-_var(--fc-image-compare-position))_0_0)]`,
  beforeVertical: `[clip-path:inset(0_0_calc(100%_-_var(--fc-image-compare-position))_0)]`,
  label: `pointer-events-none absolute rounded-[4px] bg-[rgb(0_0_0_/_62%)] px-2 py-1 text-white
    [font:500_12px/1.3_system-ui,sans-serif]`,
  slider: `group/slider absolute flex items-center justify-center outline-none`,
  sliderHorizontal: `inset-y-0 left-[var(--fc-image-compare-position)] w-11 cursor-ew-resize
    [transform:translateX(-50%)]`,
  sliderVertical: `inset-x-0 top-[var(--fc-image-compare-position)] h-11 cursor-ns-resize
    [transform:translateY(-50%)]`,
  line: `absolute bg-white [box-shadow:0_0_0_1px_rgb(0_0_0_/_18%)]`,
  lineHorizontal: `inset-y-0 w-[2px]`,
  lineVertical: `inset-x-0 h-[2px]`,
  grip: `relative grid size-10 place-items-center rounded-full bg-white text-[#171717]
    [box-shadow:0_1px_6px_rgb(0_0_0_/_35%)]
    group-focus-visible/slider:outline-[3px] group-focus-visible/slider:outline-solid
    group-focus-visible/slider:outline-offset-[3px] group-focus-visible/slider:outline-[#1186ce]`,
  message: `m-0 box-border flex min-h-20 items-center justify-center p-4 text-center
    [font:400_14px/1.5_system-ui,sans-serif]`,
} as const;

function clampPosition(value: number): number {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 50;
}

/** Return the next position for a key, or null when the key is not handled. */
function positionForKey(key: string, shiftKey: boolean, position: number, vertical: boolean): number | null {
  const step = shiftKey ? LARGE_STEP : STEP;
  switch (key) {
    case "ArrowRight": return position + step;
    case "ArrowLeft": return position - step;
    // The divider follows the arrow on screen when the images are stacked vertically.
    case "ArrowUp": return position + (vertical ? -step : step);
    case "ArrowDown": return position + (vertical ? step : -step);
    case "PageUp": return position + LARGE_STEP;
    case "PageDown": return position - LARGE_STEP;
    case "Home": return 0;
    case "End": return 100;
    default: return null;
  }
}

/** Two overlaid images with a draggable, keyboard-accessible divider. */
export function ImageCompare({
  before,
  after,
  beforeAlt = "",
  afterAlt = "",
  initialPosition = 50,
  direction = "horizontal",
  showLabels = true,
  beforeLabel = "Before",
  afterLabel = "After",
  label = "Comparison position",
  onPositionChange,
  className,
  style,
}: ImageCompareProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const activePointer = useRef<number | null>(null);
  // Where an undecided touch began. It may still become a page scroll.
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [position, setPosition] = useState(() => clampPosition(initialPosition));
  // Remember the failing URL rather than a flag, so a new source is tried again.
  const [failedBefore, setFailedBefore] = useState<string | null>(null);
  const [failedAfter, setFailedAfter] = useState<string | null>(null);
  const vertical = direction === "vertical";
  const beforeFailed = failedBefore === before;
  const afterFailed = failedAfter === after;

  // A server-rendered image can fail before React attaches onError.
  useEffect(() => {
    for (const image of rootRef.current?.querySelectorAll("img") ?? []) {
      if (!image.complete) continue;
      const side = image.dataset.side;
      image.decode?.().catch(() => {
        if (!image.isConnected || image.naturalWidth > 0) return;
        if (side === "before") setFailedBefore(before);
        else setFailedAfter(after);
      });
    }
  }, [before, after]);

  const moveTo = (next: number) => {
    const clamped = clampPosition(next);
    if (clamped === position) return;
    setPosition(clamped);
    onPositionChange?.(clamped);
  };

  const moveToPointer = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const size = vertical ? bounds.height : bounds.width;
    if (size <= 0) return;
    const offset = vertical ? event.clientY - bounds.top : event.clientX - bounds.left;
    moveTo((offset / size) * 100);
  };

  // Pointer capture keeps the drag on this element. There are no window
  // listeners, so removing the component mid-drag leaves nothing behind.
  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || activePointer.current !== null) return;
    activePointer.current = event.pointerId;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    sliderRef.current?.focus({ preventScroll: true });
    if (event.pointerType === "touch") touchStart.current = { x: event.clientX, y: event.clientY };
    else moveToPointer(event);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== event.pointerId) return;
    if (touchStart.current) {
      const x = Math.abs(event.clientX - touchStart.current.x);
      const y = Math.abs(event.clientY - touchStart.current.y);
      const [along, across] = vertical ? [y, x] : [x, y];
      if (along < TOUCH_SLOP || along <= across) return;
      touchStart.current = null;
    }
    moveToPointer(event);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== event.pointerId) return;
    moveToPointer(event);
    endDrag(event);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    touchStart.current = null;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = positionForKey(event.key, event.shiftKey, position, vertical);
    if (next === null) return;
    event.preventDefault();
    moveTo(next);
  };

  if (beforeFailed || afterFailed) {
    const failedLabels = [beforeFailed && beforeLabel, afterFailed && afterLabel].filter(Boolean).join(" / ");
    return (
      <div className={cn(styles.root, className)} data-component="image-compare" data-state="error" style={style}>
        {!beforeFailed && (
          <img className={styles.image} data-side="before" src={before} alt={beforeAlt} onError={() => setFailedBefore(before)} />
        )}
        {!afterFailed && (
          <img className={styles.image} data-side="after" src={after} alt={afterAlt} onError={() => setFailedAfter(after)} />
        )}
        <p className={styles.message} role="status">{failedLabels}: image could not be loaded.</p>
      </div>
    );
  }

  const roundedPosition = Math.round(position);

  return (
    <div
      ref={rootRef}
      className={cn(styles.root, vertical ? "[touch-action:pan-x]" : "[touch-action:pan-y]", className)}
      data-component="image-compare"
      data-direction={direction}
      data-state="ready"
      style={{ ...style, "--fc-image-compare-position": `${position}%` } as CSSProperties}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      // Keep focus on the slider and prevent native image dragging.
      onMouseDown={(event) => event.preventDefault()}
    >
      <img className={styles.image} data-side="after" src={after} alt={afterAlt} draggable={false} onError={() => setFailedAfter(after)} />
      {showLabels && (
        <span className={cn(styles.label, vertical ? "bottom-3 left-3" : "top-3 right-3")}>{afterLabel}</span>
      )}
      <div className={cn(styles.before, vertical ? styles.beforeVertical : styles.beforeHorizontal)}>
        <img className={styles.image} data-side="before" src={before} alt={beforeAlt} draggable={false} onError={() => setFailedBefore(before)} />
        {showLabels && <span className={cn(styles.label, "top-3 left-3")}>{beforeLabel}</span>}
      </div>
      <div
        ref={sliderRef}
        className={cn(styles.slider, vertical ? styles.sliderVertical : styles.sliderHorizontal)}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation={direction}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={roundedPosition}
        aria-valuetext={`${roundedPosition}% ${beforeLabel}`}
        onKeyDown={handleKeyDown}
      >
        <span className={cn(styles.line, vertical ? styles.lineVertical : styles.lineHorizontal)} aria-hidden="true" />
        <span className={styles.grip} aria-hidden="true">
          <svg
            className={vertical ? "[transform:rotate(90deg)]" : undefined}
            width="20" height="20" viewBox="0 0 20 20" fill="none"
            stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
          >
            <path d="m7 6-4 4 4 4M13 6l4 4-4 4" />
          </svg>
        </span>
      </div>
    </div>
  );
}
