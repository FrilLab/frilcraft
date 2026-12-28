import { useEffect } from "react";
import ArrowUpRight from "lucide-react/icons/arrow-up-right";
import { TooltipProvider } from "@/components/ui/tooltip";
import { componentCatalog } from "./catalog/index.js";
import { ThemeToggle } from "./components/ThemeToggle.js";
import { SiteLink, useLocation } from "./lib/navigation.js";
import { ComponentDetail } from "./pages/ComponentDetail.js";
import { ComponentGallery } from "./pages/ComponentGallery.js";
import { ExamplesPage } from "./pages/ExamplesPage.js";

/** App owns the site shell and URL routing. */
function App() {
  const location = useLocation();
  const segments = location.pathname.split("/").filter(Boolean);
  const onGallery = segments.length === 0;
  const onExamples = segments.length === 1 && segments[0] === "examples";
  const selectedComponent = segments.length === 2 && segments[0] === "components"
    ? componentCatalog.find((component) => component.id === segments[1])
    : undefined;
  const pageTitle = onGallery ? "FrilCraft Playground" : `${onExamples ? "Examples" : selectedComponent?.name ?? "Not found"} · FrilCraft`;

  useEffect(() => { document.title = pageTitle; }, [pageTitle]);

  return (
    <TooltipProvider>
      <div className="flex min-h-screen flex-col">
        <header className="border-b">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
            <SiteLink className="text-xl font-bold tracking-tight" href="/" aria-label="FrilCraft home">
              <span className="text-brand-fril">Fril</span><span className="text-brand-craft">Craft</span>
            </SiteLink>
            <nav className="flex items-center gap-2" aria-label="Main navigation">
              <SiteLink className="px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current]:text-foreground" href="/examples" aria-current={onExamples ? "page" : undefined}>Examples</SiteLink>
              <a className="inline-flex items-center gap-1 px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" href="https://github.com/FrilLab/frilcraft" target="_blank" rel="noreferrer">
                GitHub<ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
              <ThemeToggle />
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6">
          {onGallery ? (
            <ComponentGallery search={location.search} />
          ) : onExamples ? (
            <ExamplesPage />
          ) : selectedComponent ? (
            <ComponentDetail key={selectedComponent.id} selectedComponent={selectedComponent} />
          ) : (
            <div className="py-20">
              <h1 className="text-4xl font-bold tracking-tight">Component not found.</h1>
              <p className="mt-4 text-muted-foreground">There is no component at this address.</p>
              <SiteLink className="mt-6 inline-block font-medium underline underline-offset-4" href="/">Back to all components</SiteLink>
            </div>
          )}
        </main>
        <footer className="border-t">
          <p className="mx-auto w-full max-w-7xl px-4 py-6 text-sm text-muted-foreground sm:px-6">FrilCraft is open source under the MIT License.</p>
        </footer>
      </div>
    </TooltipProvider>
  );
}

export default App;
