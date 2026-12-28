import componentSource from "../../../../../packages/frilcraft/src/interactive/step-flow/StepFlow.tsx?raw";
import componentIndexSource from "../../../../../packages/frilcraft/src/interactive/step-flow/index.ts?raw";
import licenseText from "../../../../../LICENSE?raw";
import type { SourceFile } from "../types.js";

export const sourceFiles: readonly SourceFile[] = [
  { path: "StepFlow.tsx", content: componentSource },
  { path: "index.ts", content: componentIndexSource },
  { path: "LICENSE", content: licenseText },
];
