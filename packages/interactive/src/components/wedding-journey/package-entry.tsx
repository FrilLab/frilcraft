import { WeddingJourney as WeddingJourneyImplementation } from "./WeddingJourney.js";
import type { WeddingJourneyArtwork, WeddingJourneyProps } from "./WeddingJourney.js";

export type {
  WeddingJourneyArtwork,
  WeddingJourneyLocale,
  WeddingJourneyProps,
} from "./WeddingJourney.js";

export const DEFAULT_WEDDING_JOURNEY_ARTWORK: WeddingJourneyArtwork = {
  landscape: new URL("./assets/garden-landscape.webp?no-inline", import.meta.url).href,
  portrait: new URL("./assets/garden-portrait.webp?no-inline", import.meta.url).href,
  guestWalkCycle: new URL("./assets/guest-walk-cycle.webp?no-inline", import.meta.url).href,
  couple: new URL("./assets/couple.webp?no-inline", import.meta.url).href,
  foreground: new URL("./assets/foreground-blooms.webp?no-inline", import.meta.url).href,
};

export function WeddingJourney(props: WeddingJourneyProps) {
  return (
    <WeddingJourneyImplementation
      {...props}
      artwork={{ ...DEFAULT_WEDDING_JOURNEY_ARTWORK, ...props.artwork }}
    />
  );
}
