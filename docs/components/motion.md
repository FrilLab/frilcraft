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

## Scene Transition

`scene-transition` takes arbitrary `from` and `to` React content. It stacks both panels in one grid cell so the taller one sets the height and local state survives reversals. The inactive panel is inert. Interactivity changes at the midpoint of the eased motion. If the outgoing panel has focus, manage the next focus target in your navigation code. `effect` accepts push (default), wipe or fade. `axis` is horizontal by default and can be vertical for push and wipe. The default duration is 650 ms.

```tsx
import { SceneTransition } from "./components/scene-transition";

export function Deployment({ progress }: { progress: number }) {
  return <SceneTransition progress={progress} from={<p>Staging</p>} to={<p>Live</p>} />;
}
```

For a resting state, start with progress 0 or 1. Use opaque panel backgrounds for a full-screen wipe.

## Progress Ring

`progress-ring` measures `value` against `max` (default 100) and optionally marks a `goal` in the same units. The arc and percentage animate to the clamped value. The progressbar exposes the actual value and a required `label` to assistive technology. Use `color` to set the arc and `children` to replace the center label with non-interactive content. Set `progress={1}` to display a live measurement without an entrance animation.

```tsx
import { ProgressRing } from "./components/progress-ring";

export function Reading() {
  return <ProgressRing label="Reading minutes" value={32} max={60} goal={45} />;
}
```

## Focus Zoom

`focus-zoom` magnifies an illustration or other non-interactive `children` with a logarithmic scale. Set `zoom` to a factor of at least 1 (default 2). `defaultFocus` is the initial transform origin in normalized coordinates from the top left, defaulting to the center. Supply `focus` to control it. Use `onFocusChange` to receive pan requests. A controlled focus without a callback is fixed.

The local clock enables panning by default. With explicit `time` or `progress`, opt into panning with `interactive`. Give the region a descriptive `label`. Drag the enlarged content or use arrow keys, Shift for larger steps and Home to restore the default origin. Normal page scrolling remains available outside the enlarged surface. Keep a meaningful description of information that can be cropped.

```tsx
import { FocusZoom } from "./components/focus-zoom";

export function MapDetail({ frame }: { frame: number }) {
  return <FocusZoom progress={frame / 59} zoom={2.5} focus={{ x: 0.7, y: 0.4 }}>
    <svg viewBox="0 0 200 80" role="img" aria-label="Eastbound route to the pier">
      <path d="M0 60 H80 L108 32 H200" stroke="currentColor" fill="none" />
      <circle cx="140" cy="32" r="4" fill="currentColor" />
      <text x="120" y="22" fill="currentColor">Pier</text>
    </svg>
  </FocusZoom>;
}
```

## Cue Track

`cue-track` highlights timed phrases in a short transcript and underlines each in the supplied `color`. Each cue has `text`, inclusive `startMs` and exclusive `endMs`. Supply non-overlapping cues in reading order. Gaps leave no current phrase. Nonfinite, negative and empty time intervals are skipped. The timeline runs linearly to the last end time. A longer `duration` adds trailing silence. Shorter durations are extended to cover the last cue.

With local playback, buttons jump to each cue. With external time or progress, pass `onSeek` to request a player seek in milliseconds or omit it for a non-interactive transcript. Use the media clock for synchronization. For accessible video, also provide a caption track in the player.

```tsx
import { CueTrack } from "./components/cue-track";

export function Transcript({ seconds, seek }: { seconds: number; seek: (seconds: number) => void }) {
  return <CueTrack
    cues={[
      { text: "First draft", startMs: 0, endMs: 800 },
      { text: "ready for review", startMs: 900, endMs: 2000 },
    ]}
    progress={seconds / 2}
    onSeek={ms => seek(ms / 1000)}
  />;
}
```
