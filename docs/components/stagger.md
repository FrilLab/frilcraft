# Stagger

Animates a group of items one after another, such as a menu, a list, or a grid. It uses the same motion as [Animate](animate.md) and needs only React 19.

## Preview

Run `npm ci` and `npm run dev` from the repository root, then open <http://localhost:5173/components/stagger>. Press Play or drag the slider through the whole sequence. The Examples page uses Stagger in a product menu and a video scene.

## Install outside this workspace

`frilcraft` is currently private and unpublished on npm. Install the source with FrilAdd after registering the FrilCraft Registry, or copy it from the Playground's **Source** tab into `src/components/stagger/`:

```bash
npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --global --default
npx --yes friladd@latest add stagger
```

```text
src/components/stagger/
  Stagger.tsx
  Animate.tsx
  timing.ts
  usePlayback.ts
  index.ts
  LICENSE
```

`index.ts` exports `Stagger`, `Animate`, `usePlayback`, and the timing functions, so you do not need the `animate` item as well.

```tsx
import { Stagger } from "./components/stagger";

export function Tasks({ tasks }: { tasks: { id: string; title: string }[] }) {
  return (
    <Stagger as="ul" itemAs="li" type="slide" interval={40}>
      {tasks.map((task) => <p key={task.id}>{task.title}</p>)}
    </Stagger>
  );
}
```

## Package usage (workspace / pre-release)

```tsx
import { Stagger } from "frilcraft/motion/stagger";
```

There is no stylesheet to import.

## Properties

Stagger takes every motion property of [Animate](animate.md#properties), and these:

- `interval`: Milliseconds between the start of one item and the next (default `60`).
- `duration`: Milliseconds each item takes (default `500`).
- `delay`: Milliseconds to wait before the first item (default `0`).
- `show`: Animate in one by one when true, and out together when false (default `true`).
- `time`: Show the state at this time in milliseconds. Ignores `show`.
- `progress`: Show the state at this fraction of the whole sequence, from 0 to 1. Ignores `time` and `show`.
- `as`, `itemAs`: Elements around the group and around each child (default `"div"`).
- `className`, `style`, and other HTML attributes go to the group. `itemClassName` goes to each item.

`staggerDuration(count, { duration, interval })` returns the length of the sequence, for `usePlayback` or a video.

## Accessibility and lifecycle

- Use `as="ul"` and `itemAs="li"` to keep list semantics.
- Give children stable keys. An item then keeps its element when the order changes, and a new item animates in.
- Reduced motion, hidden content, and server rendering work as in [Animate](animate.md#accessibility-and-lifecycle).
