import componentSource from "../../../../../packages/frilcraft/src/interactive/wedding-journey/WeddingJourney.tsx?raw";
import sceneSource from "../../../../../packages/frilcraft/src/interactive/wedding-journey/WeddingJourneyScene.ts?raw";
import componentIndexSource from "../../../../../packages/frilcraft/src/interactive/wedding-journey/index.ts?raw";
import componentStyles from "../../../../../packages/frilcraft/src/interactive/wedding-journey/wedding-journey.css?raw";
import artworkSource from "../../../../../packages/frilcraft/src/interactive/wedding-journey/WeddingJourneyArtwork.ts?raw";
import licenseText from "../../../../../LICENSE?raw";
import type { SourceFile } from "../types.js";

export const sourceFiles: readonly SourceFile[] = [
  { path: "WeddingJourney.tsx", content: componentSource },
  { path: "WeddingJourneyScene.ts", content: sceneSource },
  { path: "index.ts", content: componentIndexSource },
  { path: "wedding-journey.css", content: componentStyles },
  { path: "WeddingJourneyArtwork.ts", content: artworkSource },
  { path: "LICENSE", content: licenseText },
];
