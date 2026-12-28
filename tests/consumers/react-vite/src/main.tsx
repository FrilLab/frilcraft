import { createRoot } from "react-dom/client";
import { WordReveal } from "frilcraft/interactive/word-reveal";
import { MetricCounter } from "frilcraft/interactive/metric-counter";
import { TrendLine } from "frilcraft/interactive/trend-line";
import { ComparisonBars } from "frilcraft/interactive/comparison-bars";
import { BalanceScale } from "frilcraft/interactive/balance-scale";
import { EnvelopeReveal } from "frilcraft/interactive/envelope-reveal";
import { FlipCard } from "frilcraft/interactive/flip-card";
import { ImageCompare } from "frilcraft/interactive/image-compare";
import { StepFlow } from "frilcraft/interactive/step-flow";
import { WeddingJourney } from "frilcraft/interactive/wedding-journey";
import { Animate } from "frilcraft/motion/animate";
import { Stagger } from "frilcraft/motion/stagger";
import "frilcraft/interactive/wedding-journey.css";
import "./consumer.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Consumer root element was not found.");
}

createRoot(root).render(
  <main className="mx-auto grid max-w-2xl gap-12 px-4 py-16">
    <h1>Independent React consumer</h1>
    <EnvelopeReveal title="Consumer validation" message="This imports the built package with Tailwind CSS v4." />
    <WeddingJourney names="Wedding Journey consumer" locale="en" preview />
    <ImageCompare
      before="/before.png"
      after="/after.png"
      beforeAlt="Before sample"
      afterAlt="After sample"
    />
    <FlipCard front="Front side" back="Back side" />
    <StepFlow steps={[{ id: "s1", title: "Step 1" }, { id: "s2", title: "Step 2" }]} />
    <WordReveal text="Ready for launch" />
    <MetricCounter to={147} />
    <TrendLine label="Total" points={[{label:"June",value:5},{label:"July",value:8}]} />
    <ComparisonBars items={[{label:"Change",value:-3}]} />
    <BalanceScale left="Left side" right="Right side" leftWeight={2} />
    <Animate type="slide"><p>Animated content</p></Animate>
    <Stagger as="ul" itemAs="li" time={120}><p>First</p><p>Second</p></Stagger>
  </main>,
);
