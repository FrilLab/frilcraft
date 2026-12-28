import assert from "node:assert/strict";
import { join } from "node:path";
import { writeFile } from "node:fs/promises";
import { build } from "vite";

// Each build has one public import. Check the actual optimized output for siblings.
const components = {
  "word-reveal": "WordReveal",
  "metric-counter": "MetricCounter",
  "trend-line": "TrendLine",
  "comparison-bars": "ComparisonBars",
  "scene-transition": "SceneTransition",
  "progress-ring": "ProgressRing",
  "focus-zoom": "FocusZoom",
  "cue-track": "CueTrack",
};

export async function verifyMotionBundles(root) {
  for (const [id, name] of Object.entries(components)) {
    for (const path of ["frilcraft", "frilcraft/interactive/" + id]) {
      const entry = join(root, "entry.js");
      await writeFile(entry, `export { ${name} } from "${path}";\nimport "frilcraft/interactive/${id}.css";`);
      const [{ output }] = await build({
        root,
        configFile: false,
        logLevel: "error",
        build: {
          lib: { entry, formats: ["es"], fileName: "example" },
          write: false,
          rollupOptions: { external: ["react", "react/jsx-runtime", "cn"] },
        },
      });
      const js = output
        .filter((file) => file.type === "chunk")
        .map((file) => file.code)
        .join("");
      const css = output.find((file) => file.fileName.endsWith(".css"))?.source;
      assert.ok(css?.includes(`data-component=${id}`), `Missing scoped CSS for ${id}`);
      assert.ok(js.includes("fc-" + id), `Missing ${name} from ${path}`);
      assert.doesNotMatch(
        js,
        /\.webp|fc-wedding-journey|--fc-envelope-color|--fc-step-flow|--fc-image-compare|data-face|--fc-balance-scale/,
      );
      for (const other of Object.keys(components)) {
        if (id === other) continue;
        assert.ok(
          !js.includes("fc-" + other) && !css.includes("data-component=" + other),
          `${other} leaked into ${id}`,
        );
      }
    }
  }
  console.log(
    `Verified ${Object.keys(components).length} motion components from isolated packed subpaths and root imports.`,
  );
}

// Build only one copied folder at a time. No sibling source may enter its module graph.
export async function verifyMotionSources(root) {
  for (const id of Object.keys(components)) {
    const directory = join(root, "src/components", id);
    const entry = join(directory, "index.tsx");
    const [{ output }] = await build({
      root,
      configFile: false,
      logLevel: "error",
      build: {
        lib: { entry, formats: ["es"], fileName: "source" },
        write: false,
        rollupOptions: { external: ["react", "react/jsx-runtime", "cn"] },
      },
    });
    const modules = output.flatMap((file) => (file.type === "chunk" ? Object.keys(file.modules) : []));
    assert.deepEqual(
      modules.sort(),
      [
        entry,
        join(directory, "playback.ts"),
        join(directory, "timing.ts"),
        join(directory, "usePlayback.ts"),
      ].sort(),
    );
  }
}
