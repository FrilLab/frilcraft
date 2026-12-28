import animateSource from "../../../../../packages/frilcraft/src/motion/Animate.tsx?raw";
import animateIndexSource from "../../../../../packages/frilcraft/src/motion/animate-entry.ts?raw";
import timingSource from "../../../../../packages/frilcraft/src/motion/timing.ts?raw";
import playbackSource from "../../../../../packages/frilcraft/src/motion/usePlayback.ts?raw";
import licenseText from "../../../../../LICENSE?raw";
import type { SourceFile } from "../types.js";

export const sourceFiles: readonly SourceFile[] = [
  { path: "Animate.tsx", content: animateSource },
  { path: "timing.ts", content: timingSource },
  { path: "usePlayback.ts", content: playbackSource },
  { path: "index.ts", content: animateIndexSource },
  { path: "LICENSE", content: licenseText },
];
