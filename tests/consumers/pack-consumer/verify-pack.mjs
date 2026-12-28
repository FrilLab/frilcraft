// Validate the actual `npm pack` tarball of `frilcraft` in isolated consumer
// apps: (1) plain React + Vite without Tailwind CSS using `frilcraft/interactive`,
// (2) barrel JS tree-shaking and per-component subpath asset isolation, and
// (3) Next.js App Router client-boundary & Server Component TypeScript check.
import assert from "node:assert/strict";
import { verifyMotionBundles } from "../motion.mjs";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import ts from "typescript-api";
import { build } from "vite";

const repositoryRoot = fileURLToPath(new URL("../../../", import.meta.url));
const workDir = await mkdtemp(join(tmpdir(), "frilcraft-pack-consumer-"));

async function listFiles(directory, base = directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = join(directory, entry.name);
    if (entry.isDirectory()) results.push(...await listFiles(full, base));
    else results.push(relative(base, full).split("\\").join("/"));
  }
  return results;
}

function typecheckProject(projectRoot) {
  const tsconfigPath = join(projectRoot, "tsconfig.json");
  const tsconfig = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
  if (tsconfig.error) throw new Error(ts.flattenDiagnosticMessageText(tsconfig.error.messageText, "\n"));
  const parsed = ts.parseJsonConfigFileContent(tsconfig.config, ts.sys, projectRoot);
  const program = ts.createProgram(parsed.fileNames, parsed.options);
  const diagnostics = [...parsed.errors, ...ts.getPreEmitDiagnostics(program)];
  if (diagnostics.length > 0) {
    throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCurrentDirectory: ts.sys.getCurrentDirectory,
      getCanonicalFileName: (fileName) => fileName,
      getNewLine: () => ts.sys.newLine,
    }));
  }
}

try {
  // 1. Pack `frilcraft` exactly as npm publish would.
  const packDir = join(workDir, "pack");
  await mkdir(packDir, { recursive: true });
  const packStdout = execFileSync(
    "npm",
    ["pack", "--workspace", "frilcraft", "--pack-destination", packDir, "--json"],
    { cwd: repositoryRoot, encoding: "utf8" },
  );
  const [packInfo] = JSON.parse(packStdout);
  assert.ok(packInfo?.filename, "npm pack must report a tarball filename.");
  const tarballPath = join(packDir, packInfo.filename);
  const tarballFiles = execFileSync("tar", ["-tzf", tarballPath], { encoding: "utf8" })
    .split(/\r?\n/)
    .filter(Boolean);

  for (const required of [
    "package/package.json",
    "package/LICENSE",
    "package/README.md",
    "package/dist/index.js",
    "package/dist/styles.css",
    "package/dist/css.d.ts",
    "package/dist/interactive/index.js",
    "package/dist/interactive/styles.css",
    "package/dist/interactive/envelope-reveal.js",
    "package/dist/interactive/wedding-journey.js",
    "package/dist/interactive/image-compare.js",
    "package/dist/interactive/flip-card.js",
    "package/dist/interactive/step-flow.js",
    "package/dist/interactive/balance-scale.js",
    "package/dist/interactive/envelope-reveal.css",
    "package/dist/interactive/wedding-journey.css",
    "package/dist/interactive/image-compare.css",
    "package/dist/interactive/flip-card.css",
    "package/dist/interactive/step-flow.css",
    "package/dist/interactive/balance-scale.css",
    "package/dist/motion/index.js",
    "package/dist/motion/animate.js",
    "package/dist/motion/stagger.js",
    "package/dist/types/motion/index.d.ts",
    "package/dist/types/index.d.ts",
    "package/dist/types/interactive/index.d.ts",
  ]) {
    assert.ok(tarballFiles.includes(required), `Packed tarball must include ${required}.`);
  }
  assert.equal(tarballFiles.filter((file) => file.endsWith(".webp")).length, 5, "Packed tarball must include all 5 Wedding Journey WebP assets.");
  // Next.js resolves a URL wrapped twice to a `file:` address, so each asset must be wrapped exactly once.
  const distDirectory = join(repositoryRoot, "packages/frilcraft/dist");
  const distJs = (await Promise.all((await readdir(distDirectory)).filter((name) => name.endsWith(".js"))
    .map((name) => readFile(join(distDirectory, name), "utf8")))).join("\n");
  assert.equal(distJs.match(/new URL\("[\w-]+\.webp", import\.meta\.url\)\.href/g)?.length, 5, "Each artwork file must be referenced with one new URL().");
  assert.doesNotMatch(distJs, /new URL\((?:""\s*\+\s*)?new URL/, "Artwork URLs must not be wrapped twice.");
  for (const file of tarballFiles) {
    assert.doesNotMatch(file, /^package\/src\//, `Source file leaked into tarball: ${file}`);
    assert.doesNotMatch(file, /\.test\./, `Test file leaked into tarball: ${file}`);
  }

  // 2. Extract the tarball into an isolated consumer outside the workspace.
  const consumerRoot = join(workDir, "consumer");
  const installedPackageDir = join(consumerRoot, "node_modules/frilcraft");
  await mkdir(installedPackageDir, { recursive: true });
  execFileSync("tar", ["-xzf", tarballPath, "--strip-components=1", "-C", installedPackageDir]);

  const packedPackageJson = JSON.parse(await readFile(join(installedPackageDir, "package.json"), "utf8"));
  assert.equal(packedPackageJson.name, "frilcraft", "Packed package name must be frilcraft.");
  assert.equal(packedPackageJson.license, "MIT", "Packed package must declare MIT license.");
  assert.equal(packedPackageJson.peerDependencies?.react, "^19.0.0", "Packed package must declare React 19 peer dependency.");
  assert.deepEqual(Object.keys(packedPackageJson.dependencies ?? {}), ["cn"], "Packed package runtime dependencies must stay minimal (cn only).");

  // Link peer/runtime dependencies from the root lockfile so validation works offline.
  for (const dep of ["react", "react-dom", "cn", "scheduler", "clsx", "tailwind-merge"]) {
    const source = join(repositoryRoot, "node_modules", dep);
    const target = join(consumerRoot, "node_modules", dep);
    await symlink(source, target).catch(() => {});
  }
  await mkdir(join(consumerRoot, "node_modules/@types"), { recursive: true });
  for (const typesPkg of ["react", "react-dom", "csstype"]) {
    const source = join(repositoryRoot, "node_modules/@types", typesPkg);
    const target = join(consumerRoot, "node_modules/@types", typesPkg);
    await symlink(source, target).catch(() => {});
  }

  // Check Next.js App Router client directives on every packed JS file.
  const packedDistFiles = await listFiles(join(installedPackageDir, "dist"));
  for (const file of packedDistFiles.filter((name) => name.endsWith(".js"))) {
    const code = await readFile(join(installedPackageDir, "dist", file), "utf8");
    assert.ok(code.startsWith('"use client";'), `Packed module dist/${file} must start with "use client"; for Next.js RSC compatibility.`);
  }

  // 3. Test A: Plain React + Vite consumer WITHOUT Tailwind CSS using `frilcraft/interactive`.
  await writeFile(join(consumerRoot, "package.json"), JSON.stringify({
    name: "frilcraft-pack-no-tailwind-consumer",
    private: true,
    type: "module",
  }, null, 2));
  await writeFile(join(consumerRoot, "tsconfig.json"), JSON.stringify({
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "Bundler",
      jsx: "react-jsx",
      strict: true,
      skipLibCheck: true,
      lib: ["ES2022", "DOM", "DOM.Iterable"],
      noEmit: true,
    },
    include: ["src/**/*.ts", "src/**/*.tsx"],
  }, null, 2));
  await writeFile(join(consumerRoot, "index.html"), `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>No-Tailwind pack consumer</title></head>
<body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`);
  await mkdir(join(consumerRoot, "src"), { recursive: true });
  await writeFile(join(consumerRoot, "src/main.tsx"), `import { createRoot } from "react-dom/client";
import { BalanceScale, EnvelopeReveal, FlipCard, ImageCompare, StepFlow, WeddingJourney } from "frilcraft/interactive";
import { Animate, Stagger } from "frilcraft/motion";
import "frilcraft/interactive.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing root");
createRoot(root).render(
  <main style={{ maxWidth: 720, margin: "0 auto", padding: 24, display: "grid", gap: 32 }}>
    <EnvelopeReveal title="Pack consumer" message="Rendered without Tailwind CSS." />
    <WeddingJourney names="Pack Couple" locale="en" preview />
    <ImageCompare before="/before.png" after="/after.png" beforeAlt="Before" afterAlt="After" />
    <FlipCard front="Pack Front" back="Pack Back" />
    <StepFlow steps={[{ id: "s1", title: "Step 1" }, { id: "s2", title: "Step 2" }]} />
    <BalanceScale left="Pack Left" right="Pack Right" rightWeight={2} />
    <Animate type="slide"><p>Animated content</p></Animate>
    <Stagger as="ul" itemAs="li" time={120}><p>First</p><p>Second</p></Stagger>
  </main>,
);
`);

  typecheckProject(consumerRoot);

  await build({
    configFile: false,
    root: consumerRoot,
    plugins: [react()],
    build: { outDir: "dist", emptyOutDir: true },
    logLevel: "warn",
  });

  const noTailwindAssets = await readdir(join(consumerRoot, "dist/assets"));
  const noTailwindJs = (await Promise.all(
    noTailwindAssets.filter((name) => name.endsWith(".js")).map((name) => readFile(join(consumerRoot, "dist/assets", name), "utf8")),
  )).join("\n");
  const noTailwindCss = (await Promise.all(
    noTailwindAssets.filter((name) => name.endsWith(".css")).map((name) => readFile(join(consumerRoot, "dist/assets", name), "utf8")),
  )).join("\n");

  assert.match(noTailwindCss, /:where\(\[data-component=envelope-reveal\]/, "Distributed CSS must style Envelope Reveal without Tailwind.");
  assert.match(noTailwindCss, /:where\(\[data-component=image-compare\]/, "Distributed CSS must style Image Compare without Tailwind.");
  assert.match(noTailwindCss, /:where\(\[data-component=flip-card\]/, "Distributed CSS must style Flip Card without Tailwind.");
  assert.match(noTailwindCss, /:where\(\[data-component=step-flow\]/, "Distributed CSS must style Step Flow without Tailwind.");
  assert.match(noTailwindCss, /:where\(\[data-component=balance-scale\]/, "Distributed CSS must style Balance Scale without Tailwind.");
  assert.match(noTailwindCss, /\.fc-wedding-journey/, "Distributed CSS must style Wedding Journey without Tailwind.");
  assert.doesNotMatch(noTailwindCss, /html,:host\{line-height/, "Distributed CSS must not leak Tailwind preflight onto the host page.");
  assert.equal(noTailwindAssets.filter((name) => name.endsWith(".webp")).length, 5, "No-Tailwind consumer should emit all 5 Wedding Journey WebP assets.");
  assert.doesNotMatch(noTailwindJs, /(?:from\s*|import\s*\()\s*["'](?:three(?:\.js)?|@react-three\/(?:fiber|drei))["']/i, "DOM bundle must not import a 3D runtime.");

  // 4. Test B: Tree-shaking from "frilcraft/interactive" barrel and subpath asset isolation.
  await verifyMotionBundles(consumerRoot);
  const treeshakeRoot = join(workDir, "treeshake");
  await mkdir(join(treeshakeRoot, "src"), { recursive: true });
  await symlink(join(consumerRoot, "node_modules"), join(treeshakeRoot, "node_modules"));
  await writeFile(join(treeshakeRoot, "index.html"), `<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`);
  await writeFile(join(treeshakeRoot, "src/main.tsx"), `import { createRoot } from "react-dom/client";
import { EnvelopeReveal } from "frilcraft/interactive";
import "frilcraft/interactive/envelope-reveal.css";
createRoot(document.getElementById("root")!).render(<EnvelopeReveal title="Tree-shaken" />);
`);
  await build({
    configFile: false,
    root: treeshakeRoot,
    plugins: [react()],
    build: { outDir: "dist-barrel", emptyOutDir: true },
    logLevel: "warn",
  });
  const barrelAssets = await readdir(join(treeshakeRoot, "dist-barrel/assets"));
  const barrelJs = (await Promise.all(
    barrelAssets.filter((name) => name.endsWith(".js")).map((name) => readFile(join(treeshakeRoot, "dist-barrel/assets", name), "utf8")),
  )).join("\n");
  assert.doesNotMatch(barrelJs, /fc-wedding-journey/, "Importing EnvelopeReveal from frilcraft/interactive must tree-shake Wedding Journey code.");
  assert.doesNotMatch(barrelJs, /garden-landscape\.webp/, "Importing EnvelopeReveal from frilcraft/interactive must not reference Wedding Journey artwork in JS.");
  assert.match(barrelJs, /--fc-envelope-color/, "Barrel import must include EnvelopeReveal.");

  await writeFile(join(treeshakeRoot, "src/main.tsx"), `import { createRoot } from "react-dom/client";
import { EnvelopeReveal } from "frilcraft/interactive/envelope-reveal";
import "frilcraft/interactive/envelope-reveal.css";
createRoot(document.getElementById("root")!).render(<EnvelopeReveal title="Subpath isolated" />);
`);
  await build({
    configFile: false,
    root: treeshakeRoot,
    plugins: [react()],
    build: { outDir: "dist-subpath", emptyOutDir: true },
    logLevel: "warn",
  });
  const subpathAssets = await readdir(join(treeshakeRoot, "dist-subpath/assets"));
  const subpathJs = (await Promise.all(
    subpathAssets.filter((name) => name.endsWith(".js")).map((name) => readFile(join(treeshakeRoot, "dist-subpath/assets", name), "utf8")),
  )).join("\n");
  assert.equal(subpathAssets.filter((name) => name.endsWith(".webp")).length, 0, "Subpath import must not emit Wedding Journey artwork.");
  assert.doesNotMatch(subpathJs, /fc-wedding-journey/, "Subpath import must not bundle Wedding Journey code.");
  assert.match(subpathJs, /--fc-envelope-color/, "Subpath import must include EnvelopeReveal.");

  // Motion alone must not pull in class merging, styles, or artwork.
  await writeFile(join(treeshakeRoot, "src/main.tsx"), `import { createRoot } from "react-dom/client";
import { Stagger } from "frilcraft/motion";
createRoot(document.getElementById("root")!).render(<Stagger><p>Motion only</p></Stagger>);
`);
  await build({
    configFile: false,
    root: treeshakeRoot,
    plugins: [react()],
    build: { outDir: "dist-motion", emptyOutDir: true },
    logLevel: "warn",
  });
  const motionAssets = await readdir(join(treeshakeRoot, "dist-motion/assets"));
  assert.ok(motionAssets.every((name) => name.endsWith(".js")), "Importing frilcraft/motion must emit no CSS or images.");
  const motionJs = (await Promise.all(motionAssets.map((name) => readFile(join(treeshakeRoot, "dist-motion/assets", name), "utf8")))).join("\n");
  assert.match(motionJs, /Motion only/, "The Motion consumer must render.");
  assert.doesNotMatch(motionJs, /data-component":"(?!animate|stagger)|fc-wedding-journey|--fc-/, "Importing frilcraft/motion must not bundle other components.");

  // 5. Test C: Next.js App Router Server Component consumer typecheck (no "use client" in page.tsx).
  const nextjsRoot = join(workDir, "nextjs-check");
  await mkdir(join(nextjsRoot, "app"), { recursive: true });
  await symlink(join(consumerRoot, "node_modules"), join(nextjsRoot, "node_modules"));
  await writeFile(join(nextjsRoot, "tsconfig.json"), JSON.stringify({
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "Bundler",
      jsx: "preserve",
      strict: true,
      skipLibCheck: true,
      lib: ["ES2022", "DOM", "DOM.Iterable"],
      noEmit: true,
    },
    include: ["app/**/*.ts", "app/**/*.tsx"],
  }, null, 2));
  await writeFile(join(nextjsRoot, "app/page.tsx"), `// Server Component page (no "use client") importing client-boundary components.
import { WordReveal } from "frilcraft/interactive/word-reveal";
import { MetricCounter } from "frilcraft/interactive/metric-counter";
import { TrendLine } from "frilcraft/interactive/trend-line";
import { ComparisonBars } from "frilcraft/interactive/comparison-bars";
import { SceneTransition } from "frilcraft/interactive/scene-transition";
import { ProgressRing } from "frilcraft/interactive/progress-ring";
import { FocusZoom } from "frilcraft/interactive/focus-zoom";
import { CueTrack } from "frilcraft/interactive/cue-track";
import { EnvelopeReveal } from "frilcraft";
import { FlipCard } from "frilcraft/interactive";
import { BalanceScale } from "frilcraft/interactive/balance-scale";
import { ImageCompare } from "frilcraft/interactive/image-compare";
import { StepFlow } from "frilcraft/interactive/step-flow";
import { WeddingJourney } from "frilcraft/interactive/wedding-journey";
import { Animate } from "frilcraft/motion/animate";
import "frilcraft/interactive.css";

export default async function Page() {
  return (
    <main>
      <WordReveal text="Ready for launch" />
      <MetricCounter to={147} />
      <TrendLine label="Total" points={[{label:"June",value:5},{label:"July",value:8}]} />
      <ComparisonBars items={[{label:"Change",value:-3}]} />
      <SceneTransition from="Draft" to="Published" />
      <ProgressRing label="Focus" value={72} />
      <FocusZoom zoom={2} children="Detail" />
      <CueTrack cues={[{text:"Start",startMs:0,endMs:500}]} />
      <EnvelopeReveal title="Next.js Server Component" />
      <FlipCard front="Server rendered front" back="Server rendered back" />
      <BalanceScale left="Server left" right="Server right" />
      <ImageCompare before="/a.webp" after="/b.webp" />
      <StepFlow steps={[{ id: "s1", title: "First" }, { id: "s2", title: "Second" }]} />
      <WeddingJourney names="Next Couple" locale="en" />
      <Animate type="scale">Server rendered content</Animate>
    </main>
  );
}
`);
  typecheckProject(nextjsRoot);

  console.log(
    `Pack consumer passed: ${packInfo.filename} (${(packInfo.size / 1000).toFixed(1)} kB gzipped, ${tarballFiles.length} files), `
    + "no-Tailwind build, frilcraft/interactive tree-shaking, subpath isolation, and Next.js client-boundary verification succeeded.",
  );
} finally {
  await rm(workDir, { recursive: true, force: true });
}
