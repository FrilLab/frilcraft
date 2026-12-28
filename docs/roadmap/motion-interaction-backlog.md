# Motion and interaction backlog

Review this list before proposing another component. Fold variations in direction, color, easing and speed into existing options. Keep a separate item only if the task, interaction model or data contract changes.

## Selection evidence

- The [FrilRemotion frame primitives](https://github.com/FrilLab/frilremotion/commit/93cdec1), [examples](https://github.com/FrilLab/frilremotion/commit/457ea58) and [illustrated layouts](https://github.com/FrilLab/frilremotion/commit/cb34189) show recurring entrance offsets, progress clamping and sequence timing. The educational example uses line and bar charts. Security news uses stagger, fades and a slide. Product introductions combine cards and comparisons. These patterns favor deterministic positions, signed comparisons and reusable child transitions.
- FrilDay's routine charts and timers and FrilLab's hero words give those patterns a second surface. FrilStudio's landing page connects visibility and scroll to scenes. FrilAssets has a model viewer with loading states. FrilAdd v1 requires unique destinations, so a small sibling clock travels with each copy.
- [Linear](https://linear.app/docs/editor) and [Raycast](https://www.raycast.com/core-features/quicklinks) show the value of direct keyboard paths. [Vercel](https://vercel.com/docs/deployments/managing-deployments) gives status a concrete task. [Stripe](https://stripe.com/) puts data in product context. Apply these lessons with keyboard inspection, stable labels and realistic report examples.
- [Apple](https://developer.apple.com/videos/play/wwdc2024/10145/) and [Motion](https://motion.dev/docs/react-layout-animations) connect spatial continuity with layout changes. [Framer](https://www.framer.com/academy/lessons/scroll-transforms) and [GSAP](https://gsap.com/docs/v3/Plugins/ScrollTrigger/getTween%28%29/) connect scrolling to a timeline. Keep the playhead independent of the input device. A host can supply page progress or a [Remotion frame](https://www.remotion.dev/docs/animating-properties).
- [Observable Plot](https://old.observablehq.com/plot/features/interactions) motivates nearest-point inspection. [React Bits](https://reactbits.dev/text-animations/split-text) and [Magic UI](https://magicui.design/docs/components/number-ticker) demonstrate focused typography tools. [Aceternity UI](https://ui.aceternity.com/components/3d-card-effect) suggests a pointer depth effect, with lower video utility. Follow [W3C motion guidance](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) by allowing reduced motion and explicit frame selection.

## Evaluation

These are design estimates based on the workflows above, without usage telemetry. Each digit runs from 1 (low) to 3 (high). Read the groups left to right.

- **Value** measures estimated frequency, engineering time saved, reuse, visual impact and differentiation.
- **Fit** measures web utility, video utility and asset independence. A score of 1 for video usually means a recorded gesture or layout measurement would be required.
- **Cost** measures implementation complexity, ongoing performance and maintenance burden, and overlap with existing functionality. Lower is better here.

P0 covers frequent multi-surface tasks that work without media or runtime dependencies. P1 fills adjacent needs. P2 needs a more specific consumer, more expensive layout work or stronger differentiation. Priorities reflect the tradeoffs across groups. The API column sketches the defining props. See [motion documentation](../components/motion.md) for implemented behavior.

| Priority / status | Feature | Problem and use | API sketch | Value | Fit | Cost | Relationship |
|---|---|---|---|---|---|---|---|
| P0 built | Word Reveal | Sequence a localized headline without cutting emoji | text, unit, stagger | 33332 | 333 | 211 | Replaces per-title spans |
| P0 built | Metric Counter | Keep revenue aligned while counting | from, to, locale | 33322 | 333 | 111 | Exact text alongside charts |
| P0 built | Trend Line | Trace adoption and inspect a month | points, inspectable | 33333 | 333 | 221 | Continuous series |
| P0 built | Comparison Bars | Compare signed channel changes | items, unit | 33332 | 333 | 211 | Extends beyond Balance Scale pairs |
| P0 planned | Scene Transition | Maintain context between product views | from, to, effect | 33332 | 333 | 211 | General scene switch beyond Flip Card |
| P0 planned | Stagger Group | Coordinate arbitrary inbox rows | children, stagger | 33332 | 333 | 212 | Layout counterpart of Word Reveal |
| P0 planned | Focus Zoom | Bring a dashboard detail closer | children, x, y, zoom | 23333 | 333 | 211 | Single surface, unlike Image Compare |
| P0 planned | Cue Track | Synchronize phrases with narration | cues, duration | 23333 | 333 | 211 | Time spans beyond entrance order |
| P1 open | Status switch | Keep progress, success and error feedback aligned | state, children | 33322 | 323 | 212 | Specialize scene changes for announcements |
| P1 open | Reorder list | Preserve row identity while sorting tasks | items, getKey | 33332 | 313 | 331 | Stagger handles entrance only |
| P1 open | Scroll chapter | Connect reading position to pinned diagrams | chapters, onProgress | 23333 | 323 | 321 | Feeds the shared timeline |
| P1 open | Progress ring | Show elapsed focus time and remaining budget | value, max, children | 32322 | 333 | 112 | Radial metric |
| P1 open | Ranked race | Explain changing leaderboard order | snapshots, keyBy | 23333 | 333 | 332 | Adds reordering to bars |
| P1 open | Annotation path | Draw an educational callout toward a detail | points, label | 23333 | 333 | 221 | Complements Focus Zoom |
| P1 open | Code walkthrough | Explain a diff by moving emphasis between lines | lines, ranges | 23332 | 333 | 222 | Timed code cues |
| P1 open | Lower third | Introduce speakers with safe entry and exit | title, subline, hold | 22332 | 233 | 112 | Compose group and scene timing |
| P1 open | Quote marker | Highlight one claim inside wrapping prose | text, range | 23322 | 333 | 222 | Inline emphasis alongside captions |
| P1 open | Segmented selection | Track an active tab across variable widths | activeId, items | 33222 | 313 | 221 | Complements Step Flow |
| P1 open | Time scrub strip | Seek chapters with snapping and keyboard steps | marks, value, onSeek | 23323 | 323 | 221 | Generalize preview transport after demand |
| P1 open | Swipe action | Reveal archive actions with cancel and undo | actions, threshold | 33222 | 313 | 321 | Distinct from comparison dragging |
| P2 open | Depth card | Follow pointer tilt on an asset preview | children, tilt | 22331 | 323 | 222 | Evaluate against Flip Card |
| P2 open | Perspective deck | Browse a stack of editorial stories | items, index | 22332 | 323 | 322 | Builds on card depth |
| P2 open | Orbit diagram | Explain relationships around a central topic | nodes, radius | 12333 | 333 | 321 | Nonlinear alternative to Step Flow |
| P2 open | Model turntable | Review optional 3D assets | model, angle | 12333 | 331 | 331 | Requires Stage and real model use |
| P2 open | Drag spring | Express resistance at sheet boundaries | bounds, onRelease | 22332 | 313 | 331 | Gesture layer for swipe |
| P2 open | Shared element | Connect a thumbnail and full page | layoutId, active | 33333 | 313 | 332 | Needs cross-layout measurement |
| P2 open | Spotlight tour | Introduce controls while managing focus | steps, active | 23232 | 323 | 332 | Focus Zoom plus dialog semantics |
| P2 open | Change histogram | Explore frequency buckets in reports | bins, cursor | 22322 | 333 | 223 | Check for reuse of bars |
| P2 open | Milestone map | Orient viewers on a dated timeline | events, current | 22332 | 333 | 223 | Check for reuse of Step Flow |
| P2 open | Rolling credits | Fit contributor lists to an exact runtime | rows, viewport | 12322 | 233 | 221 | Measured continuous movement |
| P2 open | Seeded burst | Celebrate a completed task reproducibly | seed, count | 22231 | 333 | 231 | Decorative completion effect |
| P2 open | Masked gallery | Navigate stories through a moving aperture | slides, active | 22332 | 332 | 223 | Try a scene effect first |
