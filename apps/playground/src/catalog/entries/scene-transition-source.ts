import component from "../../../../../packages/frilcraft/src/interactive/motion/SceneTransition.tsx?raw";
import playback from "../../../../../packages/frilcraft/src/motion/timeline.ts?raw";
import timing from "../../../../../packages/frilcraft/src/motion/timing.ts?raw";
import clock from "../../../../../packages/frilcraft/src/motion/usePlayback.ts?raw";
import license from "../../../../../LICENSE?raw";
import type { SourceFile } from "../types.js";

export const sourceFiles: readonly SourceFile[] = [
  { path: "index.tsx", content: component },
  { path: "playback.ts", content: playback },
  { path: "timing.ts", content: timing },
  { path: "usePlayback.ts", content: clock },
  { path: "LICENSE", content: license },
];
