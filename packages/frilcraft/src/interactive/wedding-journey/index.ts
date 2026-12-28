"use client";

import { createElement } from "react";
import { WeddingJourney as WeddingJourneyImplementation } from "./WeddingJourney.js";
import type { WeddingJourneyArtwork, WeddingJourneyProps } from "./WeddingJourney.js";
import { weddingJourneyArtwork } from "./WeddingJourneyArtwork.js";

export type {
  WeddingJourneyArtwork,
  WeddingJourneyLocale,
  WeddingJourneyProps,
} from "./WeddingJourney.js";

export const DEFAULT_WEDDING_JOURNEY_ARTWORK: WeddingJourneyArtwork = weddingJourneyArtwork;

export function WeddingJourney(props: WeddingJourneyProps) {
  return createElement(WeddingJourneyImplementation, {
    ...props,
    artwork: { ...DEFAULT_WEDDING_JOURNEY_ARTWORK, ...props.artwork },
  });
}
