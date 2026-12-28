import { StaggerGroup } from "frilcraft/interactive/stagger-group";
import { registerComponent } from "../codegen.js";
import { MotionPreview, timingControls, type Timing } from "./motion-preview.js";

const messages = ["Mina shared the brief", "Ellis approved the cover", "Jo scheduled publication"];
type Props = Timing & { order: "first" | "last" | "center"; distance: number; stagger: number };

export const componentDetail = registerComponent<Props>({
  id: "stagger-group",
  componentName: "StaggerGroup",
  defaultProps: { order: "first", distance: 22, stagger: 0.58, duration: 1150, easing: "linear" },
  exampleProps: { children: messages },
  Preview: ({ duration, easing, order, distance, stagger }) => (
    <MotionPreview duration={duration}>
      {(progress) => (
        <div>
          <h3 className="mb-4 text-sm font-semibold">Activity · Issue 12</h3>
          <StaggerGroup {...{ progress, easing, order, distance, stagger }}>
            {messages.map((title, i) => (
              <div className="flex items-center gap-3 rounded-lg border bg-card p-3 shadow-sm" key={title}>
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground text-sm font-medium text-background"
                  aria-hidden="true"
                >
                  {title[0]}
                </span>
                <p className="flex-1 text-sm font-medium">{title}</p>
                <span className="text-xs text-muted-foreground">{[9, 4, 1][i]}m</span>
              </div>
            ))}
          </StaggerGroup>
        </div>
      )}
    </MotionPreview>
  ),
  controls: [
    {
      key: "order",
      label: "Start from",
      kind: "select",
      options: [
        { value: "first", label: "First item" },
        { value: "last", label: "Last item" },
        { value: "center", label: "Center" },
      ],
    },
    { key: "distance", label: "Vertical offset (px)", kind: "number", min: -80, max: 80 },
    { key: "stagger", label: "Stagger", kind: "number", min: 0, max: 0.95, step: 0.05 },
    ...timingControls,
  ],
  sourceSetup: { dependencies: ["cn"], tailwind: true },
  loadSourceFiles: async () => (await import("./stagger-group-source.js")).sourceFiles,
  previewHint: "Try a center-out entrance. The visual sequence leaves the reading order intact.",
});
