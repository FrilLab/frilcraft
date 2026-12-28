# Animate

Fades, slides, scales, or rotates any React content. Control it by state, by time, or by progress. It needs only React 19: no CSS setup, images, or animation library.

## Preview

Run `npm ci` and `npm run dev` from the repository root, then open <http://localhost:5173/components/animate>. Press Play or drag the slider, and change the type, direction, duration, easing, and loop.

## Install outside this workspace

`frilcraft` is currently private and unpublished on npm. Install the source with FrilAdd after registering the FrilCraft Registry, or copy it from the Playground's **Source** tab into `src/components/animate/`:

```bash
npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --global --default
npx --yes friladd@latest add animate
```

```text
src/components/animate/
  Animate.tsx
  timing.ts
  usePlayback.ts
  index.ts
  LICENSE
```

To use Stagger as well, install only [`stagger`](stagger.md). It includes Animate.

```tsx
import { Animate } from "./components/animate";

export function Notice({ open }: { open: boolean }) {
  return (
    <Animate show={open} type="slide" direction="up">
      <p>Your changes are saved.</p>
    </Animate>
  );
}
```

## Package usage (workspace / pre-release)

```tsx
import { Animate } from "frilcraft/motion/animate";
```

There is no stylesheet to import.

## Properties

- `children`: Any React content.
- `type`: `"fade"` (default), `"slide"`, `"scale"`, or `"rotate"`.
- `show`: Animate in when true and out when false (default `true`).
- `appear`: Animate in on mount (default `true`).
- `duration`: Milliseconds from start to end (default `500`).
- `delay`: Milliseconds to wait before animating in (default `0`). Animating out starts at once.
- `easing`: A name or four `cubic-bezier()` numbers (default `"smooth"`).
- `direction`: The way a slide travels: `"up"` (default), `"down"`, `"left"`, or `"right"`.
- `distance`: Slide distance in pixels (default `24`).
- `scale`: Starting size of a scale (default `0.9`).
- `angle`: Degrees a rotate turns clockwise to reach rest (default `90`).
- `fade`: Fade while moving (default `true`).
- `time`: Show the state at this time in milliseconds, including `delay`. Ignores `show`.
- `progress`: Show the state at this fraction of the motion, from 0 to 1. Ignores `time` and `show`.
- `as`: Element to render (default `"div"`). Inline elements cannot move, so give a `span` a block display.
- Other HTML attributes, `className`, and `style` go to the element. Animate sets `opacity`, `transform`, and `transition` itself.

See the [Motion guide](../motion.md) for timelines, video frames, and easing.

## Accessibility and lifecycle

- Content that has faded out is `inert`, so it cannot receive focus or clicks. With `show`, this starts as soon as it begins to hide. With `time` or `progress`, it applies while the content is fully transparent, including during `delay`. It keeps its space in the layout. Move focus yourself if the hidden content had it.
- With reduced motion, state changes have no transition.
- State changes use CSS transitions and create no timers. A change during a transition continues from the current position.
- With `appear`, server HTML holds the hidden starting state until React loads. Set `appear={false}` for content that must be visible without JavaScript.
- Starts with `"use client"` for Next.js App Router compatibility. Call the timing functions from client components too.
