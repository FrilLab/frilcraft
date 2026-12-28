import componentSource from "../../../../../packages/frilcraft/src/interactive/flip-card/FlipCard.tsx?raw";
import componentIndexSource from "../../../../../packages/frilcraft/src/interactive/flip-card/index.ts?raw";
import licenseText from "../../../../../LICENSE?raw";
import type { SourceFile } from "../types.js";

export const sourceFiles: readonly SourceFile[] = [
  { path: "FlipCard.tsx", content: componentSource },
  { path: "index.ts", content: componentIndexSource },
  { path: "LICENSE", content: licenseText },
];
