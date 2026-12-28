# Balance Scale

A React scale that compares two pieces of content and tips toward the heavier side. Change a weight and the beam swings to its new angle while both pans stay level. Styled with Tailwind CSS v4 utilities and `cn`, with a scoped CSS export for projects without Tailwind.

## Preview

Run `npm ci` and `npm run dev` from the repository root, then open <http://localhost:5173/components/balance-scale>. The Playground lets you edit the content, labels, weights, and maximum tilt.

## Install outside this workspace

`frilcraft` is currently private and unpublished on npm. Install the component source with FrilAdd or copy it from the Playground's **Source** tab into `src/components/balance-scale/`:

```text
src/components/balance-scale/
  BalanceScale.tsx
  index.ts
  LICENSE
```

Install with FrilAdd after registering the FrilCraft Registry:

```bash
npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --global --default
npx --yes friladd@latest add balance-scale
```

Install React 19, `cn`, and Tailwind CSS v4 with `@tailwindcss/vite`, and scan the copied folder in your CSS entry:

```css
@import "tailwindcss";
@source "./components/balance-scale";
```

```tsx
import { BalanceScale } from "./components/balance-scale";

export function WorthContinuing() {
  return (
    <BalanceScale
      left="⭐"
      leftLabel="Value ahead"
      leftWeight={3}
      right="⏳"
      rightLabel="Time still to spend"
      rightWeight={2}
      aria-label="Is it worth continuing?"
    />
  );
}
```

## Package usage (workspace / pre-release)

Inside this repository (or once `frilcraft` is published to npm):

```tsx
import { BalanceScale } from "frilcraft/interactive/balance-scale";
import "frilcraft/interactive/balance-scale.css";
```

The distributed stylesheet is scoped to `[data-component="balance-scale"]` and works in projects without Tailwind CSS.

## Properties

- `left`, `right` (required): React content for each pan.
- `leftWeight`, `rightWeight`: Relative weights (default `1`). Only their ratio matters; negative and non-finite values count as `0`.
- `leftLabel`, `rightLabel`: Optional captions under the pans.
- `maxTilt`: Beam angle in degrees when one side holds all the weight (default `14`, limited to `0`–`30`).
- `aria-label`: Accessible name for the comparison.
- `className`, `panClassName`, `style`: Styling overrides merged via `cn`.

The angle is `maxTilt × (right − left) / (right + left)`. The root exposes `data-state="left"`, `"right"`, or `"balanced"` for styling and tests.

## Accessibility and lifecycle

- The root is a labelled `group`; pan content and captions stay in reading order and remain interactive. The drawing is hidden from assistive technology.
- The tilt is visual only. When the result matters, state it in text as well, for example in a caption.
- Respects `prefers-reduced-motion` with `motion-reduce:transition-none`.
- Holds no state, timers, or observers, so it renders on the server. Starts with `"use client"` like the other components.
