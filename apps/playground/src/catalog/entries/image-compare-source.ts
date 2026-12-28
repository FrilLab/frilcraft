import componentSource from "../../../../../packages/frilcraft/src/interactive/image-compare/ImageCompare.tsx?raw";
import componentIndexSource from "../../../../../packages/frilcraft/src/interactive/image-compare/index.ts?raw";
import licenseText from "../../../../../LICENSE?raw";
import type { SourceFile } from "../types.js";

export const sourceFiles: readonly SourceFile[] = [
  { path: "ImageCompare.tsx", content: componentSource },
  { path: "index.ts", content: componentIndexSource },
  { path: "LICENSE", content: licenseText },
];
