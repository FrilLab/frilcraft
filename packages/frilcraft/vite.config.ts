import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    lib: {
      entry: {
        index: "src/index.ts",
        "interactive/index": "src/interactive/index.ts",
        "interactive/envelope-reveal": "src/interactive/envelope-reveal/index.ts",
        "interactive/wedding-journey": "src/interactive/wedding-journey/package-entry.tsx",
        "interactive/image-compare": "src/interactive/image-compare/index.ts",
        "interactive/flip-card": "src/interactive/flip-card/index.ts",
        "interactive/step-flow": "src/interactive/step-flow/index.ts",
        "interactive/balance-scale": "src/interactive/balance-scale/index.ts",
        "motion/index": "src/motion/index.ts",
        "motion/animate": "src/motion/animate-entry.ts",
        "motion/stagger": "src/motion/stagger-entry.ts",
        "interactive/word-reveal": "src/interactive/motion/WordReveal.tsx",
        "interactive/metric-counter": "src/interactive/motion/MetricCounter.tsx",
        "interactive/trend-line": "src/interactive/motion/TrendLine.tsx",
        "interactive/comparison-bars": "src/interactive/motion/ComparisonBars.tsx",
        "interactive/playback": "src/interactive/motion/playback.ts",
        "interactive/scene-transition": "src/interactive/motion/SceneTransition.tsx",
        "interactive/progress-ring": "src/interactive/motion/ProgressRing.tsx",
        "interactive/focus-zoom": "src/interactive/motion/FocusZoom.tsx",
        "interactive/cue-track": "src/interactive/motion/CueTrack.tsx",
      },
      formats: ["es"],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: ["react", "react/jsx-runtime", "cn"],
      // Every entry holds client components or hooks, so Next.js must treat it as a client module.
      output: { banner: '"use client";' },
      onwarn(warning, warn) {
        if (warning.code === "MODULE_LEVEL_DIRECTIVE" && warning.message.includes('"use client"')) return;
        warn(warning);
      },
    },
    outDir: "dist",
    emptyOutDir: true,
  },
});
