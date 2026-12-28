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

`pages/ComponentGallery.tsx` renders static preview artwork under `apps/playground/public/previews/`. On production builds (`npm run build:playground`):

1. `vite build` builds with `base: "/frilcraft/"` and emits `.vite/manifest.json`.
2. `apps/playground/scripts/prerender-routes.mjs` writes static `index.html` files for `/components/<id>/` and `404.html` so GitHub Pages direct links and page refreshes work without SPA fallback rules.
3. `apps/playground/scripts/verify-production-bundle.mjs` checks that initial Gallery JS stays under budget, contains no component implementations, raw source text, embedded artwork, or 3D runtime, and that each detail module and raw source module stays in its own dynamic chunk.
4. `apps/playground/scripts/verify-pages.mjs` serves `dist/` under `/frilcraft/` with GitHub Pages routing rules and verifies all routes, titles, and assets.

The Playground uses Neutral light/dark FrilLab design tokens (`apps/playground/src/styles.css`), Fril Blue (`#1186CE`) and Fril Yellow (`#FFCD49`) accents, Lucide icons, and locally owned shadcn/ui New York controls under `apps/playground/src/components/ui/`. None of those UI modules or Radix dependencies are imported by `packages/frilcraft`.

## Distribution flows

```text
packages/frilcraft (canonical source under src/interactive/)
  |
  +--> registry.json --> FrilAdd CLI --> Consumer React project (copied source)
  |
  +--> packages/frilcraft/dist/ --> frilcraft npm tarball (pre-release / unpublished)
         +-- ES modules with "use client" directive (".", "./interactive", "./interactive/<id>")
         +-- Scoped component stylesheets (styles.css, interactive.css, interactive/<id>.css) + css.d.ts
         +-- TypeScript declarations (dist/types/**)
         +-- Bundled Wedding Journey WebP artwork
```

## Main directories

- `packages/frilcraft/` — Reusable React 19 components (`src/interactive/`), future rendering contracts (`src/core/`), Vite library build, scoped CSS generator (`scripts/build-css.mjs`), and declaration build.
- `apps/playground/` — Vite + React Playground (`pages/`, `components/`, `catalog/`, `lib/`, `styles.css`), route prerenderer, bundle verifier, and Pages verifier.
- `tests/consumers/react-vite/` — Built-package consumer using Tailwind CSS v4 `@source`.
- `tests/consumers/source-vite/` — Isolated copied-source consumer verifying all Registry items without the workspace package.
- `tests/consumers/pack-consumer/` — `npm pack` tarball verification covering non-Tailwind builds, `frilcraft/interactive` tree-shaking, subpath asset isolation, and Next.js App Router client boundaries.
- `scripts/` — FrilAdd Registry hash sync, read-only verifier, and end-to-end `friladd@0.2.3` CLI integration test.
- `.github/workflows/` — CI (`ci.yml`), GitHub Pages build/deploy (`pages.yml`), FrilAdd integration (`friladd-integration.yml`), and manual npm release (`release.yml`).

## Rendering contracts

DOM components do not need a Stage or Canvas. Future-facing GPU contracts remain type-only in `packages/frilcraft/src/core/` and [Rendering Foundations](rendering-foundations.md); no Three.js, R3F, or Drei runtime is installed.

## Motion source layout

The components in `src/interactive/motion/` share a sibling `playback.ts` in the workspace and built package. Registry v1 requires distinct target paths. Each motion item therefore maps its component to `src/components/<id>/index.tsx` and copies the same playback source beside it. This preserves relative imports, avoids overwrite conflicts and lets each copy evolve independently. The Playground source panel uses these same destination names. The timeline controls live in the lazy detail entries. Controlled children do not start additional animation clocks.
