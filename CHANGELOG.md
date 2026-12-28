# Changelog

## Unreleased

### Added
- Scene Transition, Progress Ring, Focus Zoom and Cue Track with keyboard and pointer examples in the Playground.
- **Motion** (`frilcraft/motion`) with `Animate` and `Stagger`, the `usePlayback` clock, and pure timing functions. It fades, slides, scales, or rotates any content by state, time, or progress, and needs only React.
- Flip Card `progress` property for timelines and video frames.
- Playground playback bar, timeline and video-frame code examples, properties that appear only when they apply, animated gallery artwork on hover or focus, and an Examples page with a product menu, a news card, and a video scene.
- Word Reveal, Metric Counter, Trend Line and Comparison Bars with a shared timeline, independent source installs and [frame-driven examples](docs/components/motion.md).
- **Image Compare** (`image-compare`) component with mouse/touch drag (preserving page scroll), keyboard slider controls, horizontal/vertical orientations, and image error fallback/recovery.
- **Flip Card** (`flip-card`) component with X/Y axis rotation, controlled and uncontrolled state, `inert` accessibility management on hidden faces, interactive-control click guards, and reduced-motion support.
- **Step Flow** (`step-flow`) component with animated SVG connectors, summary pills, vertical and horizontal layouts, and keyboard navigation.
- **Balance Scale** (`balance-scale`) component that weighs two pieces of content and tips toward the heavier side, with level pans, a limited tilt, and reduced-motion support.
- Unified `frilcraft` package exports (`frilcraft`, `frilcraft/interactive`, `frilcraft/interactive/<id>`), scoped CSS exports (`frilcraft/styles.css`, `frilcraft/interactive.css`, `frilcraft/interactive/<id>.css`), CSS side-effect declarations (`css.d.ts`), and `"use client"` directives for Next.js App Router compatibility.
- FrilLab light/dark neutral theme, theme toggle with pre-paint persistence, Lucide icons, interactive property controls with numeric validation, and copyable usage/setup tabs in the Playground.
- Static GitHub Pages build pipeline for `/frilcraft/` with route prerendering (`prerender-routes.mjs`), bundle-split auditing (`verify-production-bundle.mjs`), Pages routing verification (`verify-pages.mjs`), and `.github/workflows/pages.yml`.
- Separated manual npm release workflow (`.github/workflows/release.yml`, `workflow_dispatch` with `dry_run` default).
- Independent `npm pack` consumer validation (`tests/consumers/pack-consumer/verify-pack.mjs`) testing non-Tailwind builds, `frilcraft/interactive` tree-shaking, subpath asset isolation, and Next.js Server Component compatibility, plus unified `npm run check`.
- Component documentation for [Image Compare](docs/components/image-compare.md) and [Flip Card](docs/components/flip-card.md).

### Changed
- Gallery categories are now Motion, Interaction, and Experience. Wedding Journey moved to Experience and Image Compare to Interaction. Package paths did not change. Links with `?category=gallery` now show every component.
- Restructured the library workspace from `packages/interactive` (`@frillab/interactive`) to `packages/frilcraft` (`frilcraft`) with components organized under `src/interactive/` and exported under `frilcraft/interactive`.
- Reorganized `apps/playground/src/` into `pages/`, `components/`, `catalog/`, `lib/`, and `styles.css`, and removed the unused custom `?sourceText` Vite plugin in favor of standard Vite `?raw` imports.
- Extracted `WeddingJourneyScene.ts` path/projection geometry from `WeddingJourney.tsx` and bundled Wedding Journey artwork in the package build while keeping embedded data-URL artwork in copied-source/FrilAdd installations.
- Updated `registry.json` and `scripts/check-friladd-add.sh` to cover all four installable components (`envelope-reveal`, `wedding-journey`, `image-compare`, `flip-card`).
- Updated `README.md`, `AGENTS.md`, and contributor documentation to reflect the `frilcraft` package layout, CSS setup options, GitHub Pages setup, and pre-release npm status.

### Fixed
- Envelope Reveal no longer hides the opened letter behind the envelope in Chrome.
- Wedding Journey artwork from the built package loads in Next.js (Turbopack and webpack).
- The Wedding Journey guest stays upright instead of lying sideways where the path runs horizontally.
- The Wedding Journey guest follows the painted path instead of crossing the pond, Up always leads to the couple, and the couple no longer appears twice.
