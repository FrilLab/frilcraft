# frilcraft

Motion and interactive React 19 components from [FrilCraft](https://github.com/FrilLab/frilcraft).

> **Pre-release status:** `frilcraft` is currently private and has not been published to npm yet. To use these components in an external project today, install their source files via [FrilAdd](https://github.com/FrilLab/frilcraft/blob/main/docs/friladd-integration.md) or copy them from the FrilCraft repository.

## Motion (`frilcraft/motion`)

- `Animate` — Fades, slides, scales, or rotates any content by state, time, or progress.
- `Stagger` — Animates a group of items one after another.
- `usePlayback` — Plays, pauses, loops, and seeks a timeline.
- `ease`, `progressAt`, `frameToTime`, `motionStyle`, `staggerDuration` — Pure timing functions for sliders and video frames.

Motion needs only React and no stylesheet:

```tsx
import { Animate } from "frilcraft/motion/animate";
```

## Components (`frilcraft/interactive`)

- `EnvelopeReveal` — Accessible paper-like envelope reveal interaction.
- `WeddingJourney` — Layered illustrated garden journey with touch, pointer, and keyboard navigation.
- `ImageCompare` — Horizontal or vertical before/after image comparison slider.
- `FlipCard` — Accessible two-sided card supporting X/Y axes and controlled/uncontrolled state.
- `StepFlow` — Multi-step flow with animated connectors and keyboard navigation.
- `BalanceScale` — Two-sided scale that tips toward the heavier content.
- `WordReveal` — Lift a headline into view by word or grapheme while keeping line breaks intact.
- `MetricCounter` — Count between formatted values without shifting the surrounding text.
- `TrendLine` — Trace a time series and inspect individual points with touch, pointer or arrow keys.
- `ComparisonBars` — Compare gains and losses as bars grow from a shared zero line.
- `SceneTransition` — Switch between two views with a push, wipe or fade while keeping one view interactive.
- `ProgressRing` — Measure work toward a goal with an animated arc and a fixed target marker.
- `FocusZoom` — Zoom into a detail and pan with a pointer, touch or the arrow keys.
- `CueTrack` — Follow a timed transcript and jump to a phrase by selecting it.

## Package imports (once published or packed locally)

Import from `frilcraft/interactive` or from per-component subpaths under `frilcraft/interactive/<id>`:

```tsx
import { EnvelopeReveal } from "frilcraft/interactive/envelope-reveal";
import "frilcraft/interactive/envelope-reveal.css";
```

Or import multiple interactive components from `frilcraft/interactive`:

```tsx
import { EnvelopeReveal, FlipCard, ImageCompare, WeddingJourney } from "frilcraft/interactive";
import "frilcraft/interactive.css";
```

Root re-exports (`frilcraft` and `frilcraft/styles.css`) are also available. Prefer per-component subpaths (`frilcraft/interactive/<id>`) when importing a single component in Vite so unused component assets or CSS stay out of your build.

### CSS options

- **Without Tailwind CSS:** Import the component's scoped `.css` file (`frilcraft/interactive/<id>.css`), `frilcraft/interactive.css`, or `frilcraft/styles.css`. Styles are scoped to each component root and do not reset page styles.
- **With Tailwind CSS v4:** Either import the component `.css` file or scan `frilcraft/dist` with `@source` in your Tailwind CSS entry (Wedding Journey always requires `frilcraft/interactive/wedding-journey.css`).

## Next.js compatibility

Every JavaScript entry in `frilcraft` starts with the `"use client"` directive so components can be imported directly from Next.js App Router Server Components.

## License

MIT — see [LICENSE](./LICENSE).
