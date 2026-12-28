# Envelope Reveal

An accessible React envelope interaction that opens to reveal a customizable letter. The component is authored in TypeScript with Tailwind CSS v4 utilities, CSS custom properties, and `cn`. It has no animation library, Canvas, Three.js, R3F, Drei, or Playground runtime dependency.

## Preview

Run `npm ci` and `npm run dev` from the repository root, then open <http://localhost:5173/components/envelope-reveal>. The Playground lets you edit text and colors, preview open/close interaction, copy generated usage code, and reset values to defaults.

## Install outside this workspace

`frilcraft` is currently private and unpublished on npm. Install with FrilAdd or open the **Source** tab in the Playground and copy these files into `src/components/envelope-reveal/`:

```text
src/components/envelope-reveal/
  EnvelopeReveal.tsx
  index.ts
  LICENSE
```

Install with FrilAdd after registering the FrilCraft Registry:

```bash
npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --global --default
npx --yes friladd@latest add envelope-reveal
```

Copied source requires React 19, `cn`, and Tailwind CSS v4 with `@tailwindcss/vite`. FrilAdd copies files only; it does not install dependencies or configure Tailwind.

```bash
npm install cn
npm install -D tailwindcss @tailwindcss/vite
```

```ts
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({ plugins: [tailwindcss()] });
```

```css
@import "tailwindcss";
@source "./components/envelope-reveal";
```

```tsx
import "./app.css";
import { EnvelopeReveal } from "./components/envelope-reveal";

export function Invitation() {
  return (
    <EnvelopeReveal
      title="You're invited"
      message="A little something, just for you."
      eyebrow="A LETTER FOR YOU"
      envelopeColor="#d9bda7"
      accentColor="#966d78"
      paperColor="#fffdf8"
    />
  );
}
```

Keep the included `LICENSE` file and its copyright and permission notice with redistributed copies.

## Package usage (workspace / pre-release)

Inside this repository (or once `frilcraft` is published to npm):

```tsx
import { EnvelopeReveal } from "frilcraft/interactive/envelope-reveal";
import "frilcraft/interactive/envelope-reveal.css";

<EnvelopeReveal title="You're invited" />
```

You can also import from the module barrel (`import { EnvelopeReveal } from "frilcraft/interactive"`). The distributed `frilcraft/interactive/envelope-reveal.css` file is compiled and scoped to `[data-component="envelope-reveal"]`, so it renders without Tailwind CSS and does not affect page styles. Tailwind CSS v4 consumers using the built package can alternatively scan `frilcraft/dist` with `@source`.

## Properties

All properties are optional:

- `title`, `message`, and `eyebrow` set the letter content.
- `envelopeColor`, `accentColor`, and `paperColor` set appearance via CSS custom properties.
- `initiallyOpen` sets the starting state (`false` by default).
- `onOpenChange(open)` runs on each open or close toggle.
- `className` merges consumer classes through `cn`.
- `style` applies inline styles to the outer wrapper.

## Accessibility and lifecycle

- Native `<button>` supports pointer, Enter, and Space activation.
- `aria-expanded`, `aria-controls`, and dynamic `aria-label` announce state transitions.
- Revealed letter copy is exposed in a labeled `role="region"` when open; decorative layers are `aria-hidden="true"`.
- Text is rendered as React text and never interpreted as HTML.
- Tailwind `motion-reduce:` variants disable transitions and delays when the user prefers reduced motion.
- Starts with `"use client"` for Next.js App Router compatibility and handles React StrictMode remounts cleanly.
