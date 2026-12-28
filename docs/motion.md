# Motion guide

FrilCraft Motion moves your own content without images, a canvas, or an animation library. It has two components, a playback clock, and a few pure functions:

- [`Animate`](components/animate.md) fades, slides, scales, or rotates one element.
- [`Stagger`](components/stagger.md) does the same to a group, one item after another.
- `usePlayback` plays, pauses, restarts, loops, and seeks a timeline in the browser.
- `ease`, `progressAt`, `frameToTime`, `motionStyle`, and `staggerDuration` do the math.

Motion depends only on React 19. It uses inline `opacity` and `transform`, so it needs no stylesheet.

## Three kinds of component

- **Motion** (`frilcraft/motion`) moves any content.
- **Interaction** (`frilcraft/interactive`) connects input to state, such as Flip Card.
- **Experience** is finished content with its own artwork and scene, such as Wedding Journey. It ships from `frilcraft/interactive` too.

Motion never depends on the other two, on FrilAssets, or on the Playground.

## Choose who controls the motion

| You have | Pass | What moves it |
| --- | --- | --- |
| A mount or a click | `show` | A CSS transition, which can turn around halfway |
| A browser timeline | `time` from `usePlayback` | One React render per frame while it plays |
| A video or a slider | `time` or `progress` | Your code; the component has no clock |

`progress` wins over `time`, and `time` wins over `show`.

### State

```tsx
<Animate show={open} type="scale">
  <Menu />
</Animate>
```

### Browser timeline

```tsx
const { time, playing, play, pause, restart, seek } = usePlayback({ duration: 500, loop: true });

<Animate type="slide" time={time}>
  <Title />
</Animate>
```

`duration` is the length of the whole timeline, so include any delay. `play` starts again from 0 when the clock is at the end. `seek` takes milliseconds and does not change whether the clock runs. The clock cancels its frame request on pause and unmount.

### Video frame

```tsx
<Animate type="slide" time={frameToTime(frame, fps)}>
  <Title />
</Animate>
```

The same settings and time always give the same markup, in any frame order. Flip Card takes a `progress` for the same purpose:

```tsx
const turn = ease(progressAt(frameToTime(frame, fps), { delay: 1500, duration: 1000 }), "ease-in-out");

<FlipCard front="Question" back="Answer" progress={turn} />
```

## Remotion

Pass `useCurrentFrame()` and `useVideoConfig().fps` to `frameToTime`. Do not use `show` or `usePlayback` in a video, because both follow real time.

Copied files import each other with a `.js` ending. Vite and TypeScript resolve that to the `.ts` and `.tsx` files, but webpack, which Remotion uses, needs one setting in `remotion.config.ts`:

```ts
import { Config } from "@remotion/cli/config";

Config.overrideWebpackConfig((config) => ({
  ...config,
  resolve: { ...config.resolve, extensionAlias: { ".js": [".ts", ".tsx", ".js"] } },
}));
```

The meaning of `progress` matches FrilRemotion's proposed FrilCraft contract (version 1): a fraction from 0 to 1. FrilRemotion does not include FrilCraft components today.

## Easing

`easing` accepts `linear`, `ease-in`, `ease-out`, `ease-in-out`, `smooth` (the default), or four `cubic-bezier()` numbers such as `[0.3, 1.8, 0.5, 1]`. CSS transitions and calculated frames use the same curve.

`progress` and `time` are linear. Each component applies `easing` to them, except Flip Card, which uses `progress` as the exact turn.

## Reduced motion

With `prefers-reduced-motion`, `show` changes state at once and `usePlayback` goes straight to the end. `time` and `progress` still show the exact state you ask for, so a video never depends on the computer that renders it.

## Not included yet

Expand and collapse, layout transitions, and shared element transitions need measurement of the page and are not implemented.

### Direction and looping

Pass `reverse: true` to `usePlayback` to count down from the duration. Changing direction preserves the current time. With `loop: true`, use `alternate: true` to bounce at each end. The default loop wraps. The [interactive timeline components](components/motion.md) use this same clock and accept both `time` and `progress`.
