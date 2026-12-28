# FrilCraft Project Map

This document describes the implemented source, Playground, package, and distribution flow.

## Runtime flow

```text
Browser
  |
  v
Playground App (Vite static build, /frilcraft/ base on GitHub Pages)
  |
  +-- Gallery (pages/ComponentGallery.tsx)
  |     |
  |     +-- Lightweight catalog metadata + static preview artwork
  |
  +-- Component Detail (pages/ComponentDetail.tsx)
        |
        +-- Lazy-loaded component detail chunk (catalog/entries/<id>.tsx)
        |       +-- Reusable package component (frilcraft/interactive/<id>)
        |       +-- Property controls + live JSX usage generator
        |       +-- FrilAdd & npm setup guides
        |
        +-- Lazy-loaded raw source chunk (catalog/entries/<id>-source.ts, loaded only on Source tab)
```

`apps/playground/src/catalog/index.ts` lists metadata and dynamic detail loaders for all registered components. `catalog/metadata.ts` centralizes category labels and curated semantic tags; `catalog/filter.ts` drives in-memory search, category/tag AND filtering, and URL query state without loading component code.

Categories separate Motion, Interaction, and Experience. A detail entry can also hold a playback bar (`components/PlaybackControls.tsx`), which uses the public `usePlayback` hook.

`pages/ExamplesPage.tsx` loads `src/examples/` on demand at `/examples/`. The examples import only public package entries, and the page shows their real source with copied-source import paths.

`pages/ComponentGallery.tsx` renders static preview artwork under `apps/playground/public/previews/`. A card with a `motionImage` shows that animated SVG only while it has a pointer or focus, and never with reduced motion. On production builds (`npm run build:playground`):

1. `vite build` builds with `base: "/frilcraft/"` and emits `.vite/manifest.json`.
2. `apps/playground/scripts/prerender-routes.mjs` writes static `index.html` files for `/components/<id>/`, `/examples/`, and `404.html` so GitHub Pages direct links and page refreshes work without SPA fallback rules.
3. `apps/playground/scripts/verify-production-bundle.mjs` checks that initial Gallery JS stays under budget, contains no component implementations, raw source text, embedded artwork, or 3D runtime, and that each detail module and raw source module stays in its own dynamic chunk.
4. `apps/playground/scripts/verify-pages.mjs` serves `dist/` under `/frilcraft/` with GitHub Pages routing rules and verifies all routes, titles, and assets.

The Playground uses Neutral light/dark FrilLab design tokens (`apps/playground/src/styles.css`), Fril Blue (`#1186CE`) and Fril Yellow (`#FFCD49`) accents, Lucide icons, and locally owned shadcn/ui New York controls under `apps/playground/src/components/ui/`. None of those UI modules or Radix dependencies are imported by `packages/frilcraft`.

## Motion layers

```text
timing.ts        pure functions: easing, progress, and inline styles for one moment
usePlayback.ts   browser clock (requestAnimationFrame) and reduced-motion state
Animate.tsx      one element: CSS transition for `show`, exact style for `time` or `progress`
Stagger.tsx      a group of Animate elements with offset times
```

Each layer imports only the ones above it. Nothing in `src/motion/` imports `cn`, a stylesheet, artwork, or an interactive component. `animate-entry.ts` and `stagger-entry.ts` are the package entries and become `index.ts` in a source copy. The `stagger` Registry item includes Animate, because a Registry item cannot depend on another.

## Distribution flows

```text
packages/frilcraft (canonical source under src/motion/ and src/interactive/)
  |
  +--> registry.json --> FrilAdd CLI --> Consumer React project (copied source)
  |
  +--> packages/frilcraft/dist/ --> frilcraft npm tarball (pre-release / unpublished)
         +-- ES modules with "use client" directive (".", "./motion", "./motion/<id>", "./interactive", "./interactive/<id>")
         +-- Scoped component stylesheets (styles.css, interactive.css, interactive/<id>.css) + css.d.ts
         +-- TypeScript declarations (dist/types/**)
         +-- Bundled Wedding Journey WebP artwork
```

## Main directories

- `packages/frilcraft/` — Motion (`src/motion/`), interactive React 19 components (`src/interactive/`), future rendering contracts (`src/core/`), Vite library build, scoped CSS generator (`scripts/build-css.mjs`), and declaration build.
- `apps/playground/` — Vite + React Playground (`pages/`, `components/`, `catalog/`, `lib/`, `styles.css`), route prerenderer, bundle verifier, and Pages verifier.
- `tests/consumers/react-vite/` — Built-package consumer using Tailwind CSS v4 `@source`.
- `tests/consumers/source-vite/` — Isolated copied-source consumer verifying all Registry items without the workspace package.
- `tests/consumers/pack-consumer/` — `npm pack` tarball verification covering non-Tailwind builds, `frilcraft/interactive` tree-shaking, subpath asset isolation, and Next.js App Router client boundaries.
- `scripts/` — FrilAdd Registry hash sync, read-only verifier, and end-to-end `friladd@0.2.3` CLI integration test.
- `.github/workflows/` — CI (`ci.yml`), GitHub Pages build/deploy (`pages.yml`), FrilAdd integration (`friladd-integration.yml`), and manual npm release (`release.yml`).

## Rendering contracts

DOM components do not need a Stage or Canvas. Future-facing GPU contracts remain type-only in `packages/frilcraft/src/core/` and [Rendering Foundations](rendering-foundations.md); no Three.js, R3F, or Drei runtime is installed.

## Motion source layout

The components in `src/interactive/motion/` use a sibling `playback.ts` re-export of `src/motion/timeline.ts`, which coordinates visibility with the shared Motion clock. Registry v1 requires distinct target paths. Each motion item therefore maps its component to `src/components/<id>/index.tsx` and copies the timeline as `playback.ts` alongside `timing.ts` and `usePlayback.ts`. This preserves relative imports, avoids overwrite conflicts and lets each copy evolve independently. The Playground source panel uses these same destination names. The timeline controls live in the lazy detail entries. Controlled children do not start additional animation clocks.
