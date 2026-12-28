import assert from "node:assert/strict";
import { verifyMotionSources } from "../motion.mjs";
import { copyFile, mkdtemp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import ts from "typescript-api";
import { build } from "vite";

const repositoryRoot = fileURLToPath(new URL("../../../", import.meta.url));
const registry = JSON.parse(await readFile(join(repositoryRoot, "registry.json"), "utf8"));
const isolatedApplication = await mkdtemp(join(repositoryRoot, "tests/consumers/source-vite/.consumer-"));

try {
  // Copy the exact canonical files listed in registry.json for every component.
  const expectedItems = ["animate", "stagger", "envelope-reveal", "wedding-journey", "image-compare", "flip-card", "step-flow", "balance-scale", "word-reveal", "metric-counter", "trend-line", "comparison-bars", "scene-transition", "progress-ring", "focus-zoom", "cue-track"];
  for (const name of expectedItems) {
    const item = registry.items.find((entry) => entry.name === name);
    assert.ok(item, `Registry must include ${name}.`);
    for (const file of item.files) {
      const destination = join(isolatedApplication, file.target);
      await mkdir(dirname(destination), { recursive: true });
      await copyFile(join(repositoryRoot, file.source), destination);
    }
  }

  await writeFile(join(isolatedApplication, "package.json"), JSON.stringify({
    name: "frilcraft-source-consumer-validation",
    private: true,
    type: "module",
    dependencies: { react: "^19.0.0", "react-dom": "^19.0.0", cn: "^0.5.2" },
    devDependencies: { tailwindcss: "^4.3.5", "@tailwindcss/vite": "^4.3.5" },
  }, null, 2));
  await writeFile(join(isolatedApplication, "tsconfig.json"), JSON.stringify({
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "Bundler",
      jsx: "react-jsx",
      strict: true,
      skipLibCheck: true,
      lib: ["ES2022", "DOM", "DOM.Iterable"],
      types: ["vite/client"],
      noEmit: true,
    },
    include: ["src/**/*.ts", "src/**/*.tsx"],
  }, null, 2));
  await writeFile(join(isolatedApplication, "index.html"), `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Source consumer</title></head>
<body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`);
  await mkdir(join(isolatedApplication, "src"), { recursive: true });
  await writeFile(join(isolatedApplication, "src/main.tsx"), `import { createRoot } from "react-dom/client";
import { WordReveal } from "./components/word-reveal";
import { MetricCounter } from "./components/metric-counter";
import { TrendLine } from "./components/trend-line";
import { ComparisonBars } from "./components/comparison-bars";
import { SceneTransition } from "./components/scene-transition";
import { ProgressRing } from "./components/progress-ring";
import { FocusZoom } from "./components/focus-zoom";
import { CueTrack } from "./components/cue-track";
import { BalanceScale } from "./components/balance-scale/index";
import { Animate } from "./components/animate/index";
import { EnvelopeReveal } from "./components/envelope-reveal/index";
import { FlipCard } from "./components/flip-card/index";
import { ImageCompare } from "./components/image-compare/index";
import { StepFlow } from "./components/step-flow/index";
import "./components/wedding-journey/wedding-journey.css";
import { WeddingJourney } from "./components/wedding-journey/index";
import { Stagger } from "./components/stagger/index";
import "./consumer.css";

const root = document.getElementById("root");
if (!root) throw new Error("Consumer root was not found.");
createRoot(root).render(
  <>
    <EnvelopeReveal title="Source consumer validation" />
    <WeddingJourney names="Copied source validation" locale="en" preview />
    <ImageCompare before="/before.png" after="/after.png" beforeAlt="Before" afterAlt="After" />
    <FlipCard front="Front" back="Back" />
    <StepFlow steps={[{ id: "s1", title: "Step 1" }, { id: "s2", title: "Step 2" }]} />
    <WordReveal text="Ready for launch" />
    <MetricCounter to={147} />
    <TrendLine label="Total" points={[{label:"June",value:5},{label:"July",value:8}]} />
    <ComparisonBars items={[{label:"Change",value:-3}]} />
    <SceneTransition from="Draft" to="Published" />
    <ProgressRing label="Focus" value={72} />
    <FocusZoom zoom={2} children="Detail" />
    <CueTrack cues={[{text:"Start",startMs:0,endMs:500}]} />
    <BalanceScale left="Left" right="Right" />
    <Animate type="slide"><p>Animated content</p></Animate>
    <Stagger as="ul" itemAs="li" time={120}><p>First</p><p>Second</p></Stagger>
  </>,
);
`);
  await writeFile(join(isolatedApplication, "src/consumer.css"), `@import "tailwindcss";

@source "./components/envelope-reveal";
@source "./components/image-compare";
@source "./components/flip-card";
@source "./components/step-flow";
@source "./components/balance-scale";
@source "./components/scene-transition";
@source "./components/progress-ring";
@source "./components/focus-zoom";
@source "./components/cue-track";
@source "./components/word-reveal";
@source "./components/metric-counter";
@source "./components/trend-line";
@source "./components/comparison-bars";
`);

  await verifyMotionSources(isolatedApplication);
  const tsconfigPath = join(isolatedApplication, "tsconfig.json");
  const tsconfig = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
  if (tsconfig.error) throw new Error(ts.flattenDiagnosticMessageText(tsconfig.error.messageText, "\n"));
  const parsed = ts.parseJsonConfigFileContent(tsconfig.config, ts.sys, isolatedApplication);
  const program = ts.createProgram(parsed.fileNames, parsed.options);
  const diagnostics = [...parsed.errors, ...ts.getPreEmitDiagnostics(program)];
  if (diagnostics.length > 0) {
    throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCurrentDirectory: ts.sys.getCurrentDirectory,
      getCanonicalFileName: (fileName) => fileName,
      getNewLine: () => ts.sys.newLine,
    }));
  }

  await build({
    configFile: false,
    root: isolatedApplication,
    plugins: [tailwindcss(), react()],
    resolve: { dedupe: ["react", "react-dom"] },
    build: { outDir: "dist", emptyOutDir: true },
    logLevel: "warn",
  });

  const assetsDirectory = join(isolatedApplication, "dist/assets");
  const assets = await readdir(assetsDirectory);
  const javascriptFiles = assets.filter((name) => name.endsWith(".js"));
  const cssFiles = assets.filter((name) => name.endsWith(".css"));
  assert.ok(javascriptFiles.length > 0, "Source consumer should emit a JavaScript bundle.");
  assert.ok(cssFiles.length > 0, "Source consumer should emit a Tailwind CSS bundle.");

  const javascript = (await Promise.all(javascriptFiles.map((name) => readFile(join(assetsDirectory, name), "utf8")))).join("\n");
  const css = (await Promise.all(cssFiles.map((name) => readFile(join(assetsDirectory, name), "utf8")))).join("\n");
  assert.match(javascript, /Source consumer validation/, "Copied Envelope Reveal should be included in the app bundle.");
  assert.match(javascript, /--fc-envelope-color/, "Copied Envelope Reveal implementation should be included in the app bundle.");
  assert.match(javascript, /fc-wedding-journey/, "Copied Wedding Journey implementation should be included in the app bundle.");
  assert.match(javascript, /--fc-image-compare-position/, "Copied Image Compare implementation should be included in the app bundle.");
  assert.match(javascript, /data-face/, "Copied Flip Card implementation should be included in the app bundle.");
  assert.match(javascript, /--fc-step-flow-accent/, "Copied Step Flow implementation should be included in the app bundle.");
  assert.match(javascript, /Animated content/, "Copied Motion components should be included in the app bundle.");
  assert.match(javascript, /data:image\/webp;base64/, "Copied Wedding Journey artwork should be embedded in the local artwork module.");
  assert.doesNotMatch(javascript, /(?:from\s*|import\s*\()\s*["']frilcraft(?:\/|["'])/, "Source consumer must not import the workspace package.");
  assert.doesNotMatch(javascript, /@radix-ui\//, "Source consumer must not require Playground Radix primitives.");
  assert.doesNotMatch(javascript, /(?:from\s*|import\s*\()\s*["'](?:three(?:\.js)?|@react-three\/(?:fiber|drei))["']/i, "DOM component bundle must not import a 3D runtime.");

  assert.match(css, /perspective:\s*850px/, "Copied-source Tailwind CSS should contain Envelope Reveal's perspective utility.");
  assert.match(css, /clip-path:\s*polygon/, "Copied-source Tailwind CSS should contain Envelope Reveal geometry utilities.");
  assert.match(css, /--fc-image-compare-position/, "Copied-source Tailwind CSS should contain Image Compare divider utilities.");
  assert.match(css, /perspective:\s*1100px/, "Copied-source Tailwind CSS should contain Flip Card's perspective utility.");
  assert.match(css, /--fc-step-flow-accent/, "Copied-source Tailwind CSS should contain Step Flow utilities.");
  assert.match(css, /prefers-reduced-motion/, "Copied-source Tailwind CSS should honor reduced-motion utilities.");
  assert.match(css, /\.fc-wedding-journey/, "Copied-source build should include the Wedding Journey stylesheet.");

  for (const name of expectedItems) {
    const dir = join(isolatedApplication, "src/components", name);
    assert.ok((await readdir(dir)).includes("LICENSE"), `${name} copy must retain the MIT LICENSE file.`);
  }
  console.log(`Source consumer passed: all ${expectedItems.length} copied Registry components typecheck and build without the workspace package.`);
} finally {
  await rm(isolatedApplication, { recursive: true, force: true });
}
