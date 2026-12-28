import type { ComponentCatalogEntry } from "./types.js";

/** Lightweight metadata used by the gallery and route lookup. */
export const componentCatalog: readonly ComponentCatalogEntry[] = [
  {
    id: "envelope-reveal",
    name: "Envelope Reveal",
    description: "An invitation letter that unfolds with a soft, paper-like motion.",
    category: "interaction",
    tags: ["reveal", "invitation", "animation", "click"],
    badges: ["React", "Tailwind"],
    installable: true,
    previewImage: "previews/envelope-reveal.svg",
    load: async () => (await import("./entries/envelope-reveal.js")).componentDetail,
  },
  {
    id: "wedding-journey",
    name: "Wedding Journey",
    description: "Walk through an illustrated garden and open a real invitation when you meet the couple.",
    category: "interaction",
    tags: ["invitation", "animation"],
    badges: ["React", "CSS"],
    installable: true,
    previewImage: "previews/wedding-journey.webp",
    load: async () => (await import("./entries/wedding-journey.js")).componentDetail,
  },
  {
    id: "image-compare",
    name: "Image Compare",
    description: "Drag a divider to compare two versions of an image.",
    category: "gallery",
    tags: ["comparison", "drag"],
    badges: ["React", "Tailwind"],
    installable: true,
    previewImage: "previews/image-compare.svg",
    load: async () => (await import("./entries/image-compare.js")).componentDetail,
  },
  {
    id: "flip-card",
    name: "Flip Card",
    description: "A two-sided card that turns by click, touch, or keyboard.",
    category: "interaction",
    tags: ["card", "reveal", "animation", "click"],
    badges: ["React", "Tailwind"],
    installable: true,
    previewImage: "previews/flip-card.svg",
    load: async () => (await import("./entries/flip-card.js")).componentDetail,
  },
  {
    id: "balance-scale",
    name: "Balance Scale",
    description: "Weigh two options on a scale that tips toward the heavier side.",
    category: "interaction",
    tags: ["comparison", "animation"],
    badges: ["React", "Tailwind"],
    installable: true,
    previewImage: "previews/balance-scale.svg",
    load: async () => (await import("./entries/balance-scale.js")).componentDetail,
  },
];

export type { ComponentCategory, ComponentTag } from "./metadata.js";
export type {
  ComponentCatalogEntry,
  ComponentDetailRegistration,
  PlaygroundControl,
  PlaygroundProps,
  PlaygroundValue,
  SourceFile,
  UsageTarget,
} from "./types.js";
