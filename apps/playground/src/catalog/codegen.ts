import { createElement } from "react";
import { PACKAGE_NAME } from "../lib/package-release.js";
import type { ComponentDetailDefinition, ComponentDetailRegistration, PlaygroundControl, PlaygroundProps, PlaygroundValue, UsageCodeDefinition } from "./types.js";

export function serializeString(value: string): string {
  return JSON.stringify(value)
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function serializeJsxValue(value: PlaygroundValue): string {
  if (typeof value === "string") return `{${serializeString(value)}}`;
  if (typeof value === "boolean") return `{${value}}`;
  if (typeof value === "number" && Number.isFinite(value)) return `{${String(value)}}`;
  throw new TypeError(`Unsupported JSX property value: ${String(value)}`);
}

/** Generate a usage example from explicit component and prop metadata. */
export function createUsageCode<Props extends { [Key in keyof Props]: PlaygroundValue }>(
  definition: UsageCodeDefinition<Props>,
  props: Props,
): string {
  const usageProps = definition.controls.flatMap((control): [string, PlaygroundValue][] => {
    const value = props[control.key];
    if (value === undefined) return [];
    if (control.toUsageProps) return Object.entries(control.toUsageProps(value));
    if (!control.required && value === definition.defaultProps[control.key]) return [];
    return [[control.key, value]];
  }).map(([name, value]) => `      ${name}=${serializeJsxValue(value)}`);

  const component = usageProps.length === 0
    ? `    <${definition.componentName} />`
    : [`    <${definition.componentName}`, ...usageProps, "    />"].join("\n");
  const imports = [
    `import { ${definition.componentName} } from ${serializeString(definition.importPath)};`,
    ...(definition.cssImportPath ? [`import ${serializeString(definition.cssImportPath)};`] : []),
  ];

  return [
    ...imports,
    "",
    ...(definition.usageNote ? [`// ${definition.usageNote}`, ""] : []),
    "export function Example() {",
    "  return (",
    component,
    "  );",
    "}",
  ].join("\n");
}

export function registerComponent<Props extends { [Key in keyof Props]: PlaygroundValue }>(
  definition: ComponentDetailDefinition<Props>,
): ComponentDetailRegistration {
  const { id, module = "interactive", componentName, defaultProps, controls, sourceSetup, usageNote } = definition;
  const packagePath = `${PACKAGE_NAME}/${module}/${id}`;
  const sourcePath = `./components/${id}`;
  return {
    defaultProps,
    controls: controls as unknown as readonly PlaygroundControl[],
    previewHint: definition.previewHint,
    loadSourceFiles: definition.loadSourceFiles,
    sourceSetup,
    render: (props, callbacks) => createElement(definition.Preview, { ...(props as Props), ...callbacks }),
    generateUsageCode: (props, target) => createUsageCode({
      componentName,
      importPath: target === "package" ? packagePath : sourcePath,
      cssImportPath: target === "package"
        ? `${packagePath}.css`
        : sourceSetup.stylesheet && `${sourcePath}/${sourceSetup.stylesheet}`,
      defaultProps,
      controls,
      usageNote,
    }, props as Props),
  };
}
