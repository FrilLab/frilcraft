# Adding a component

This guide describes FrilCraft's React-first component workflow. Component implementations live in `packages/frilcraft/src/<module>/<id>/` (`interactive`, or `motion` for components that move any content); the Playground previews those files and exposes their real source for copying. Gallery metadata stays lightweight and detail modules and raw source chunks load only on demand.

## 1. Implement the React component

Create `packages/frilcraft/src/interactive/<id>/` with a `"use client"` React 19 and TypeScript implementation, an `index.ts` barrel, focused tests, and a separate stylesheet only when the component's mechanics remain clearer in CSS:

```text
packages/frilcraft/src/interactive/<id>/
  ComponentName.tsx
  index.ts
  ComponentName.test.tsx
```

Use static Tailwind CSS v4 utilities for DOM layout, spacing, typography, colors, and states, and add a `data-component="<id>"` attribute on the root element so `packages/frilcraft/scripts/build-css.mjs` can emit a scoped CSS file for projects without Tailwind. Import `cn` directly from `cn` when conditional classes or consumer overrides need Tailwind-aware merging. Use CSS custom properties for runtime caller values such as colors or positions. React owns markup and lifecycle; use native browser APIs for interaction and clean up timers, observers, and listeners on unmount. DOM components must not depend on Three.js, Canvas, Stage, the Playground, Radix, analytics, or remote services.

The Playground's locally owned shadcn/ui controls live under `apps/playground/src/components/ui/`. Do not import those controls, aliases, theme files, or Radix dependencies into `packages/frilcraft`.

## 2. Register package build entries and CSS exports

1. Re-export the component and its prop types from `packages/frilcraft/src/interactive/index.ts` and `packages/frilcraft/src/index.ts`.
2. Add explicit exports (`./interactive/<id>` and `./interactive/<id>.css`) in `packages/frilcraft/package.json`.
3. Add the entry to `packages/frilcraft/vite.config.ts` and declaration inputs to `packages/frilcraft/tsconfig.build.json`.
4. Add the component to `packages/frilcraft/scripts/build-css.mjs` (in `tailwindComponents` for Tailwind-authored components, or copy its dedicated CSS file). Keep `packages/frilcraft/LICENSE` identical to the root `LICENSE`.
5. Keep React external as a `peerDependency` and declare runtime imports (`cn`) in `dependencies`. Tailwind CSS and `@tailwindcss/vite` belong to consumer build tooling, not component runtime dependencies.

For a Motion component, keep the files flat in `packages/frilcraft/src/motion/`, add an `<id>-entry.ts` that lists its public exports, and skip the CSS steps. Its Registry item must list every file it imports and map the entry to `index.ts`. Motion must not import `cn`, a stylesheet, artwork, or an interactive component. Anything that changes over time must also accept a `time` or `progress`, and must render the same result for the same value.

## 3. Add the lazy Playground entry, source chunk, and metadata

Create two files under `apps/playground/src/catalog/entries/`:

- `<id>.tsx` — Implementation import from `frilcraft/interactive/<id>`, default props, controls, preview wrapper, `sourceSetup`, and `loadSourceFiles: async () => (await import("./<id>-source.js")).sourceFiles`.
- `<id>-source.ts` — Vite `?raw` imports of the canonical source files under `packages/frilcraft/src/interactive/<id>/` and root `LICENSE`. Splitting raw source text into its own dynamic module keeps the detail preview chunk small.

Register one metadata object in `apps/playground/src/catalog/index.ts` with a static preview asset under `apps/playground/public/previews/` (relative path, no leading `/`, so it resolves under `/frilcraft/` on GitHub Pages):

```tsx
{
  id: "sample-card",
  name: "Sample Card",
  description: "A reusable React card.",
  category: "interaction",
  tags: ["click", "reveal"],
  badges: ["React", "Tailwind"],
  installable: true,
  previewImage: "previews/sample-card.svg",
  load: async () => (await import("./entries/sample-card.js")).componentDetail,
}
```

`motionImage` is an optional animated SVG for the gallery card. Put its animation inside `@media (prefers-reduced-motion: no-preference)`.

In the detail entry, set `when` on a control that matters only for some values. For a component with a `time` property, set `timeline` and wrap the preview in `PlaybackStage`; the page then adds timeline and video-frame examples. Do not add playback controls to components without a timeline.

`category` is one primary classification from `catalog/metadata.ts`; `tags` are curated semantic filters using AND matching; `badges` are noninteractive technology labels. Add an implementation marker for the new component to `apps/playground/scripts/verify-production-bundle.mjs`.

## 4. Register the FrilAdd source files

For installable components, add canonical source files (`packages/frilcraft/src/interactive/<id>/...`), consumer targets, and `LICENSE` to root `registry.json` using the FrilAdd Registry Manifest v1 schema. Keep the item ID aligned with the Playground catalog entry.

After editing Registry-listed source files or file lists, run:

```bash
npm run registry:sync
npm run test:registry
```

`registry:sync` updates only SHA-256 digests; `test:registry` is read-only and verifies hashes, paths, IDs, targets, and installable Playground catalog parity.

## 5. Validate independent consumption and Pages output

- Add focused unit tests covering defaults, user interaction (pointer, touch, keyboard), accessibility, reduced motion, overrides, error fallbacks, and StrictMode cleanup.
- Add the component to `tests/consumers/react-vite/` (built package with Tailwind CSS v4), `tests/consumers/source-vite/build.mjs` (copied Registry source), `tests/consumers/pack-consumer/verify-pack.mjs` (`npm pack` tarball without Tailwind + Next.js client boundary), and `scripts/check-friladd-add.sh`.
- Add component API documentation under `docs/components/<id>.md` and update `README.md`.

Run all checks from the repository root:

```bash
npm ci
npm run check
```

The end-to-end FrilAdd CLI integration test (`bash scripts/check-friladd-add.sh`) stays pinned to `friladd@0.2.3`; user-facing commands remain on `friladd@latest`.
