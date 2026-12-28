import { EnvelopeReveal } from "frilcraft/interactive/envelope-reveal";
import type { EnvelopeRevealProps } from "frilcraft/interactive/envelope-reveal";
import { registerComponent } from "../codegen.js";

type EnvelopeRevealPlaygroundProps = Pick<
  Required<EnvelopeRevealProps>,
  "title" | "message" | "eyebrow" | "envelopeColor" | "accentColor" | "paperColor"
>;

const envelopeRevealDefaults: EnvelopeRevealPlaygroundProps = {
  title: "You're invited",
  message: "A little something, just for you.",
  eyebrow: "A LETTER FOR YOU",
  envelopeColor: "#d9bda7",
  accentColor: "#966d78",
  paperColor: "#fffdf8",
};

export const componentDetail = registerComponent<EnvelopeRevealPlaygroundProps>({
  id: "envelope-reveal",
  componentName: "EnvelopeReveal",
  Preview: EnvelopeReveal,
  defaultProps: envelopeRevealDefaults,
  controls: [
    { key: "title", label: "Title", description: "The main line printed on the revealed letter.", kind: "text" },
    { key: "message", label: "Message", description: "The letter copy shown beneath its title.", kind: "textarea" },
    { key: "eyebrow", label: "Eyebrow text", description: "The small introductory line above the title.", kind: "text" },
    { key: "envelopeColor", label: "Envelope color", description: "The base color used for the envelope and pocket.", kind: "color" },
    { key: "accentColor", label: "Accent color", description: "The accent used on the flap and wax seal.", kind: "color" },
    { key: "paperColor", label: "Paper color", description: "The background color of the letter.", kind: "color" },
  ],
  loadSourceFiles: async () => (await import("./envelope-reveal-source.js")).sourceFiles,
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  previewHint: "Click the envelope, or focus it and press Enter, to open and close the letter.",
});
