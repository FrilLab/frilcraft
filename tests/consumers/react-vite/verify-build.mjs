import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const packageOutput = fileURLToPath(new URL("../../../packages/frilcraft/dist/", import.meta.url));
const outputDirectory = new URL("./dist/assets/", import.meta.url);
const files = await readdir(fileURLToPath(outputDirectory));
const javascriptFiles = files.filter((file) => file.endsWith(".js"));
const cssFiles = files.filter((file) => file.endsWith(".css"));

assert.ok(javascriptFiles.length > 0, "Consumer JS bundle should be emitted.");
assert.ok(cssFiles.length > 0, "Consumer stylesheet should be emitted.");

const javascript = (await Promise.all(
  javascriptFiles.map((file) => readFile(new URL(file, outputDirectory), "utf8")),
)).join("\n");
const css = (await Promise.all(
  cssFiles.map((file) => readFile(new URL(file, outputDirectory), "utf8")),
)).join("\n");

const runtime3d = /(?:from\s*|import\s*\()\s*["'](?:three(?:\.js)?|@react-three\/(?:fiber|drei))["']/i;
assert.doesNotMatch(javascript, runtime3d, "DOM component bundle must not import a 3D runtime.");
assert.doesNotMatch(javascript, /@radix-ui\//, "DOM component bundle must not include Playground Radix dependencies.");

// Tailwind CSS v4 scanning of the built package should emit utilities for every Tailwind component.
assert.match(css, /perspective:\s*850px/, "Consumer Tailwind stylesheet should contain Envelope Reveal's perspective utility.");
assert.match(css, /clip-path:\s*polygon/, "Consumer Tailwind stylesheet should contain Envelope Reveal's geometry utilities.");
assert.match(css, /--fc-image-compare-position/, "Consumer Tailwind stylesheet should contain Image Compare's divider utilities.");
assert.match(css, /perspective:\s*1100px/, "Consumer Tailwind stylesheet should contain Flip Card's perspective utility.");
assert.match(css, /transform-style:\s*preserve-3d/, "Consumer Tailwind stylesheet should contain Flip Card's 3D transform utility.");
assert.match(css, /--fc-step-flow-accent/, "Consumer Tailwind stylesheet should contain Step Flow utilities.");
assert.match(css, /prefers-reduced-motion/, "Consumer Tailwind stylesheet should preserve reduced-motion styling.");
assert.match(css, /\.fc-wedding-journey(?:[\s{.:#[]|$)/, "Consumer should load Wedding Journey's exported CSS stylesheet.");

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

const packageFiles = await listFiles(packageOutput);
const packageJsFiles = packageFiles.filter((name) => name.endsWith(".js"));
const packageJsContents = new Map(await Promise.all(
  packageJsFiles.map(async (name) => [name, await readFile(join(packageOutput, name), "utf8")]),
));

for (const entry of [
  "index.js",
  "interactive/index.js",
  "interactive/envelope-reveal.js",
  "interactive/wedding-journey.js",
  "interactive/image-compare.js",
  "interactive/flip-card.js",
  "interactive/step-flow.js",
  "interactive/balance-scale.js",
  "motion/index.js",
  "motion/animate.js",
  "motion/stagger.js",
]) {
  assert.ok(packageJsContents.has(entry), `Package build should emit ${entry}.`);
}
for (const [name, content] of packageJsContents) {
  assert.ok(content.startsWith('"use client";'), `Package module ${name} must start with the "use client" directive.`);
  assert.doesNotMatch(content, runtime3d, `Package module ${name} must not import a 3D runtime.`);
  assert.doesNotMatch(content, /@radix-ui\//, `Package module ${name} must not import Playground UI primitives.`);
}

const allLibraryCode = [...packageJsContents.values()].join("\n");
assert.match(allLibraryCode, /from\s+["']react["']/, "Library output should use the React peer dependency.");
assert.match(allLibraryCode, /from\s+["']react\/jsx-runtime["']/, "JSX runtime should remain external to the library bundle.");
assert.match(allLibraryCode, /from\s+["']cn["']/, "Library output should use its declared cn runtime dependency.");
assert.match(allLibraryCode, /garden-landscape\.webp/, "Package Wedding Journey defaults should reference bundled artwork.");

const packageArtworkFiles = packageFiles.filter((file) => file.endsWith(".webp"));
assert.equal(packageArtworkFiles.length, 5, "The package should emit all bundled Wedding Journey artwork assets.");
assert.equal(files.filter((file) => file.endsWith(".webp")).length, 5, "The independent package consumer should receive all bundled Wedding Journey artwork assets.");

// Motion must stand alone: no class merging, styles, or artwork behind its entries.
function collectImports(name, seen = new Set()) {
  if (seen.has(name)) return seen;
  seen.add(name);
  for (const [, path] of packageJsContents.get(name).matchAll(/(?:from|import)\s*["'](\.[^"']+)["']/g)) {
    collectImports(join(name, "..", path).split("\\").join("/"), seen);
  }
  return seen;
}
const motionCode = [...collectImports("motion/index.js")].map((name) => packageJsContents.get(name)).join("\n");
assert.match(motionCode, /requestAnimationFrame/, "The Motion entry should include its playback clock.");
assert.doesNotMatch(motionCode, /from\s*["']cn["']|\.webp|\.css|https?:\/\//, "Motion must not need cn, stylesheets, images, or remote files.");

// Verify optional scoped CSS exports and CSS side-effect declarations.
assert.ok(packageFiles.includes("css.d.ts"), "Package build should emit css.d.ts.");
for (const [stylesheet, expectedPattern] of [
  ["interactive/envelope-reveal.css", /:where\(\[data-component=envelope-reveal\]/],
  ["interactive/image-compare.css", /:where\(\[data-component=image-compare\]/],
  ["interactive/flip-card.css", /:where\(\[data-component=flip-card\]/],
  ["interactive/step-flow.css", /:where\(\[data-component=step-flow\]/],
  ["interactive/balance-scale.css", /:where\(\[data-component=balance-scale\]/],
  ["interactive/wedding-journey.css", /\.fc-wedding-journey/],
  ["interactive/styles.css", /:where\(\[data-component=flip-card\]/],
  ["styles.css", /:where\(\[data-component=flip-card\]/],
]) {
  assert.ok(packageFiles.includes(stylesheet), `Package build should emit ${stylesheet}.`);
  const content = await readFile(join(packageOutput, stylesheet), "utf8");
  assert.match(content, expectedPattern, `${stylesheet} should contain scoped component rules.`);
}

// Verify TypeScript declaration files for root, interactive barrel, and every component subpath.
for (const barrelPath of ["types/index.d.ts", "types/interactive/index.d.ts"]) {
  const barrel = await readFile(join(packageOutput, barrelPath), "utf8");
  for (const symbol of ["EnvelopeReveal", "EnvelopeRevealProps", "WeddingJourney", "WeddingJourneyProps", "ImageCompare", "ImageCompareProps", "FlipCard", "FlipCardProps", "StepFlow", "StepFlowProps", "BalanceScale", "BalanceScaleProps"]) {
    assert.match(barrel, new RegExp(`\\b${symbol}\\b`), `${barrelPath} must expose ${symbol}.`);
  }
}
const envelopeDeclarations = await readFile(join(packageOutput, "types/interactive/envelope-reveal/EnvelopeReveal.d.ts"), "utf8");
for (const property of ["title", "message", "eyebrow", "envelopeColor", "accentColor", "paperColor", "initiallyOpen", "onOpenChange", "className", "style"]) {
  assert.match(envelopeDeclarations, new RegExp(`\\b${property}\\??:`), `EnvelopeReveal declaration must preserve ${property}.`);
}
const imageCompareDeclarations = await readFile(join(packageOutput, "types/interactive/image-compare/ImageCompare.d.ts"), "utf8");
for (const property of ["before", "after", "initialPosition", "direction", "showLabels", "onPositionChange"]) {
  assert.match(imageCompareDeclarations, new RegExp(`\\b${property}\\??:`), `ImageCompare declaration must preserve ${property}.`);
}
const flipCardDeclarations = await readFile(join(packageOutput, "types/interactive/flip-card/FlipCard.d.ts"), "utf8");
for (const property of ["front", "back", "axis", "flipped", "defaultFlipped", "onFlippedChange", "progress", "flipOnClick"]) {
  assert.match(flipCardDeclarations, new RegExp(`\\b${property}\\??:`), `FlipCard declaration must preserve ${property}.`);
}
const stepFlowDeclarations = await readFile(join(packageOutput, "types/interactive/step-flow/StepFlow.d.ts"), "utf8");
for (const property of ["steps", "activeStep", "defaultActiveStep", "onActiveStepChange", "orientation", "showSummary", "accentColor"]) {
  assert.match(stepFlowDeclarations, new RegExp(`\\b${property}\\??:`), `StepFlow declaration must preserve ${property}.`);
}
const balanceScaleDeclarations = await readFile(join(packageOutput, "types/interactive/balance-scale/BalanceScale.d.ts"), "utf8");
for (const property of ["left", "right", "leftWeight", "rightWeight", "leftLabel", "rightLabel", "maxTilt"]) {
  assert.match(balanceScaleDeclarations, new RegExp(`\\b${property}\\??:`), `BalanceScale declaration must preserve ${property}.`);
}

for (const [file, properties] of [
  ["Animate", ["show", "appear", "duration", "delay", "time", "progress", "as"]],
  ["Stagger", ["interval", "itemAs", "time", "progress"]],
  ["timing", ["type", "direction", "distance", "scale", "angle", "fade", "easing"]],
]) {
  const declarations = await readFile(join(packageOutput, `types/motion/${file}.d.ts`), "utf8");
  for (const property of properties) assert.match(declarations, new RegExp(`\\b${property}\\??:`), `${file} declarations must preserve ${property}.`);
}

console.log("Package consumer passed: frilcraft/interactive exports, Tailwind scanning, scoped CSS, client directives, and declarations verified.");
