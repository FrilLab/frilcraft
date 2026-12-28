import { FocusZoom } from "frilcraft/interactive/focus-zoom";
import { registerComponent } from "../codegen.js";
import { MotionPreview, timingControls, type Timing } from "./motion-preview.js";

const stops = [
  [72, 200, "Pier"],
  [168, 144, "Park"],
  [260, 144, "Museum"],
  [338, 86, "Central"],
  [420, 86, "East"],
] as const;

function TransitMap() {
  return (
    <svg
      viewBox="0 0 480 270"
      className="block w-full bg-[#f2efe6] text-[#252f36]"
      role="img"
      aria-label="Two rail lines intersect at Central between Museum and East"
    >
      <g stroke="#fff" strokeWidth="5">
        {Array.from({ length: 15 }, (_, i) => (
          <path key={i} d={`M${i * 42 - 110} 0l110 270`} />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M0 ${i * 42}l480 -90`} />
        ))}
      </g>
      <path d="M-20 72Q110 40 179 115T335 180T520 266" strokeWidth="28" stroke="#bdd9e1" fill="none" />
      <g fill="none" strokeWidth="8" strokeLinejoin="round">
        <path d="M-10 200H112L168 144H280L338 86H500" stroke="#14789c" />
        <path d="M228 -12V38L276 86H338V203L403 268V290" stroke="#b68021" />
      </g>
      {stops.map(([x, y, title]) => (
        <g key={title}>
          <circle
            cx={x}
            cy={y}
            r={title === "Central" ? 10 : 6}
            stroke="currentColor"
            strokeWidth="3"
            fill="white"
          />
          <text
            x={x}
            y={y - 18}
            fontSize="16"
            fontWeight="700"
            textAnchor="middle"
            fill="currentColor"
            stroke="#f2efe6"
            strokeWidth="4"
            paintOrder="stroke"
          >
            {title}
          </text>
        </g>
      ))}
    </svg>
  );
}

type Props = Timing & { zoom: number; interactive: boolean };
const defaultFocus = { x: 0.7, y: 0.32 };
export const componentDetail = registerComponent<Props>({
  id: "focus-zoom",
  componentName: "FocusZoom",
  defaultProps: { zoom: 2.3, interactive: true, duration: 1600, easing: "ease-in-out" },
  exampleProps: { children: "Your map or product view", defaultFocus },
  Preview: ({ duration, easing, zoom, interactive }) => (
    <MotionPreview duration={duration}>
      {(progress) => (
        <div>
          <h3 className="mb-3 text-sm font-semibold">Blue line · Transfer at Central</h3>
          <FocusZoom
            className="rounded-lg"
            {...{ progress, easing, zoom, interactive, defaultFocus }}
            label="Pan rail map"
          >
            <TransitMap />
          </FocusZoom>
        </div>
      )}
    </MotionPreview>
  ),
  controls: [
    { key: "zoom", label: "Zoom factor", kind: "number", min: 1, max: 6, step: 0.1, required: true },
    { key: "interactive", label: "Allow panning", kind: "boolean", required: true },
    ...timingControls,
  ],
  timeline: ({ duration }) => ({ duration, loop: false }),
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  loadSourceFiles: async () => (await import("./focus-zoom-source.js")).sourceFiles,
  usageNote: "Replace children with your own non-interactive illustration.",
  previewHint:
    "Pan the enlarged map by dragging or using the arrow keys. Hold Shift for larger steps. Home restores Central.",
});
