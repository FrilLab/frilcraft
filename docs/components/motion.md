# Motion for the web and video

Each example uses the local files from one FrilAdd item. Use a React 19 app with `cn`, Tailwind CSS v4 and `@tailwindcss/vite`. Register the Vite plugin and import your CSS as described in [FrilAdd setup](../friladd-integration.md). For example, run these commands in the app.

```sh
npx --yes friladd@latest add word-reveal --registry https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json
npm install cn
npm install -D tailwindcss @tailwindcss/vite
```

```css
@import "tailwindcss";
@source "./components/word-reveal";
```

Substitute any item ID below. Keep its `index.tsx`, `playback.ts`, `usePlayback.ts`, `timing.ts` and MIT license together. The private, unpublished workspace build also provides `frilcraft/interactive/<id>` and `frilcraft/interactive/<id>.css` for each component. The latter contains scoped utilities for apps without Tailwind.

## Timing

- Default playback runs once on mount when visible. Set `duration` in milliseconds (default 1400), `paused` to hold, and `reverse` to start at the end or change direction in place. A new React key restarts playback. Invalid or nonpositive durations settle immediately.
- `loop` alternates direction. Provide a pause control for looping or extended motion. Automatic playback pauses outside the viewport and in hidden tabs. Reduced motion settles at the destination. Explicitly selected frames remain available.
- `progress` selects an absolute timeline position from 0 to 1 before easing. It takes precedence over `time` in milliseconds. Either prop disables the clock, including looping and reversal. Use `1 - progress` to reverse an external clock. Keep the component controlled throughout a sequence. Use `easing="linear"` for an already eased input. The default is `ease-in-out`. The [Motion guide](../motion.md) covers named and custom curves. `className` styles the root.
- The local `playback.ts` and private `frilcraft/interactive/playback` export `progressAt(elapsed, { duration })` for matching units, `clamp(value)`, `ease(position, easing)`, `PlaybackProps` and `useTimeline(elementRef, options)`. The hook supplies raw `position`, eased `value`, a local `seek(position)` setter and `finished`. One hook can drive several controlled children. Each component entry also exports `usePlayback` and `frameToTime` for the Playground examples. For webpack consumers such as Remotion, configure [extension aliases](../motion.md#remotion).

For a 60-frame composition pass the current zero-based frame from the host. The first and last frames land exactly on the endpoints. With a millisecond clock use `progressAt(timeMs, { duration: 2000 })` instead. The same inputs render synchronously in any seek order, including on the server. Use the same fonts, locale data and viewport across render workers. No Remotion dependency is needed.

```tsx
import { WordReveal } from "./components/word-reveal";
import { progressAt } from "./components/word-reveal/playback";

export function Title({ frame }: { frame: number }) {
  return <h1><WordReveal text="The next chapter" progress={progressAt(frame, { duration: 59 })} /></h1>;
}
```

## Word Reveal

`word-reveal` lifts and unmasks a short `text` string. The full text stays available to assistive technology. Spaces and explicit line breaks are preserved. Set `unit="grapheme"` for short titles, including joined emoji, in browsers with Intl.Segmenter. Default word mode groups by whitespace. The outer easing defaults to linear. Each unit eases locally. `stagger` reserves a fraction of the timeline for successive starts (default 0.62, range 0–0.95).

```tsx
import { WordReveal } from "./components/word-reveal";

export function Headline() {
  return <h2><WordReveal text="오늘의 소식" unit="grapheme" /></h2>;
}
```

## Metric Counter

`metric-counter` interpolates from `from` (default 0) to `to`. The default easing is ease-out. It reserves room for both endpoints and exposes a stable destination to screen readers. Use `locale` (default en-US), `decimals` (0–12), `prefix` and `suffix` to format the display. Invalid locale syntax falls back to en-US. Change the key to count a new range.

```tsx
import { MetricCounter } from "./components/metric-counter";

export function Adoption() {
  return <MetricCounter from={39} to={82.5} decimals={1} suffix="%" />;
}
```

## Trend Line

`trend-line` draws evenly spaced `points` in input order. The marker follows the interpolated line and the caption reports the last reached observation. Hover, touch or use arrow keys, Home and End to inspect values. Escape clears inspection. Set `inspectable={false}` for a fixed video frame. A text list conveys every value. Supply a series `label`, optional `unit` and CSS `color`. Flat series center vertically. Nonfinite samples are omitted.

```tsx
import { TrendLine } from "./components/trend-line";

export function Weekly() {
  return <TrendLine label="Sessions" points={[{ label: "Mon", value: 28 }, { label: "Tue", value: 52 }]} />;
}
```

## Comparison Bars

`comparison-bars` scales signed `items` against one zero line. Labels and final values stay readable throughout. Optional `unit` follows each value. Item colors override `color` (default currentColor). Set `stagger` from 0 to 0.95 (default 0.32). Nonfinite values are omitted.

```tsx
import { ComparisonBars } from "./components/comparison-bars";

export function Channels() {
  return <ComparisonBars unit="%" items={[{ label: "Direct", value: 19 }, { label: "Social", value: -7 }]} />;
}
```
