import { CueTrack } from "frilcraft/interactive/cue-track";
import { registerComponent } from "../codegen.js";
import { MotionPreview } from "./motion-preview.js";

const cues = [
  { text: "Light", startMs: 0, endMs: 510 },
  { text: "from the sun", startMs: 510, endMs: 1380 },
  { text: "takes about", startMs: 1550, endMs: 2300 },
  { text: "eight minutes", startMs: 2300, endMs: 3490 },
  { text: "to reach", startMs: 3630, endMs: 4140 },
  { text: "Earth.", startMs: 4140, endMs: 4800 },
];
const duration = cues[cues.length - 1].endMs;
type Props = { color: string };
export const componentDetail = registerComponent<Props>({
  id: "cue-track",
  componentName: "CueTrack",
  defaultProps: { color: "#cb9029" },
  exampleProps: { cues },
  Preview: ({ color }) => (
    <MotionPreview duration={duration}>
      {(progress, seek) => (
        <div>
          <div className="mb-6 flex items-center gap-3 text-xs font-semibold tracking-widest uppercase">
            <span aria-hidden="true" className="size-4 rounded-full bg-[#cb9029]" />
            Astronomy · Lesson 01
          </div>
          <CueTrack
            className="text-2xl font-semibold leading-tight tracking-tight sm:text-4xl"
            {...{ progress, cues, color }}
            onSeek={(ms) => seek(ms / duration)}
          />
        </div>
      )}
    </MotionPreview>
  ),
  controls: [{ key: "color", label: "Underline", kind: "color", required: true }],
  timeline: () => ({ duration, loop: false }),
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  loadSourceFiles: async () => (await import("./cue-track-source.js")).sourceFiles,
  usageNote: "Set startMs and endMs to match your narration. Use progress to sync to a player.",
  previewHint: "Select a phrase to pause at its start. The timing comes from the cue timestamps.",
});
