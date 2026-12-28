# Wedding Journey

Wedding Journey is a layered React invitation experience built with CSS and garden illustrations. Guests walk along a curved path using touch, pointer, or keyboard controls, can skip directly to the invitation, and can fold the invitation to start over. It does not use Canvas, a game engine, or an animation runtime.

## Preview

Run `npm ci` and `npm run dev` from the repository root, then open <http://localhost:5173/components/wedding-journey>. The Playground lets you edit couple names, event date and timezone, venue details, and language (`en` or `ko`). The large embedded artwork source module loads only when you open the **Source** tab.

## Install outside this workspace

`frilcraft` is currently private and unpublished on npm. Install with FrilAdd or copy these files from the Playground's **Source** tab into `src/components/wedding-journey/`:

```text
src/components/wedding-journey/
  WeddingJourney.tsx
  WeddingJourneyScene.ts
  index.ts
  wedding-journey.css
  WeddingJourneyArtwork.ts
  LICENSE
```

Install with FrilAdd after registering the FrilCraft Registry:

```bash
npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --global --default
npx --yes friladd@latest add wedding-journey
```

The source `WeddingJourneyArtwork.ts` module embeds the five WebP illustrations as data URLs so copied installations do not depend on FrilCraft-hosted image URLs. Wedding Journey uses its own namespaced `wedding-journey.css` stylesheet and requires only React 19 — no Tailwind CSS or `cn` dependency is needed.

Import the stylesheet once and render the component:

```tsx
import "./components/wedding-journey/wedding-journey.css";
import { WeddingJourney } from "./components/wedding-journey";

export function Invitation() {
  return (
    <WeddingJourney
      names="Jisoo & Minseo"
      invitationTitle="A garden wedding"
      startsAt="2027-05-16T05:00:00.000Z"
      timezone="Asia/Seoul"
      venueName="The Garden Hall"
      venueAddress="Seoul, Korea"
      scheduleHref="#event-schedule"
      mapHref="#event-venues"
      rsvpHref="#event-rsvp"
      galleryHref="#event-gallery"
    />
  );
}
```

## Package usage (workspace / pre-release)

Inside this repository (or once `frilcraft` is published to npm):

```tsx
import { WeddingJourney } from "frilcraft/interactive/wedding-journey";
import "frilcraft/interactive/wedding-journey.css";

<WeddingJourney names="Jisoo & Minseo" scheduleHref="#event-schedule" />
```

The built package bundles the five `.webp` artwork files as static assets via `package-entry.tsx` rather than inlining them as base64 data URLs.

## Properties

All properties are optional:

- `names`, `invitationTitle`, `startsAt`, `timezone`, `venueName`, `venueAddress`, and `heroImage` configure invitation copy and metadata.
- `locale`: `"en"` (default) or `"ko"`.
- `scheduleHref`, `mapHref`, `rsvpHref`, and `galleryHref`: Links to existing page sections.
- `artwork`: Overrides any of the five illustrated layers (`landscape`, `portrait`, `guestWalkCycle`, `couple`, `foreground`).
- `preview`: Constrains viewport height for embedded preview containers.
- `reducedMotion`: Explicitly disables animated walking (also honors `prefers-reduced-motion`).
- `id`: Base HTML ID for anchors and `aria-describedby` (default `"wedding-journey"`).

## Input, accessibility, and lifecycle

- Tap, click, or drag along the garden path, or focus the stage and use Arrow keys / WASD. Up always walks toward the couple and Down walks back; Left and Right follow the curve. The butterfly button walks to the lily pond.
- Skip link jumps straight to the invitation; background artwork errors fall back to the invitation automatically.
- Screen readers receive live progress updates (`role="status"`), focus moves cleanly into the opened invitation and back to the reopen/stage controls, and decorative images are hidden from assistive technology.
- ResizeObserver, IntersectionObserver, keydown/resize listeners, animation frames, and arrival timers are cleaned up on unmount.
- Starts with `"use client"` for Next.js App Router compatibility.
