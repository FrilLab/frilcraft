# Install FrilCraft components with FrilAdd

FrilAdd is the recommended way to install FrilCraft components into another React project today. User-facing commands use npm's `latest` dist-tag. FrilAdd is an independent developer-side CLI: FrilCraft publishes a compatible Registry Manifest (`registry.json`), and FrilAdd copies the selected item's declared source files into your project. FrilAdd has no FrilCraft-specific logic, does not execute downloaded code, and does not install npm packages.

The `frilcraft` npm package is currently private and unpublished. Installed components are ordinary React TypeScript files copied from `packages/frilcraft/src/`.

## Available Registry items

- `animate` — Copies into `src/components/animate/` (needs only React 19)
- `stagger` — Copies into `src/components/stagger/` and includes Animate (needs only React 19)
- `envelope-reveal` — Copies into `src/components/envelope-reveal/` (needs React 19, `cn`, Tailwind CSS v4)
- `wedding-journey` — Copies into `src/components/wedding-journey/` (needs React 19 and importing `wedding-journey.css`; no Tailwind or `cn` required)
- `image-compare` — Copies into `src/components/image-compare/` (needs React 19, `cn`, Tailwind CSS v4)
- `flip-card` — Copies into `src/components/flip-card/` (needs React 19, `cn`, Tailwind CSS v4)
- `step-flow` — Copies into `src/components/step-flow/` (needs React 19, `cn`, Tailwind CSS v4)
- `balance-scale` — Copies into `src/components/balance-scale/` (needs React 19, `cn`, Tailwind CSS v4)
- `word-reveal` — Copies into `src/components/word-reveal/` (needs React 19, `cn`, Tailwind CSS v4)
- `metric-counter` — Copies into `src/components/metric-counter/` (needs React 19, `cn`, Tailwind CSS v4)
- `trend-line` — Copies into `src/components/trend-line/` (needs React 19, `cn`, Tailwind CSS v4)
- `comparison-bars` — Copies into `src/components/comparison-bars/` (needs React 19, `cn`, Tailwind CSS v4)
- `scene-transition` — Copies into `src/components/scene-transition/` (needs React 19, `cn`, Tailwind CSS v4)
- `progress-ring` — Copies into `src/components/progress-ring/` (needs React 19, `cn`, Tailwind CSS v4)
- `focus-zoom` — Copies into `src/components/focus-zoom/` (needs React 19, `cn`, Tailwind CSS v4)
- `cue-track` — Copies into `src/components/cue-track/` (needs React 19, `cn`, Tailwind CSS v4)

## Register FrilCraft once for your global setup

Run this command once to register FrilCraft globally and make it your default Registry:

```bash
npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --global --default
```

Omit `--default` if you want to keep your existing default Registry:

```bash
npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --global
```

After registering as default, install any component from your project root:

```bash
npx --yes friladd@latest add animate
npx --yes friladd@latest add stagger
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

## Use the explicit Registry alias

If FrilCraft is not your default Registry, prefix the component ID with `frilcraft/`:

```bash
npx --yes friladd@latest add frilcraft/flip-card
```

## Register FrilCraft for one project

From the target project root, omit `--global` to save settings in `.friladd.json`:

```bash
npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --default
```

## Install once without registering an alias

```bash
npx --yes friladd@latest add envelope-reveal --registry https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json
```

Use `--project <directory>` if you run FrilAdd outside the target project directory.

## Project setup after installation

The Playground's shadcn/ui and Radix dependencies are never copied and are not required by component consumers.

### Motion components (`animate`, `stagger`)

Nothing to set up. They use inline styles and depend only on React 19.

### Projects that use webpack

Copied files import each other with a `.js` ending. Vite and TypeScript resolve it to the copied `.ts` and `.tsx` files. In webpack, including Remotion, add `resolve.extensionAlias: { ".js": [".ts", ".tsx", ".js"] }`. The [Motion guide](motion.md#remotion) shows the Remotion setting.

### Tailwind components (all interactive items except Wedding Journey)

Install `cn` and Tailwind CSS v4 with Vite:

```bash
npm install cn
npm install -D tailwindcss @tailwindcss/vite
```

Configure Vite:

```ts
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({ plugins: [tailwindcss()] });
```

Add `@source` directives in your CSS entry (for example `src/app.css`) for the components you installed:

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

### CSS-only component (`wedding-journey`)

`wedding-journey` includes `WeddingJourney.tsx`, `WeddingJourneyScene.ts`, `WeddingJourneyArtwork.ts`, `wedding-journey.css`, `index.ts`, and `LICENSE`. Import its stylesheet once alongside the component:

```tsx
import "./components/wedding-journey/wedding-journey.css";
import { WeddingJourney } from "./components/wedding-journey";
```

## Existing files, updates, and reproducibility

- FrilAdd refuses to overwrite existing target files. Move or remove older copies before reinstalling.
- SHA-256 digests in `registry.json` verify that fetched bytes match the manifest; they are not a publisher signature.
- For reproducible installs, pin the Registry URL to a commit SHA instead of `main`:

```text
https://raw.githubusercontent.com/FrilLab/frilcraft/<commit-sha>/registry.json
```

## FrilAdd version selection and verification

User-facing commands use `friladd@latest`. The repository's automated CLI integration test (`scripts/check-friladd-add.sh`, run by `.github/workflows/friladd-integration.yml`) pins the verified `friladd@0.2.3` release and installs and builds all registered components in an isolated React project.

After modifying any file referenced in `registry.json`, run:

```bash
npm run registry:sync
npm run test:registry
```
