import { useSyncExternalStore } from "react";
import landscape from "./assets/garden-landscape.webp?url&no-inline";
import portrait from "./assets/garden-portrait.webp?url&no-inline";
import guestWalkCycle from "./assets/guest-walk-cycle.webp?url&no-inline";
import couple from "./assets/couple.webp?url&no-inline";
import foreground from "./assets/foreground-blooms.webp?url&no-inline";
import { WeddingJourney as WeddingJourneyImplementation } from "./WeddingJourney.js";
import type { WeddingJourneyArtwork, WeddingJourneyProps } from "./WeddingJourney.js";

export type {
  WeddingJourneyArtwork,
  WeddingJourneyLocale,
  WeddingJourneyProps,
} from "./WeddingJourney.js";

// Import the files instead of writing `new URL(..., import.meta.url)`. Vite wraps that
// form in a second URL, which Next.js then resolves to a `file:` address.
export const DEFAULT_WEDDING_JOURNEY_ARTWORK: WeddingJourneyArtwork = {
  landscape,
  portrait,
  guestWalkCycle,
  couple,
  foreground,
};

const subscribe = () => () => {};
const getClientArtwork = () => DEFAULT_WEDDING_JOURNEY_ARTWORK;
// A server that runs this package without bundling it resolves the artwork to `file:`
// paths, and hydration does not correct them. Leave it out of the server HTML.
const getServerArtwork = () => undefined;

export function WeddingJourney(props: WeddingJourneyProps) {
  const defaultArtwork = useSyncExternalStore<WeddingJourneyArtwork | undefined>(subscribe, getClientArtwork, getServerArtwork);
  return (
    <WeddingJourneyImplementation
      {...props}
      artwork={{ ...defaultArtwork, ...props.artwork }}
    />
  );
}
