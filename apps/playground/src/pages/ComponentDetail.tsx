import { useEffect, useMemo, useState } from "react";
import RotateCcw from "lucide-react/icons/rotate-ccw";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ComponentCatalogEntry, ComponentDetailRegistration, PlaygroundProps, PlaygroundValue } from "../catalog/index.js";
import { componentCategories, componentTags } from "../catalog/metadata.js";
import { CodeBlock } from "../components/CopyButton.js";
import { FrilAddGuide, PackageGuide, SourceGuide } from "../components/InstallGuide.js";
import { PropertyControls } from "../components/PropertyControls.js";
import { SiteLink } from "../lib/navigation.js";
import { PUBLISHED_PACKAGE_VERSION } from "../lib/package-release.js";

type InstallMethod = "friladd" | "source" | "npm";
type LoadState =
  | { status: "loading" }
  | { status: "loaded"; detail: ComponentDetailRegistration }
  | { status: "error" };

/** Show one component. Its implementation loads only after its route is selected. */
export function ComponentDetail({ selectedComponent }: { selectedComponent: ComponentCatalogEntry }) {
  const [attempt, setAttempt] = useState(0);
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    setLoadState({ status: "loading" });
    selectedComponent.load().then(
      (detail) => { if (active) setLoadState({ status: "loaded", detail }); },
      () => { if (active) setLoadState({ status: "error" }); },
    );
    return () => { active = false; };
  }, [selectedComponent, attempt]);

  return (
    <div className="pb-20">
      <nav className="pt-6 text-sm text-muted-foreground" aria-label="Breadcrumb">
        <SiteLink className="transition-colors hover:text-foreground" href="/">All components</SiteLink>
        <span className="mx-2" aria-hidden="true">/</span>
        <span className="text-foreground" aria-current="page">{selectedComponent.name}</span>
      </nav>

      <header className="py-8">
        <h1 className="text-4xl font-bold tracking-tight">{selectedComponent.name}</h1>
        <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">{selectedComponent.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <SiteLink className="hover:text-foreground hover:underline" href={`/?category=${selectedComponent.category}`}>{componentCategories[selectedComponent.category]}</SiteLink>
          {selectedComponent.tags.map((tag) => (
            <SiteLink className="hover:text-foreground hover:underline" key={tag} href={`/?tag=${tag}`}>{componentTags[tag]}</SiteLink>
          ))}
          <span className="flex gap-1.5">
            <span className="sr-only">Built with </span>
            {selectedComponent.badges.map((badge) => <Badge key={badge}>{badge}</Badge>)}
          </span>
        </div>
      </header>

      {loadState.status === "loading" && (
        <p className="grid min-h-[480px] place-items-center rounded-lg border bg-card text-sm text-muted-foreground" role="status">Loading {selectedComponent.name}…</p>
      )}
      {loadState.status === "error" && (
        <div className="rounded-lg border bg-card px-6 py-16 text-center" role="alert">
          <p className="font-semibold">Could not load {selectedComponent.name}.</p>
          <p className="mt-1 text-sm text-muted-foreground">Check your connection and try again.</p>
          <Button className="mt-5" variant="outline" onClick={() => setAttempt((value) => value + 1)}>Try again</Button>
        </div>
      )}
      {loadState.status === "loaded" && <ComponentEditor selectedComponent={selectedComponent} detail={loadState.detail} />}
    </div>
  );
}

/** Connect the preview, properties, and usage code to one set of values. */
function ComponentEditor({ selectedComponent, detail }: { selectedComponent: ComponentCatalogEntry; detail: ComponentDetailRegistration }) {
  const [values, setValues] = useState<PlaygroundProps>(detail.defaultProps);
  // Reset also restarts internal state such as an opened envelope or an unfinished number.
  const [resetCount, setResetCount] = useState(0);
  const [method, setMethod] = useState<InstallMethod>("friladd");

  const usageCode = useMemo(
    () => detail.generateUsageCode(values, method === "npm" ? "package" : "source"),
    [detail, values, method],
  );

  const updateProperty = (key: string, value: PlaygroundValue) => setValues((current) => ({ ...current, [key]: value }));
  const reset = () => {
    setValues(detail.defaultProps);
    setResetCount((count) => count + 1);
  };

  return (
    <>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="min-w-0 overflow-hidden rounded-lg border bg-card" aria-labelledby="preview-title">
          <h2 id="preview-title" className="flex h-12 items-center border-b px-4 text-sm font-semibold">Preview</h2>
          <div className="grid min-h-[320px] items-center overflow-hidden sm:min-h-[480px] p-4 sm:p-8" key={resetCount}>
            <div className="min-w-0">{detail.render(values, { onPropChange: updateProperty })}</div>
          </div>
          <p className="border-t px-4 py-3 text-sm leading-6 text-muted-foreground">{detail.previewHint}</p>
        </section>

        <section className="rounded-lg border bg-card" aria-labelledby="properties-title">
          <div className="flex h-12 items-center justify-between border-b pr-2 pl-4">
            <h2 id="properties-title" className="text-sm font-semibold">Properties</h2>
            <Button variant="ghost" size="sm" onClick={reset}><RotateCcw aria-hidden="true" />Reset</Button>
          </div>
          <PropertyControls key={resetCount} componentId={selectedComponent.id} controls={detail.controls} values={values} onChange={updateProperty} />
        </section>
      </div>

      <section className="mt-12" aria-labelledby="use-title">
        <h2 id="use-title" className="mb-4 text-2xl font-bold tracking-tight">Use it in your project</h2>
        <Tabs value={method} onValueChange={(value) => setMethod(value as InstallMethod)}>
          <TabsList aria-label="Installation method">
            <TabsTrigger value="friladd">FrilAdd</TabsTrigger>
            <TabsTrigger value="source">Source</TabsTrigger>
            <TabsTrigger value="npm">npm</TabsTrigger>
          </TabsList>
          {(["friladd", "source", "npm"] as const).map((tab) => (
            <TabsContent className="grid gap-8" key={tab} value={tab}>
              <CodeBlock title="Usage" code={usageCode} copyLabel="Copy usage code" />
              <div className="grid min-w-0 gap-4">
                <h3 className="text-lg font-semibold">Setup</h3>
                {tab === "friladd" && <FrilAddGuide component={selectedComponent} setup={detail.sourceSetup} />}
                {tab === "source" && <SourceGuide component={selectedComponent} detail={detail} />}
                {tab === "npm" && <PackageGuide publishedVersion={PUBLISHED_PACKAGE_VERSION} />}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </section>
    </>
  );
}
