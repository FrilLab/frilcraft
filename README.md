# FrilCraft

**Motion and interaction for React.**

FrilCraft is a React 19 library (`frilcraft`) for reusable motion and interaction, written in TypeScript. Motion works on your own content with no images, stylesheet, or animation library. Interactive components use Tailwind CSS v4, with scoped CSS exports for other projects. It ships with a static Vite Playground for live interaction previews, property editing, generated usage examples, and copyable source files.

## FrilLab ecosystem

- **FrilLab** — Official homepage, project overview, and news
- **FrilAssets** — Images, 3D models, textures, and asset platform
- **FrilCraft** — Motion and interactive React component library (`frilcraft`, this repository)
- **FrilAdd** — Source-code installation and registry CLI
- **FrilStudio** — Interactive experiences applied in real products

## Playground

- **Expected GitHub Pages URL:** <https://frillab.github.io/frilcraft/>
- **Deployment status:** The static build, route prerendering (`/frilcraft/components/<id>/` and `404.html`), asset path verification, and GitHub Actions workflow ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)) are implemented. Live hosting requires enabling GitHub Pages (**Settings -> Pages -> Source: GitHub Actions**) and merging to `main` (see [GitHub Pages deployment](#github-pages-deployment)).

Use [motion components](docs/components/motion.md) with local playback, a media clock, or an explicit frame. [Compare the 32 candidates](docs/roadmap/motion-interaction-backlog.md) considered for this collection.

## Motion in one minute

```tsx
import { Animate, Stagger, frameToTime, usePlayback } from "./components/stagger";

// On mount or by state
<Animate show={open} type="scale"><Menu /></Animate>

// One item after another
<Stagger as="ul" itemAs="li" type="slide">{items}</Stagger>

// By a clock you can play, pause, loop, and seek
const { time, play, pause, seek } = usePlayback({ duration: 500 });
<Animate type="slide" time={time}><Title /></Animate>

// By a video frame: the same frame always looks the same
<Animate type="slide" time={frameToTime(frame, fps)}><Title /></Animate>
```

See the [Motion guide](docs/motion.md), or open **Examples** in the Playground for a product menu, a news card, and a video scene.

## Components

| Component | Import subpath | Category | Styling | Docs |
| --- | --- | --- | --- | --- |
| **Animate** | `frilcraft/motion/animate` | Motion | None needed | [Animate](docs/components/animate.md) |
| **Stagger** | `frilcraft/motion/stagger` | Motion | None needed | [Stagger](docs/components/stagger.md) |
| **Envelope Reveal** | `frilcraft/interactive/envelope-reveal` | Interaction | Tailwind CSS v4 (or scoped CSS) | [Envelope Reveal](docs/components/envelope-reveal.md) |
| **Wedding Journey** | `frilcraft/interactive/wedding-journey` | Experience | Namespaced CSS + bundled artwork | [Wedding Journey](docs/components/wedding-journey.md) |
| **Image Compare** | `frilcraft/interactive/image-compare` | Interaction | Tailwind CSS v4 (or scoped CSS) | [Image Compare](docs/components/image-compare.md) |
| **Flip Card** | `frilcraft/interactive/flip-card` | Interaction | Tailwind CSS v4 (or scoped CSS) | [Flip Card](docs/components/flip-card.md) |
| **Step Flow** | `frilcraft/interactive/step-flow` | Interaction | Tailwind CSS v4 (or scoped CSS) | [Step Flow](docs/components/step-flow.md) |
| **Balance Scale** | `frilcraft/interactive/balance-scale` | Interaction | Tailwind CSS v4 (or scoped CSS) | [Balance Scale](docs/components/balance-scale.md) |
| **Word Reveal** | `frilcraft/interactive/word-reveal` | Typography | Tailwind CSS v4 (or scoped CSS) | [Word Reveal](docs/components/motion.md#word-reveal) |
| **Metric Counter** | `frilcraft/interactive/metric-counter` | Data | Tailwind CSS v4 (or scoped CSS) | [Metric Counter](docs/components/motion.md#metric-counter) |
| **Trend Line** | `frilcraft/interactive/trend-line` | Data | Tailwind CSS v4 (or scoped CSS) | [Trend Line](docs/components/motion.md#trend-line) |
| **Comparison Bars** | `frilcraft/interactive/comparison-bars` | Data | Tailwind CSS v4 (or scoped CSS) | [Comparison Bars](docs/components/motion.md#comparison-bars) |
| **Scene Transition** | `frilcraft/interactive/scene-transition` | Scene | Tailwind CSS v4 (or scoped CSS) | [Scene Transition](docs/components/motion.md#scene-transition) |
| **Progress Ring** | `frilcraft/interactive/progress-ring` | Data | Tailwind CSS v4 (or scoped CSS) | [Progress Ring](docs/components/motion.md#progress-ring) |
| **Focus Zoom** | `frilcraft/interactive/focus-zoom` | Interaction | Tailwind CSS v4 (or scoped CSS) | [Focus Zoom](docs/components/motion.md#focus-zoom) |
| **Cue Track** | `frilcraft/interactive/cue-track` | Typography | Tailwind CSS v4 (or scoped CSS) | [Cue Track](docs/components/motion.md#cue-track) |

## Installation

### 1. FrilAdd (recommended today — copies source files)

[FrilAdd](https://www.npmjs.com/package/friladd) copies component source files and the MIT license directly into your project so you own and customize the code. FrilAdd does not install npm dependencies or configure Tailwind.

Register the FrilCraft Registry once:

```bash
npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --global --default
```

Then install any component from your React project root:

```bash
npx --yes friladd@latest add animate
npx --yes friladd@latest add stagger   # includes Animate
npx --yes friladd@latest add envelope-reveal
npx --yes friladd@latest add wedding-journey
npx --yes friladd@latest add image-compare
npx --yes friladd@latest add flip-card
npx --yes friladd@latest add step-flow
npx --yes friladd@latest add balance-scale
npx --yes friladd@latest add scene-transition
npx --yes friladd@latest add progress-ring
npx --yes friladd@latest add focus-zoom
npx --yes friladd@latest add cue-track
npx --yes friladd@latest add word-reveal
npx --yes friladd@latest add metric-counter
npx --yes friladd@latest add trend-line
npx --yes friladd@latest add comparison-bars
```

If you registered the alias without `--default`, use the qualified name (for example `npx --yes friladd@latest add frilcraft/envelope-reveal`). See [FrilAdd installation options](docs/friladd-integration.md) for project-local registration and pinned commit URLs.

### 2. Manual source copy

Open any component in the Playground, select the **Source** tab, and copy its files (including `LICENSE`) into `src/components/<id>/`.

### 3. npm package (`frilcraft` — pre-release / unpublished)

> **Not published to npm yet.** `frilcraft` is currently marked `"private": true` at version `0.0.0` until package availability on npm and the first public release are configured. Use **FrilAdd** or **Source** for external projects today.

The package build, `exports` map, TypeScript declarations, scoped CSS exports, `"use client"` directives for Next.js App Router, MIT `LICENSE`, and `npm pack` tarball consumer checks are prepared for publication. Once published, install `frilcraft` and import from `frilcraft/interactive` or per-component subpaths:

```bash
npm install frilcraft
```

```tsx
// Per-component subpath (recommended — keeps unused component assets and CSS out of your bundle)
import { EnvelopeReveal } from "frilcraft/interactive/envelope-reveal";
import "frilcraft/interactive/envelope-reveal.css";

export function Invitation() {
  return (
    <EnvelopeReveal
      title="You're invited"
      message="Join us for our special day."
    />
  );
}
```

Module-level (`frilcraft/interactive`) and root (`frilcraft`) imports are also exported for multi-component convenience:

```tsx
import { BalanceScale, EnvelopeReveal, FlipCard, ImageCompare, StepFlow, WeddingJourney } from "frilcraft/interactive";
import "frilcraft/interactive.css";
```

## CSS setup

### Copied source or FrilAdd (Tailwind CSS v4)

`EnvelopeReveal`, `ImageCompare`, `FlipCard`, `StepFlow`, and `BalanceScale` use static Tailwind CSS v4 utilities and `cn`:

```bash
npm install cn
npm install -D tailwindcss @tailwindcss/vite
```

Configure `@tailwindcss/vite` in `vite.config.ts` and include each copied component directory in your CSS entry (`src/app.css`):

```css
@import "tailwindcss";
@source "./components/envelope-reveal";
@source "./components/image-compare";
@source "./components/flip-card";
@source "./components/step-flow";
@source "./components/balance-scale";
@source "./components/scene-transition";
@source "./components/progress-ring";
@source "./components/focus-zoom";
@source "./components/cue-track";
@source "./components/word-reveal";
@source "./components/metric-counter";
@source "./components/trend-line";
@source "./components/comparison-bars";
```

`Animate` and `Stagger` use inline styles and need only React 19.

`WeddingJourney` is authored in namespaced CSS (`wedding-journey.css`) and embeds its illustration data in `WeddingJourneyArtwork.ts`. It requires React 19 and importing `./components/wedding-journey/wedding-journey.css`, and does not require Tailwind CSS or `cn`.

### Built `frilcraft` package (with or without Tailwind)

- **Projects without Tailwind CSS:** Import the component's scoped stylesheet (`frilcraft/interactive/<id>.css`), the interactive module stylesheet (`frilcraft/interactive.css`), or the root stylesheet (`frilcraft/styles.css`). Every Tailwind-compiled stylesheet is scoped to its `[data-component="<id>"]` root without preflight resets, so it will not alter host page styles.
- **Projects with Tailwind CSS v4:** Either import the component stylesheet above or scan `frilcraft/dist` with `@source` in your application CSS (Wedding Journey still requires `frilcraft/interactive/wedding-journey.css`).

## Repository structure

```text
frilcraft/
├── packages/
│   └── frilcraft/                frilcraft package source, Vite lib build, and scoped CSS
│       └── src/
│           ├── index.ts          root exports ("frilcraft")
│           ├── motion/           "frilcraft/motion": Animate, Stagger, playback, and timing
│           ├── interactive/      "frilcraft/interactive" and per-component subpaths
│           └── core/             type-only rendering contracts (future Stage/View)
├── apps/
│   └── playground/               Vite + React Playground (@frilcraft/playground)
│       └── src/
│           ├── pages/            ComponentGallery, ComponentDetail, ExamplesPage
│           ├── examples/         product menu, news card, and video scene
│           ├── components/       Playground controls + shadcn/ui New York (ui/)
│           ├── catalog/          metadata, filter, codegen, and lazy entries
│           └── lib/              base-path, navigation, FrilAdd commands, release status
├── tests/
│   └── consumers/
│       ├── react-vite/           built-package consumer validation (Tailwind CSS v4)
│       ├── source-vite/          isolated copied-source consumer validation (all items)
│       └── pack-consumer/        npm pack tarball validation (no-Tailwind, tree-shaking, Next.js)
├── scripts/                      FrilAdd Registry sync, verification, and CLI integration test
├── docs/                         component API docs, integration guides, and architecture docs
├── registry.json                 FrilAdd Registry Manifest v1
└── .github/workflows/            CI, GitHub Pages deployment, FrilAdd integration, npm release
```

The Playground's locally owned shadcn/ui controls (Radix Tabs and Tooltip, plus Button, Input, Textarea, NativeSelect, and Badge) live solely under `apps/playground/src/components/ui/`. Distributed components under `packages/frilcraft` never import Playground UI, Radix, or Three.js.

## Development and verification

- Node.js `^22.22.2`, `^24.15.0`, or `>=26.0.0`
- npm 10 or newer

```bash
npm ci
npm run typecheck
npm run test
npm run test:registry
npm run build
```

Or run the full verification suite in one command:

```bash
npm run check
```

Individual commands:

- `npm run dev` — Start the Playground dev server at <http://localhost:5173> (served at `/`).
- `npm run preview` — Serve the production Playground build at <http://localhost:4173/frilcraft/> (run `npm run build` first).
- `npm run typecheck` — Typecheck library, Playground, consumers, and tests with `tsc --noEmit`.
- `npm run test` — Run all Vitest unit and integration tests for components, Playground, and Registry helpers.
- `npm run registry:sync` — Update SHA-256 digests in `registry.json` after editing Registry-listed source files.
- `npm run test:registry` — Read-only verification of `registry.json` hashes, paths, and Playground catalog consistency.
- `npm run build` — Runs `build:library`, `build:playground` (including route prerendering, bundle-split audit, and simulated GitHub Pages verification), `build:consumer`, `build:source-consumer`, and `build:pack-consumer`.
- `bash scripts/check-friladd-add.sh` — End-to-end installation and build check using the pinned published `friladd@0.2.3` CLI.

## Adding a component

See [Adding components](docs/adding-components.md) and [Project Map](docs/architecture/project-map.md) for the explicit registration checklist covering package exports, scoped CSS, lazy Playground entries, Registry hashes, and consumer tests.

## Deployment and release procedures

GitHub Pages deployment and npm publishing are intentionally separated into distinct workflows.

### GitHub Pages deployment

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) verifies builds on pull requests and deploys `apps/playground/dist` on relevant pushes to `main` or manual `workflow_dispatch`.

Initial one-time repository setup required before the first Pages deployment:

1. Open **Repository Settings -> Pages**.
2. Under **Build and deployment -> Source**, select **GitHub Actions**.
3. Merge this branch to `main` (or trigger **Deploy Playground to GitHub Pages** manually on `main`).
4. Confirm <https://frillab.github.io/frilcraft/> and direct links such as <https://frillab.github.io/frilcraft/components/flip-card/> load and refresh cleanly.

### Publishing `frilcraft` to npm

[`.github/workflows/release.yml`](.github/workflows/release.yml) is manual (`workflow_dispatch` only) and defaults to `dry_run: true`.

Before the first public npm release:

1. Confirm availability/ownership of the `frilcraft` package name on npm.
2. Create the `npm-release` GitHub Actions environment (configure npm Trusted Publishing OIDC or add an `NPM_TOKEN` secret with publish permission).
3. In `packages/frilcraft/package.json`, remove `"private": true` and set the release version (for example `"0.1.0"`).
4. Run `npm run check` and trigger **Release frilcraft** with `dry_run: true` first, then `dry_run: false` on `main`.
5. After `npm view frilcraft version` confirms the published version, set `PUBLISHED_PACKAGE_VERSION` in `apps/playground/src/lib/package-release.ts` so the Playground's **npm** tab displays the install command.

## Architecture and roadmap

- [Project Map](docs/architecture/project-map.md) — Current source, Playground, and distribution flow.
- [Rendering Foundations](docs/architecture/rendering-foundations.md) — Future-facing Stage/View type contracts (no 3D/Three.js runtime is installed for DOM components).
- [Experience Library Plan](docs/architecture/experience-library-plan.md) — Long-term architecture proposal.

## License

FrilCraft is licensed under the [MIT License](LICENSE). Copyright (c) 2026 FrilLab. Copies and substantial portions must retain the copyright and permission notice.

The animate and stagger entries expose `stepTravel(progress, stops, dwell = 0.35)`. It returns a fractional stop index from zero to stops minus one. The final fraction of each leg holds its destination. Use this for seekable diagrams and discrete controls.

The same entries export `tapAt(progress)` for deterministic pointer feedback. Interpolate a start and end position with `arrival`, trigger contact at 55%, use `pressed` until 70%, and multiply the ripple opacity by `1 - ripple`. The pointer fades out via `opacity`.

### Walking a jointed figure
The Animate timing source exports `walkCycle(phase, weight)`. For a Y-up character facing +Z, drive phase from distance in metres times 2π divided by stride length. Fade weight from 1 to 0 to stop. Apply left/right hip, knee, ankle, shoulder and elbow to local X rotations in radians. Subtract drop from pelvis height in metres and apply twist around Y and translate by sway along X. The default proportions assume 0.42 m leg segments. No clock or rendering dependency is required.

For a rig with measurable leg lengths, use `groundedWalk(phase, weight, options)`.
Advance phase by 2π per full stride in local units. During steady walking the
support foot travels backward at the speed of the body. Defaults in metres are
`upper: 0.42, lower: 0.412, bend: 0.014, stride: 1`. Measure the upper and lower
vertical distances and knee forward offset at rest. Set `pivotPhase` and
`pivotLift` for alternating steps while turning in place. Apply pelvis sway on
X, subtract drop on Y, and twist the chest. Apply the leg's roll on the hip
around Z before the X bend (ZXY), then undo it at the ankle (XZY).
`walkDrape(phase, weight, lagPhase, lagWeight, turn)` takes the same phase and
weight sampled again about 0.15 s earlier. The signed turn amount ranges from
−1 to 1. Use the two hem angles around X, hem yaw around Y and bag roll and
pitch around Z and X. Bag lift is a vertical offset in metres. Both helpers
are pure and support frame seeking.

### Object motion with an external clock

The Animate and Stagger source entries export `objectMotionNames`, `objectPose`,
`objectStyle` and `objectMotions`. Choose an entrance (stamp, glide, hinge, dock,
unfold), a physical response (swing, recoil, compress, unlock), or sustained
attention (inspect, drift, signal). Use a single pass for one-shot events.

```tsx
import { objectStyle } from "./components/animate";

function Seal({ progress, reduce }: { progress: number; reduce: boolean }) {
  return <span style={{ display: "inline-block", ...objectStyle("stamp", progress, reduce ? 0 : 1) }}>Approved</span>;
}
```

Drive progress from 0 to 1. Intensity is in [0, 1]. For a canvas, multiply
`objectPose` x/y by the object's width/height, rotate in degrees around the
chosen origin, then apply scaleX, scaleY and opacity. Set intensity to zero for
a stationary alternative. Each entry in `objectMotions` exposes contractVersion 1,
componentId, render({progress, props: {intensity}}) and normalized cues. The
stamp contact cue is 0.55. Compress and unlock have a peak cue at 0.5.

On the Animate detail page, open **Compare object motions** to play and scrub
the full set together. This example uses its own clock and leaves the main
Animate example and its generated code unchanged.

### Coordinated interaction

The Animate and Stagger entry points expose `interactionAt`, `interactionNames` and
`interactionMotions`. The independent source copy works with any frame clock.

```ts
import { interactionAt } from "./components/animate/timing";
const pose = interactionAt("handoff", progress);
const objectX = startX + pose.travel * (endX - startX);
const objectY = baseline - pose.lift * arcHeight;
const pointerY = objectY + approachDistance * (1 - pose.approach);
const receiverOpacity = pose.response;
```

Press reacts on contact. Hold waits for release. Slide follows a pointer.
Handoff lifts an object on an arc and signals receipt. Flick separates finger
travel from inertial content. Hesitate approaches and retreats without touching
or triggering a response. Normalized channels include pressure and ripple.
The descriptors expose contact and release (hover and retreat for hesitate).
Use the final pose for reduced motion. Supply your own artwork and coordinates.

For sequential delivery, use `relayAt(progress, legs, dwell)` from Animate or
Stagger. A three-node route has two legs. Interpolate between nodes at
`index` and `index + 1` using `travel`. Highlight the first `received`
destinations, draw the payload while `inTransit` and use `settle` during
the dwell at each node. These values work when seeking backwards too.
