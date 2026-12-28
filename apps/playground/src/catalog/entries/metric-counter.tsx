import { MetricCounter } from "frilcraft/interactive/metric-counter";
import { registerComponent } from "../codegen.js";
import { MotionPreview, timingControls, type Timing } from "./motion-preview.js";

type Props = Timing & {
  from: number;
  to: number;
  decimals: number;
  prefix: string;
  suffix: string;
  locale: string;
};

export const componentDetail = registerComponent<Props>({
  id: "metric-counter",
  componentName: "MetricCounter",
  defaultProps: {
    from: 12850,
    to: 48720,
    decimals: 0,
    prefix: "$",
    suffix: "",
    locale: "en-US",
    duration: 1800,
    easing: "ease-out",
  },
  Preview: ({ duration, easing, from, to, decimals, prefix, suffix, locale }) => (
    <MotionPreview duration={duration}>
      {(progress) => (
        <div className="min-w-0">
          <p className="mb-2 text-sm font-semibold">Monthly recurring revenue</p>
          <MetricCounter
            className="max-w-full text-[clamp(1.75rem,5vw,4rem)] leading-tight font-semibold tracking-tighter [overflow-wrap:anywhere]"
            {...{ progress, easing, from, to, decimals, prefix, suffix, locale }}
          />
          <div className="mt-6 flex h-12 items-end gap-1" aria-hidden="true">
            {[12, 14, 10, 13, 17, 19, 16, 24, 23, 29, 24, 31, 37, 34, 38, 42, 48].map((height, i) => (
              <span key={i} className="flex-1 rounded-sm bg-foreground/20 last:bg-[#2487b0]" style={{ height }} />
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">January – June · Subscription report</p>
        </div>
      )}
    </MotionPreview>
  ),
  controls: [
    { key: "from", label: "Start", kind: "number", required: true },
    { key: "to", label: "Target", kind: "number", required: true },
    { key: "prefix", label: "Prefix", kind: "text", required: true },
    { key: "suffix", label: "Suffix", kind: "text" },
    { key: "decimals", label: "Decimal places", kind: "number", min: 0, max: 6, step: 1 },
    {
      key: "locale",
      label: "Number format",
      kind: "select",
      options: ["en-US", "de-DE", "ko-KR", "en-IN"].map((value) => ({ value, label: value })),
    },
    ...timingControls,
  ],
  timeline: ({ duration }) => ({ duration, loop: false }),
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  loadSourceFiles: async () => (await import("./metric-counter-source.js")).sourceFiles,
  previewHint: "Change the start and target, then replay to see the full count.",
});
