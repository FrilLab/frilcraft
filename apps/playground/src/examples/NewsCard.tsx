import { FlipCard } from "frilcraft/interactive/flip-card";

/** A headline that turns over to show its summary. */
export function NewsCard() {
  return (
    <FlipCard
      axis="x"
      className="max-w-sm"
      faceClassName="items-start justify-start px-6 pt-6 text-left"
      showBackLabel="Read the summary"
      showFrontLabel="Back to the headline"
      front={
        <>
          <p className="text-xs font-medium tracking-wide text-[#1677b8] uppercase">City</p>
          <h3 className="text-2xl leading-tight font-semibold tracking-tight">The central library will stay open all night</h3>
          <p className="text-sm text-[#575757]">3 min read</p>
        </>
      }
      back={
        <>
          <h3 className="font-semibold">In short</h3>
          <ul className="grid list-disc gap-1.5 pl-4 text-sm leading-6">
            <li>The reading room opens around the clock from March.</li>
            <li>Night visitors need a free library card.</li>
            <li>The trial runs for six months.</li>
          </ul>
        </>
      }
    />
  );
}
