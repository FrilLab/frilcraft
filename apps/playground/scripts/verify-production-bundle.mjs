import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { componentCatalog } from "../src/catalog/index.ts";

const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(appRoot, "dist");
const manifest = JSON.parse(await readFile(join(dist, ".vite/manifest.json"), "utf8"));
const readOutput = (file) => readFile(join(dist, file), "utf8");
const runtime3d = /(?:from|import\()\s*["'](?:three(?:\/|["'])|@react-three\/(?:fiber|drei))/i;
/** Uncompressed marker that only the component's implementation contains. */
const implementationMarkers = {
  animate: "cubic-bezier(${",
  stagger: "itemClassName",
  "envelope-reveal": "--fc-envelope-color",
  "wedding-journey": "fc-wedding-journey__world",
  "image-compare": "--fc-image-compare-position",
  "flip-card": "data-face",
  "step-flow": "--fc-step-flow-accent",
  "balance-scale": "--fc-balance-scale-tilt",
  "word-reveal": "fc-word-reveal",
  "metric-counter": "fc-metric-counter",
  "trend-line": "fc-trend-line",
  "comparison-bars": "fc-comparison-bars",
  "scene-transition": "fc-scene-transition",
  "progress-ring": "fc-progress-ring",
  "focus-zoom": "fc-focus-zoom",
  "cue-track": "fc-cue-track",
};
const maxInitialGzip = 130_000;

/** Collect everything a manifest entry loads without a dynamic import. */
function collectStaticFiles(entry, seen = new Set()) {
  if (!entry || seen.has(entry.file)) return seen;
  seen.add(entry.file);
  for (const imported of entry.imports ?? []) collectStaticFiles(manifest[imported], seen);
  for (const stylesheet of entry.css ?? []) seen.add(stylesheet);
  return seen;
}

async function readStatic(entry, extension) {
  const files = [...collectStaticFiles(entry)].filter((file) => file.endsWith(extension));
  return (await Promise.all(files.map(readOutput))).join("\n");
}

const initialEntry = manifest["index.html"];
assert.ok(initialEntry, "The manifest must include the HTML entry.");
const initialCode = await readStatic(initialEntry, ".js");
const initialCss = await readStatic(initialEntry, ".css");
const initialGzip = gzipSync(initialCode).length;
assert.ok(initialGzip <= maxInitialGzip, `Initial JavaScript is ${initialGzip} bytes gzipped; the limit is ${maxInitialGzip}.`);
assert.doesNotMatch(initialCode, runtime3d, "The Gallery must not load a 3D runtime.");
assert.ok(!initialCode.includes("data:image/webp;base64"), "Embedded artwork must stay out of the Gallery.");

const detailFiles = new Set();
for (const { id } of componentCatalog) {
  const marker = implementationMarkers[id];
  assert.ok(marker, `Add an implementation marker for ${id}.`);
  const detail = manifest[`src/catalog/entries/${id}.tsx`];
  const source = manifest[`src/catalog/entries/${id}-source.ts`];
  assert.ok(detail?.isDynamicEntry, `${id} must load its detail entry on demand.`);
  assert.ok(source?.isDynamicEntry, `${id} must load its source text on demand.`);
  detailFiles.add(detail.file);

  const detailCode = await readStatic(detail, ".js");
  const sourceCode = await readStatic(source, ".js");
  assert.ok(!initialCode.includes(marker), `The ${id} implementation leaked into the Gallery.`);
  assert.ok(detailCode.includes(marker), `The ${id} detail chunk must contain its implementation.`);
  assert.doesNotMatch(detailCode, runtime3d, `${id} must not load a 3D runtime.`);
  const sourceText = /export interface \w+Props/;
  assert.ok(!sourceText.test(initialCode) && !sourceText.test(detailCode), `${id} source text must stay in its own chunk.`);
  assert.match(sourceCode, sourceText, `The ${id} source chunk must contain the component source.`);
  assert.match(sourceCode, /Permission is hereby granted/, `The ${id} source must include the license.`);
}
const examples = manifest["src/examples/index.tsx"];
assert.ok(examples?.isDynamicEntry, "The examples must load on demand.");
assert.equal(detailFiles.size, componentCatalog.length, "Each detail entry needs its own chunk.");

for (const [pattern, reason] of [
  [/perspective:\s*850px/, "Envelope Reveal utilities"],
  [/perspective:\s*1100px/, "Flip Card utilities"],
  [/--fc-image-compare-position/, "Image Compare utilities"],
  [/--fc-step-flow-accent/, "Step Flow utilities"],
  [/prefers-reduced-motion/, "reduced-motion utilities"],
]) assert.match(initialCss, pattern, `Tailwind must emit ${reason}.`);

console.log(`Playground bundle verified: ${(initialGzip / 1000).toFixed(1)} kB gzipped initial JavaScript, ${componentCatalog.length} lazy components.`);
