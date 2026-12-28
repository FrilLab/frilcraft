import { Lazy } from "../components/Lazy.js";

const loadExamples = () => import("../examples/index.js");

export function ExamplesPage() {
  return (
    <div className="pb-20">
      <header className="py-10 sm:py-14">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Examples</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">Built only with FrilCraft components and Tailwind CSS. No images.</p>
      </header>
      <Lazy name="examples" load={loadExamples}>{({ Examples }) => <Examples />}</Lazy>
    </div>
  );
}
