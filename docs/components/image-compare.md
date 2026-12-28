# Image Compare

A React before/after image comparison slider that supports mouse drag, touch drag/tap without fighting page scroll, and full keyboard navigation. Styled with Tailwind CSS v4 utilities and `cn`, with a scoped CSS export for projects without Tailwind.

## Preview

Run `npm ci` and `npm run dev` from the repository root, then open <http://localhost:5173/components/image-compare>. The Playground lets you switch example pairs, change the initial split position, toggle horizontal or vertical orientation, and show or hide labels.

## Install outside this workspace

`frilcraft` is currently private and unpublished on npm. Install the component source with FrilAdd or copy it from the Playground's **Source** tab into `src/components/image-compare/`:

```text
src/components/image-compare/
  ImageCompare.tsx
  index.ts
  LICENSE
```

Install with FrilAdd after registering the FrilCraft Registry:

```bash
npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --global --default
npx --yes friladd@latest add image-compare
```

Install React 19, `cn`, and Tailwind CSS v4 with `@tailwindcss/vite`, and scan the copied folder in your CSS entry:

```css
@import "tailwindcss";
@source "./components/image-compare";
```

```tsx
import { ImageCompare } from "./components/image-compare";

export function Comparison() {
  return (
    <ImageCompare
      before="/images/garden-before.webp"
      after="/images/garden-after.webp"
      beforeAlt="Garden path before grading"
      afterAlt="Garden path after grading"
      initialPosition={50}
    />
  );
}
```

## Package usage (workspace / pre-release)

Inside this repository (or once `frilcraft` is published to npm):

```tsx
import { ImageCompare } from "frilcraft/interactive/image-compare";
import "frilcraft/interactive/image-compare.css";
```

The distributed stylesheet is scoped to `[data-component="image-compare"]` and works in projects without Tailwind CSS.

## Properties

- `before` (required): URL of the before image (left in horizontal mode, top in vertical mode).
- `after` (required): URL of the after image; establishes the natural aspect ratio.
- `beforeAlt`, `afterAlt`: Alternative text for the two images (default `""`).
- `initialPosition`: Starting share of the before image from `0` to `100` (default `50`, clamped to `[0, 100]`).
- `direction`: `"horizontal"` (default) or `"vertical"`.
- `showLabels`: Show or hide the corner labels (default `true`).
- `beforeLabel`, `afterLabel`: Label text (defaults `"Before"` and `"After"`).
- `label`: Accessible name for the slider handle (default `"Comparison position"`).
- `onPositionChange(position)`: Called when the position changes.
- `className`, `style`: Applied to the root wrapper; `className` merges cleanly through `cn`.

## Interaction, accessibility, and resilience

- Uses pointer capture on the root container so there are no leaked `window` listeners when unmounted mid-drag.
- Touch interactions wait for a small movement threshold along the comparison axis so vertical page scrolling (horizontal mode) or horizontal scrolling (vertical mode) is preserved.
- Keyboard controls on the focusable `role="slider"` handle: Arrow keys (`±1%`), Shift+Arrow (`±10%`), `PageUp`/`PageDown` (`±10%`), `Home` (`0%`), `End` (`100%`).
- If either image fails to load, the component shows the remaining image and a `role="status"` fallback message, and recovers automatically if new URLs are passed.
- Starts with `"use client"` for Next.js App Router compatibility.
