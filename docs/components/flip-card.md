# Flip Card

An accessible two-sided React card that turns around the horizontal (`x`) or vertical (`y`) axis on click, touch, or keyboard activation. Styled with Tailwind CSS v4 utilities and `cn`, with a scoped CSS export for projects without Tailwind.

## Preview

Run `npm ci` and `npm run dev` from the repository root, then open <http://localhost:5173/components/flip-card>. The Playground lets you edit front and back text, choose the flip axis, and toggle the visible side in sync with clicks on the card.

## Install outside this workspace

`frilcraft` is currently private and unpublished on npm. Install the component source with FrilAdd or copy it from the Playground's **Source** tab into `src/components/flip-card/`:

```text
src/components/flip-card/
  FlipCard.tsx
  index.ts
  LICENSE
```

Install with FrilAdd after registering the FrilCraft Registry:

```bash
npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --global --default
npx --yes friladd@latest add flip-card
```

Install React 19, `cn`, and Tailwind CSS v4 with `@tailwindcss/vite`, and scan the copied folder in your CSS entry:

```css
@import "tailwindcss";
@source "./components/flip-card";
```

```tsx
import { FlipCard } from "./components/flip-card";

export function Flashcard() {
  return (
    <FlipCard
      front="What does FrilCraft make?"
      back="Reusable interactive components for React."
    />
  );
}
```

## Package usage (workspace / pre-release)

Inside this repository (or once `frilcraft` is published to npm):

```tsx
import { FlipCard } from "frilcraft/interactive/flip-card";
import "frilcraft/interactive/flip-card.css";
```

The distributed stylesheet is scoped to `[data-component="flip-card"]` and works in projects without Tailwind CSS.

## Properties

- `front` (required): React content for the front face.
- `back` (required): React content for the back face.
- `axis`: `"y"` (sideways, default) or `"x"` (top over bottom).
- `flipped`: Controlled boolean state; pair with `onFlippedChange`.
- `defaultFlipped`: Initial side for uncontrolled usage (default `false`).
- `onFlippedChange(flipped)`: Called when the user requests a flip.
- `progress`: Hold the card at a point of its turn, from `0` (front) to `1` (back), for a timeline or video. It replaces `flipped`, removes the button and the transition, and ignores clicks. See the [Motion guide](../motion.md#video-frame).
- `flipOnClick`: Allow clicking non-interactive card surface area to flip (default `true`). The dedicated toggle button always works.
- `showBackLabel`, `showFrontLabel`: Accessible button labels (defaults `"Show back"` and `"Show front"`).
- `className`, `faceClassName`, `style`: Styling overrides merged via `cn`.

## Accessibility and lifecycle

- Both faces occupy the same CSS Grid cell, so the taller face sets the card height without layout measurement.
- The hidden face receives `aria-hidden` and `inert` so assistive technology and keyboard focus cannot reach hidden controls.
- If a button or link inside a face triggers a flip, focus moves cleanly to the toggle button instead of dropping to `document.body`.
- Surface clicks ignore nested interactive controls (`a`, `button`, `input`, etc.) and active text selections.
- Respects `prefers-reduced-motion` with `motion-reduce:transition-none`.
- Starts with `"use client"` for Next.js App Router compatibility.
