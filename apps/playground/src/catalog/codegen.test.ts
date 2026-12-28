import ts from "typescript-api";
import { describe, expect, it } from "vitest";
import { createUsageCode } from "./codegen.js";
import { componentCatalog } from "./index.js";
import type { UsageCodeDefinition } from "./types.js";

interface SyntheticProps {
  caption?: string;
  count?: number;
  enabled?: boolean;
  optionalNote?: string;
}

const syntheticDefinition: UsageCodeDefinition<SyntheticProps> = {
  componentName: "PosterCard",
  importPath: "@example/poster-card",
  cssImportPath: "@example/poster-card/styles.css",
  defaultProps: {
    caption: "Default caption",
    count: 0,
    enabled: false,
    optionalNote: undefined,
  },
  controls: [
    { key: "caption", label: "Caption", kind: "textarea" },
    { key: "count", label: "Count", kind: "number" },
    { key: "enabled", label: "Enabled", kind: "boolean" },
    { key: "optionalNote", label: "Optional note", kind: "text" },
  ],
};

describe("createUsageCode", () => {
  it("serializes string, number, and boolean props and produces valid TSX", () => {
    const caption = 'A "quoted" path \\ across lines\n한글 🌈';
    const code = createUsageCode(syntheticDefinition, {
      caption,
      count: 4.5,
      enabled: true,
      optionalNote: undefined,
    });

    expect(code).toContain('import { PosterCard } from "@example/poster-card";');
    expect(code).toContain('import "@example/poster-card/styles.css";');
    expect(code).toContain(`<PosterCard\n      caption={${JSON.stringify(caption)}}\n      count={4.5}\n      enabled={true}\n    />`);
    expect(code).not.toContain("optionalNote=");

    const diagnostics = ts.transpileModule(code, {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
      reportDiagnostics: true,
    }).diagnostics;
    expect(diagnostics?.filter(({ category }) => category === ts.DiagnosticCategory.Error)).toHaveLength(0);
  });

  it("omits default and undefined optional properties", () => {
    const code = createUsageCode(syntheticDefinition, {
      caption: "Default caption",
      count: 0,
      enabled: false,
      optionalNote: undefined,
    });

    expect(code).toContain("<PosterCard />");
    expect(code).not.toContain("caption=");
    expect(code).not.toContain("count=");
    expect(code).not.toContain("enabled=");
    expect(code).not.toContain("optionalNote=");
  });

  it("omits the stylesheet import when the component has no separate CSS file", () => {
    const { cssImportPath: _cssImportPath, ...definition } = syntheticDefinition;
    const code = createUsageCode(definition, {
      caption: "Default caption",
      count: 0,
      enabled: false,
      optionalNote: undefined,
    });

    expect(code).toContain('import { PosterCard } from "@example/poster-card";');
    expect(code).not.toContain(".css");
  });

  it("always emits required properties and expands Playground-only choices", () => {
    const code = createUsageCode({
      ...syntheticDefinition,
      controls: [
        { key: "caption", label: "Caption", kind: "text", required: true },
        { key: "count", label: "Preset", kind: "select", options: [], toUsageProps: (value) => ({ width: value, height: 20 }) },
      ],
    }, syntheticDefinition.defaultProps);

    expect(code).toContain('<PosterCard\n      caption={"Default caption"}\n      width={0}\n      height={20}\n    />');
    expect(code).not.toContain("count=");
  });

  it("emits children and leaves out properties that have no effect", () => {
    const code = createUsageCode({
      ...syntheticDefinition,
      controls: [{ key: "count", label: "Count", kind: "number", when: ({ enabled }) => enabled === true }],
      exampleChildren: ({ caption }) => [`<p>${caption}</p>`],
    }, { caption: "Hello", count: 7, enabled: false });
    expect(code).toContain("    <PosterCard>\n      <p>Hello</p>\n    </PosterCard>");
    expect(code).not.toContain("count=");
  });

  it("emits fixed example properties that have no control", () => {
    const code = createUsageCode(
      { ...syntheticDefinition, exampleProps: { items: [{ id: "a", title: "It's \"one\"" }] } },
      syntheticDefinition.defaultProps,
    );
    expect(code).toContain('items={[');
    expect(code).toContain(`"title": ${JSON.stringify('It\'s "one"')}`);
    expect(ts.transpileModule(code, {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
      reportDiagnostics: true,
    }).diagnostics).toEqual([]);
  });

  it.each(componentCatalog.map((entry) => [entry.id, entry] as const))("generates valid TSX for the default %s preview", async (id, entry) => {
    const detail = await entry.load();
    if (entry.tags.includes("video")) {
      const examples = detail.generateTimelineExamples?.(detail.defaultProps, "source");
      expect(examples?.map(({ title }) => title)).toEqual(["Play, pause, and seek", "Render a video frame"]);
    }
    const packagePath = `frilcraft/${entry.category === "motion" ? "motion" : "interactive"}/${id}`;
    for (const [target, path] of [["package", packagePath], ["source", `./components/${id}`]] as const) {
      const code = detail.generateUsageCode(detail.defaultProps, target);
      expect(code).toContain(`from "${path}";`);
      const diagnostics = ts.transpileModule(code, {
        compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
        reportDiagnostics: true,
      }).diagnostics;
      expect(diagnostics).toEqual([]);
    }
    const needsCss = detail.sourceSetup.tailwind || detail.sourceSetup.stylesheet !== undefined;
    expect(detail.generateUsageCode(detail.defaultProps, "package").includes(`import "${packagePath}.css";`)).toBe(needsCss);
    for (const { code } of detail.generateTimelineExamples?.(detail.defaultProps, "source") ?? []) {
      expect(ts.transpileModule(code, {
        compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
        reportDiagnostics: true,
      }).diagnostics).toEqual([]);
    }
  });
});
