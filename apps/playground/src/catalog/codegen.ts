import { createElement } from "react";
import { PACKAGE_NAME } from "../lib/package-release.js";
import type { ComponentDetailDefinition, ComponentDetailRegistration, PlaygroundControl, PlaygroundProps, PlaygroundValue, UsageCodeDefinition, UsageExample, UsageTarget } from "./types.js";

function serializeJson(value: unknown, indent?: number): string {
  return JSON.stringify(value, null, indent)
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function serializeString(value: string): string {
  return serializeJson(value);
}

function serializeJsxValue(value: PlaygroundValue): string {
  if (typeof value === "string") return `{${serializeString(value)}}`;
  if (typeof value === "boolean") return `{${value}}`;
  if (typeof value === "number" && Number.isFinite(value)) return `{${String(value)}}`;
  throw new TypeError(`Unsupported JSX property value: ${String(value)}`);
}

/** The component's JSX with the properties that differ from its defaults, indented for a function body. */
function createElementCode<Props extends { [Key in keyof Props]: PlaygroundValue }>(
  definition: UsageCodeDefinition<Props>,
  props: Props,
  indent: string,
  extraProps: readonly string[] = [],
): string[] {
  const exampleProps = Object.entries(definition.exampleProps ?? {})
    .map(([name, value]) => `${name}={${serializeJson(value, 2).replace(/\n/g, `\n${indent}  `)}}`);
  const controlProps = definition.controls.flatMap((control): [string, PlaygroundValue][] => {
    const value = props[control.key];
    if (value === undefined || control.when?.(props) === false) return [];
    if (control.toUsageProps) return Object.entries(control.toUsageProps(value));
    if (!control.required && value === definition.defaultProps[control.key]) return [];
    return [[control.key, value]];
  }).map(([name, value]) => `${name}=${serializeJsxValue(value)}`);

  const { componentName } = definition;
  const usageProps = [...exampleProps, ...controlProps, ...extraProps];
  const children = definition.exampleChildren?.(props) ?? [];
  const opening = usageProps.length === 0 ? [`<${componentName}`] : [`<${componentName}`, ...usageProps.map((line) => `  ${line}`)];
  const lines = children.length === 0
    ? usageProps.length === 0 ? [`<${componentName} />`] : [...opening, "/>"]
    : [...(usageProps.length === 0 ? [`<${componentName}>`] : [...opening, ">"]), ...children.map((line) => `  ${line}`), `</${componentName}>`];
  return lines.map((line) => indent + line);
}

function createImports({ componentName, importPath, cssImportPath }: Pick<UsageCodeDefinition, "componentName" | "importPath" | "cssImportPath">, helpers: readonly string[] = []): string[] {
  return [
    `import { ${[componentName, ...helpers].join(", ")} } from ${serializeString(importPath)};`,
    ...(cssImportPath ? [`import ${serializeString(cssImportPath)};`] : []),
  ];
}

/** Generate a usage example from explicit component and prop metadata. */
export function createUsageCode<Props extends { [Key in keyof Props]: PlaygroundValue }>(
  definition: UsageCodeDefinition<Props>,
  props: Props,
): string {
  return [
    ...createImports(definition),
    "",
    ...(definition.usageNote ? [`// ${definition.usageNote}`, ""] : []),
    "export function Example() {",
    "  return (",
    ...createElementCode(definition, props, "    "),
    "  );",
    "}",
  ].join("\n");
}

/** Show the same component driven by a browser clock and by a video frame. */
export function createTimelineExamples<Props extends { [Key in keyof Props]: PlaygroundValue }>(
  definition: UsageCodeDefinition<Props>,
  props: Props,
  { duration, loop }: { readonly duration: number; readonly loop: boolean },
): UsageExample[] {
  return [
    {
      title: "Play, pause, and seek",
      code: [
        ...createImports(definition, ["usePlayback"]),
        "",
        "export function Example() {",
        `  const { time, playing, play, pause } = usePlayback({ duration: ${duration}${loop ? ", loop: true" : ""} });`,
        "",
        "  return (",
        "    <>",
        '      <button type="button" onClick={playing ? pause : play}>{playing ? "Pause" : "Play"}</button>',
        ...createElementCode(definition, props, "      ", ["time={time}"]),
        "    </>",
        "  );",
        "}",
      ].join("\n"),
    },
    {
      title: "Render a video frame",
      code: [
        ...createImports(definition, ["frameToTime"]),
        "",
        "// The same frame always looks the same. In Remotion, pass useCurrentFrame() and fps.",
        "export function Scene({ frame, fps }: { frame: number; fps: number }) {",
        "  return (",
        ...createElementCode(definition, props, "    ", [
          loop ? `time={frameToTime(frame, fps) % ${duration}}` : "time={frameToTime(frame, fps)}",
        ]),
        "  );",
        "}",
      ].join("\n"),
    },
  ];
}

export function registerComponent<Props extends { [Key in keyof Props]: PlaygroundValue }>(
  definition: ComponentDetailDefinition<Props>,
): ComponentDetailRegistration {
  const { id, module = "interactive", componentName, defaultProps, controls, sourceSetup, exampleProps, exampleChildren, timeline, usageNote } = definition;
  const packagePath = `${PACKAGE_NAME}/${module}/${id}`;
  const sourcePath = `./components/${id}`;
  const needsCss = sourceSetup.tailwind || sourceSetup.stylesheet !== undefined;
  const usageDefinition = (target: UsageTarget): UsageCodeDefinition<Props> => ({
    componentName,
    importPath: target === "package" ? packagePath : sourcePath,
    cssImportPath: target === "package"
      ? needsCss ? `${packagePath}.css` : undefined
      : sourceSetup.stylesheet && `${sourcePath}/${sourceSetup.stylesheet}`,
    defaultProps,
    controls,
    exampleProps,
    exampleChildren,
    usageNote,
  });
  return {
    defaultProps,
    controls: controls as unknown as readonly PlaygroundControl[],
    previewHint: definition.previewHint,
    loadSourceFiles: definition.loadSourceFiles,
    sourceSetup,
    render: (props, callbacks) => createElement(definition.Preview, { ...(props as Props), ...callbacks }),
    generateUsageCode: (props, target) => createUsageCode(usageDefinition(target), props as Props),
    generateTimelineExamples: timeline && ((props, target) =>
      createTimelineExamples(usageDefinition(target), props as Props, timeline(props as Props))),
  };
}
