#!/usr/bin/env bash
set -euo pipefail

# Exercise the published FrilAdd CLI in isolated user and project directories.
ROOT="$PWD"
TEMP="$(mktemp -d)"
trap 'rm -rf "$TEMP"' EXIT
export HOME="$TEMP/home"
export XDG_CONFIG_HOME="$TEMP/config"
export NPM_CONFIG_CACHE="$TEMP/npm-cache"
export NPM_CONFIG_USERCONFIG="$TEMP/npmrc"
mkdir -p "$HOME" "$XDG_CONFIG_HOME"

FRILCRAFT_REGISTRY_URL="${FRILADD_REGISTRY_URL:-$ROOT/registry.json}"
CONSUMER="$TEMP/consumer"
mkdir -p "$CONSUMER"

friladd() {
  npx --yes friladd@0.2.3 "$@"
}

echo "Verify the pinned published CLI and register the FrilCraft Registry globally in isolated config"
test "$(friladd --version)" = "friladd 0.2.3"
friladd registry add frilcraft "$FRILCRAFT_REGISTRY_URL" --global --default

echo "Validate dry-run through the configured default Registry without project writes"
friladd add envelope-reveal --project "$CONSUMER" --dry-run
test "$(find "$CONSUMER" -type f | wc -l | tr -d ' ')" = "0"

echo "Install all Registry components from the default Registry without --registry"
for item in animate stagger envelope-reveal wedding-journey image-compare flip-card step-flow balance-scale word-reveal metric-counter trend-line comparison-bars scene-transition progress-ring focus-zoom cue-track; do
  friladd add "$item" --project "$CONSUMER"
done

node --input-type=module - "$ROOT" "$CONSUMER" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
const [root, consumer] = process.argv.slice(2);
const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"));
const expected = registry.items.flatMap((item) => item.files.map((file) => file.target)).sort();
const actual = [];
function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute);
    else if (entry.isFile()) actual.push(relative(consumer, absolute).split("\\").join("/"));
    else throw new Error("Unexpected special file: " + absolute);
  }
}
walk(consumer);
assert.deepEqual(actual.sort(), expected);
for (const item of registry.items) {
  for (const file of item.files) {
    assert.deepEqual(
      readFileSync(join(consumer, file.target)),
      readFileSync(join(root, file.source)),
      "Installed bytes differ for " + file.target,
    );
  }
}
console.log(`FrilAdd installed all ${registry.items.length} items (${expected.length} manifest files) with exact source bytes.`);
NODE

echo "Check that the explicit Registry alias also installs a selected component"
ALIAS_CONSUMER="$TEMP/alias-consumer"
mkdir -p "$ALIAS_CONSUMER"
friladd add frilcraft/flip-card --project "$ALIAS_CONSUMER"
node --input-type=module - "$ROOT" "$ALIAS_CONSUMER" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
const [root, consumer] = process.argv.slice(2);
const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"));
for (const file of registry.items.find((item) => item.name === "flip-card").files) {
  assert.deepEqual(readFileSync(join(consumer, file.target)), readFileSync(join(root, file.source)));
}
console.log("Qualified alias install matches the Registry Manifest.");
NODE

echo "Check that a repeated add refuses to overwrite installed files"
if friladd add envelope-reveal --project "$CONSUMER"; then
  echo "ERROR: repeated installation unexpectedly succeeded" >&2
  exit 1
fi

cat > "$CONSUMER/package.json" <<'JSON'
{
  "name": "friladd-independent-react-consumer",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": { "build": "tsc --noEmit && vite build" },
  "dependencies": {
    "cn": "^0.5.2",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.3.5",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "tailwindcss": "^4.3.5",
    "typescript": "^7.0.2",
    "vite": "^8.4.1"
  }
}
JSON
cat > "$CONSUMER/tsconfig.json" <<'JSON'
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vite/client"],
    "noEmit": true
  },
  "include": ["src"]
}
JSON
cat > "$CONSUMER/index.html" <<'HTML'
<!doctype html>
<html lang="en">
  <head><meta charset="UTF-8"/><title>FrilAdd independent consumer</title></head>
  <body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body>
</html>
HTML
mkdir -p "$CONSUMER/src"
cat > "$CONSUMER/src/main.tsx" <<'TSX'
import { createRoot } from "react-dom/client";
import { WordReveal } from "./components/word-reveal";
import { MetricCounter } from "./components/metric-counter";
import { TrendLine } from "./components/trend-line";
import { ComparisonBars } from "./components/comparison-bars";
import { SceneTransition } from "./components/scene-transition";
import { ProgressRing } from "./components/progress-ring";
import { FocusZoom } from "./components/focus-zoom";
import { CueTrack } from "./components/cue-track";
import { BalanceScale } from "./components/balance-scale";
import { Animate } from "./components/animate";
import { EnvelopeReveal } from "./components/envelope-reveal";
import { FlipCard } from "./components/flip-card";
import { ImageCompare } from "./components/image-compare";
import { StepFlow } from "./components/step-flow";
import "./components/wedding-journey/wedding-journey.css";
import { WeddingJourney } from "./components/wedding-journey";
import { Stagger } from "./components/stagger";
import "./consumer.css";

const element = document.getElementById("root");
if (!element) throw new Error("Missing root element");
createRoot(element).render(
  <>
    <EnvelopeReveal title="FrilAdd independent consumer verification" />
    <WeddingJourney names="FrilAdd Couple" locale="en" preview />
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
TSX
cat > "$CONSUMER/src/consumer.css" <<'CSS'
@import "tailwindcss";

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
CSS
cat > "$CONSUMER/vite.config.ts" <<'TS'
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

export default defineConfig({ plugins: [tailwindcss(), react()] });
TS

echo "Install pinned React consumer tooling and build the independent project"
(
  cd "$CONSUMER"
  npm install --no-audit --no-fund --save-exact \
    react@19.3.1 react-dom@19.3.1 cn@0.5.2 \
    vite@8.4.1 typescript@7.0.2 \
    tailwindcss@4.3.5 @tailwindcss/vite@4.3.5 \
    @vitejs/plugin-react@6.3.1 \
    @types/react@19.3.0 @types/react-dom@19.3.0
  npm run build
)
test -f "$CONSUMER/dist/index.html"
test -n "$(find "$CONSUMER/dist/assets" -name '*.js' -print -quit)"
test -n "$(find "$CONSUMER/dist/assets" -name '*.css' -print -quit)"
if grep -RE 'from ["'\'']frilcraft|@radix-ui/|from .three|@react-three/(fiber|drei)' "$CONSUMER/src/components"; then
  echo "ERROR: installed component requires FrilCraft workspace, Radix, or Three.js" >&2
  exit 1
fi
for pattern in 'perspective:850px' '--fc-image-compare-position' 'perspective:1100px' '--fc-step-flow-accent' '\.fc-wedding-journey'; do
  if ! grep -R -E -q -- "$pattern" "$CONSUMER/dist/assets"/*.css; then
    echo "ERROR: built CSS is missing expected component pattern: $pattern" >&2
    exit 1
  fi
done

echo "FrilAdd 0.2.3 installation and independent React consumer build passed for all components."
