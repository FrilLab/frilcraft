"use client";

import { cn } from "cn";
import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, ReactNode } from "react";

export interface FlipCardProps {
  front: ReactNode;
  back: ReactNode;
  /** `y` turns the card sideways; `x` turns it top over bottom. */
  axis?: "x" | "y";
  /** Controls the visible side. Pair it with `onFlippedChange`. */
  flipped?: boolean;
  /** Starting side when `flipped` is not provided. */
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  /**
   * Hold the card at a point of its turn, from 0 (front) to 1 (back), for a timeline
   * or video. The caller owns the position, so clicks and the button are turned off.
   */
  progress?: number;
  /** Let a click on the card surface flip it. The button always works. */
  flipOnClick?: boolean;
  /** Button name while the front is visible. */
  showBackLabel?: string;
  /** Button name while the back is visible. */
  showFrontLabel?: string;
  className?: string;
  /** Classes for both faces. */
  faceClassName?: string;
  style?: CSSProperties;
}

const interactiveSelector = [
  "a[href]", "button", "input", "select", "textarea", "label", "summary", "iframe",
  "audio[controls]", "video[controls]", "[contenteditable]:not([contenteditable='false'])",
  "[role='button']", "[role='link']", "[role='slider']", "[tabindex]:not([tabindex='-1'])",
].join(",");

// Static utilities let Tailwind discover every class in workspace, package, and
// copied-source builds. Both faces share one grid cell, so the taller face sets
// the height and nothing needs to be measured.
const styles = {
  root: `relative mx-auto box-border w-full max-w-[360px] [perspective:1100px]`,
  inner: `grid min-h-[220px] w-full [transform-style:preserve-3d]
    transition-transform duration-[600ms] ease-[cubic-bezier(.3,.7,.2,1)]
    motion-reduce:transition-none`,
  face: `box-border flex min-w-0 flex-col items-center justify-center gap-2 rounded-[12px]
    border border-solid border-[#d4d4d4] bg-white px-6 pt-8 pb-16 text-center text-[#171717]
    [overflow-wrap:anywhere] [grid-area:1/1] [backface-visibility:hidden]`,
  toggle: `absolute right-3 bottom-3 z-[1] box-border grid size-10 cursor-pointer place-items-center
    rounded-full border border-solid border-[#d4d4d4] bg-white p-0 text-[#404040]
    transition-colors hover:border-[#171717] hover:text-[#171717]
    focus-visible:outline-[3px] focus-visible:outline-solid focus-visible:outline-offset-2
    focus-visible:outline-[#1186ce] motion-reduce:transition-none`,
} as const;

/** A two-sided card that turns by click, touch, or keyboard. */
export function FlipCard({
  front,
  back,
  axis = "y",
  flipped,
  defaultFlipped = false,
  onFlippedChange,
  progress,
  flipOnClick = true,
  showBackLabel = "Show back",
  showFrontLabel = "Show front",
  className,
  faceClassName,
  style,
}: FlipCardProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [uncontrolledFlipped, setUncontrolledFlipped] = useState(defaultFlipped);
  // NaN counts as 0. Past the halfway point the back faces the viewer.
  const turn = progress === undefined ? undefined : progress > 0 ? Math.min(1, progress) : 0;
  const isFlipped = turn === undefined ? flipped ?? uncontrolledFlipped : turn > 0.5;
  const clickable = flipOnClick && turn === undefined;

  const toggle = () => {
    if (flipped === undefined) setUncontrolledFlipped(!isFlipped);
    onFlippedChange?.(!isFlipped);
  };

  // A control inside the card may flip it. Its face then becomes inert, so move
  // focus to the toggle instead of letting the browser drop it.
  useLayoutEffect(() => {
    const hiddenFace = rootRef.current?.querySelector("[data-face][inert]");
    if (hiddenFace?.contains(document.activeElement)) toggleRef.current?.focus({ preventScroll: true });
  }, [isFlipped]);

  const handleSurfaceClick = (event: MouseEvent<HTMLDivElement>) => {
    const surface = event.currentTarget;
    const target = event.target;
    if (event.defaultPrevented || !(target instanceof Element) || !surface.contains(target)) return;
    const control = target.closest(interactiveSelector);
    if (control && surface.contains(control)) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed && surface.contains(selection.anchorNode)) return;
    toggle();
  };

  const turned = axis === "x" ? "[transform:rotateX(180deg)]" : "[transform:rotateY(180deg)]";

  return (
    <div
      ref={rootRef}
      className={cn(styles.root, className)}
      data-component="flip-card"
      data-axis={axis}
      data-state={isFlipped ? "back" : "front"}
      style={style}
    >
      {/* The button below is the keyboard path; a surface click is a pointer shortcut. */}
      <div
        className={cn(styles.inner, isFlipped && turned, clickable && "cursor-pointer")}
        style={turn === undefined ? undefined : {
          transform: `rotate${axis === "x" ? "X" : "Y"}(${Number((turn * 180).toFixed(4))}deg)`,
          transition: "none",
        }}
        onClick={clickable ? handleSurfaceClick : undefined}
      >
        <div className={cn(styles.face, faceClassName)} data-face="front" aria-hidden={isFlipped} inert={isFlipped}>
          {front}
        </div>
        <div className={cn(styles.face, turned, faceClassName)} data-face="back" aria-hidden={!isFlipped} inert={!isFlipped}>
          {back}
        </div>
      </div>
      {turn === undefined && (
        <button
          ref={toggleRef}
          className={styles.toggle}
          type="button"
          aria-label={isFlipped ? showFrontLabel : showBackLabel}
          onClick={toggle}
        >
          <svg
            width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          >
            <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.3L3 16M3 21v-5h5" />
          </svg>
        </button>
      )}
    </div>
  );
}
