# Step Flow

An accessible React multi-step flow component with animated SVG path connectors, synchronized summary pills, and keyboard navigation. Styled with Tailwind CSS v4 utilities and `cn`, with a scoped CSS export for projects without Tailwind.

## Preview

Run `npm ci` and `npm run dev` from the repository root, then open <http://localhost:5173/components/step-flow>. The Playground lets you switch orientation, change the active step, toggle summary pills, and adjust the accent color in sync with clicks on the preview.

## Install outside this workspace

`frilcraft` is currently private and unpublished on npm. Install the component source with FrilAdd or copy it from the Playground's **Source** tab into `src/components/step-flow/`:

```text
src/components/step-flow/
  StepFlow.tsx
  index.ts
  LICENSE
```

Install with FrilAdd after registering the FrilCraft Registry:

```bash
npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --global --default
npx --yes friladd@latest add step-flow
```

Install React 19, `cn`, and Tailwind CSS v4 with `@tailwindcss/vite`, and scan the copied folder in your CSS entry:

```css
@import "tailwindcss";
@source "./components/step-flow";
```

```tsx
import { StepFlow } from "./components/step-flow";

const steps = [
  { id: "capture", tag: "Step 01", title: "Capture request", description: "Validate incoming fields.", tone: "info" as const },
  { id: "verify", tag: "Step 02", title: "Verify integrity", description: "Check origin and permissions.", tone: "warning" as const },
  { id: "confirm", tag: "Step 03", title: "Confirm result", description: "Finish through the verified path.", tone: "success" as const },
];

export function WorkflowDiagram() {
  return <StepFlow steps={steps} defaultActiveStep={1} />;
}
```

## Package usage (workspace / pre-release)

Inside this repository (or once `frilcraft` is published to npm):

```tsx
import { StepFlow } from "frilcraft/interactive/step-flow";
import "frilcraft/interactive/step-flow.css";
```

The distributed stylesheet is scoped to `[data-component="step-flow"]` and works in projects without Tailwind CSS.

## Properties

- `steps` (required): Ordered array of `{ id, title, description?, tag?, tone? }` items (`tone`: `"neutral" | "info" | "warning" | "danger" | "success"`).
- `activeStep`: Controlled 0-based active step index; pair with `onActiveStepChange`.
- `defaultActiveStep`: Initial 0-based index for uncontrolled usage (default `0`).
- `onActiveStepChange(index)`: Called when the user selects another step.
- `orientation`: `"vertical"` (default) or `"horizontal"`.
- `showSummary`: Render clickable summary breadcrumb pills above the step cards (default `true`).
- `accentColor`: Default highlight color for neutral steps and connectors (default `"#0284c7"`).
- `ariaLabel`: Accessible region label (default `"Step flow"`).
- `className`, `stepClassName`, `style`: Styling overrides merged via `cn`.

## Accessibility and lifecycle

- Supports pointer clicks and keyboard navigation (`ArrowDown`/`ArrowUp` in vertical mode, `ArrowLeft`/`ArrowRight` in horizontal mode, plus `Home` and `End`).
- Marks the active step with `aria-current="step"` and exposes deterministic state attributes (`data-active-step`, `data-step-state`, `data-connector-active`).
- Clamps out-of-range indices and renders an accessible fallback if `steps` is empty.
- Respects `prefers-reduced-motion` with `motion-reduce:transition-none`.
- Starts with `"use client"` for Next.js App Router compatibility.
