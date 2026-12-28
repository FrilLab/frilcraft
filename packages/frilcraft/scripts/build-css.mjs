// Emit one optional stylesheet per component for projects without Tailwind CSS,
// plus module-level and root combined stylesheets.
//
// Each Tailwind-authored component is compiled on its own, without preflight or
// theme variables, and every utility is limited to that component's root. The
// result cannot restyle a page that happens to use a class such as `.relative`.
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { build } from "vite";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const interactiveDistDir = resolve(packageRoot, "dist/interactive");
await mkdir(interactiveDistDir, { recursive: true });

const tailwindComponents = {
  "envelope-reveal": "envelope-reveal/EnvelopeReveal.tsx",
  "image-compare": "image-compare/ImageCompare.tsx",
  "flip-card": "flip-card/FlipCard.tsx",
  "step-flow": "step-flow/StepFlow.tsx",
  "balance-scale": "balance-scale/BalanceScale.tsx",
  "word-reveal": "motion/WordReveal.tsx",
  "metric-counter": "motion/MetricCounter.tsx",
  "trend-line": "motion/TrendLine.tsx",
  "comparison-bars": "motion/ComparisonBars.tsx",
  "scene-transition": "motion/SceneTransition.tsx",
  "stagger-group": "motion/StaggerGroup.tsx",
  "focus-zoom": "motion/FocusZoom.tsx",
  "cue-track": "motion/CueTrack.tsx",
};
const pseudoElement = /::?(?:before|after)$/;

/** Limit every Tailwind selector to one component root and its descendants. */
function scopeToComponent(id) {
  const root = `[data-component="${id}"]`;
  const scope = `:where(${root}, ${root} *)`;
  const scopeSelector = (selector) => {
    if (selector === "::backdrop") return null;
    const pseudo = pseudoElement.exec(selector)?.[0] ?? "";
    const subject = selector.slice(0, selector.length - pseudo.length);
    return `${subject === "*" ? "" : subject}${scope}${pseudo}`;
  };
  return {
    postcssPlugin: "frilcraft-scope",
    OnceExit(stylesheet) {
      stylesheet.walkRules((rule) => {
        // Nested rules inherit the scope of their parent rule.
        for (let parent = rule.parent; parent; parent = parent.parent) {
          if (parent.type === "rule" || (parent.type === "atrule" && /keyframes$/.test(parent.name))) return;
        }
        rule.selectors = rule.selectors.map(scopeSelector).filter(Boolean);
      });
    },
  };
}

const interactiveStylesheets = [];
for (const [id, source] of Object.entries(tailwindComponents)) {
  const entry = "virtual:frilcraft.css";
  const result = await build({
    configFile: false,
    root: packageRoot,
    logLevel: "warn",
    plugins: [{
      name: "frilcraft-css-entry",
      enforce: "pre",
      resolveId: (request) => (request === entry ? resolve(packageRoot, "src/frilcraft.css") : null),
      load: (request) => (request === resolve(packageRoot, "src/frilcraft.css")
        ? `@import "tailwindcss/theme.css" theme(reference inline);
@import "tailwindcss/utilities.css" source(none);
@source "./interactive/${source}";`
        : null),
    }, tailwindcss()],
    css: { postcss: { plugins: [scopeToComponent(id)] } },
    build: { write: false, rollupOptions: { input: entry } },
  });
  const stylesheet = result.output.find((file) => file.type === "asset" && file.fileName.endsWith(".css"));
  if (!stylesheet) throw new Error(`Tailwind emitted no CSS for ${id}.`);
  const css = String(stylesheet.source);
  await writeFile(resolve(interactiveDistDir, `${id}.css`), css);
  interactiveStylesheets.push(css);
}

// Wedding Journey is authored as namespaced CSS and ships unchanged.
const weddingJourneyCssPath = resolve(packageRoot, "src/interactive/wedding-journey/wedding-journey.css");
await copyFile(weddingJourneyCssPath, resolve(interactiveDistDir, "wedding-journey.css"));
interactiveStylesheets.push(await readFile(weddingJourneyCssPath, "utf8"));

const combinedInteractiveCss = `${interactiveStylesheets.join("\n")}\n`;
// Module stylesheet ("frilcraft/interactive.css") and root stylesheet ("frilcraft/styles.css").
await writeFile(resolve(interactiveDistDir, "styles.css"), combinedInteractiveCss);
await writeFile(resolve(packageRoot, "dist/styles.css"), combinedInteractiveCss);
// Allow TypeScript projects with checked side-effect imports to import CSS exports cleanly.
await writeFile(resolve(packageRoot, "dist/css.d.ts"), "export {};\n");

const license = await readFile(resolve(packageRoot, "../../LICENSE"), "utf8");
if (license !== await readFile(resolve(packageRoot, "LICENSE"), "utf8")) {
  throw new Error("packages/frilcraft/LICENSE must match the root LICENSE.");
}
