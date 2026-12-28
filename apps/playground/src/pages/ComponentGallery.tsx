import { useEffect, useRef, useState } from "react";
import Search from "lucide-react/icons/search";
import X from "lucide-react/icons/x";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { componentCatalog } from "../catalog/index.js";
import type { ComponentCatalogEntry } from "../catalog/index.js";
import { filterComponents, getCategoryOptions, getTagOptions, parseGalleryFilters, serializeGalleryFilters } from "../catalog/filter.js";
import type { GalleryFilters } from "../catalog/filter.js";
import { componentCategories, componentTags } from "../catalog/metadata.js";
import { toPublicPath } from "../lib/base-path.js";
import { SiteLink } from "../lib/navigation.js";

function updateGalleryUrl(filters: GalleryFilters, mode: "push" | "replace") {
  const query = serializeGalleryFilters(filters);
  const next = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next === current) return;
  window.history[mode === "push" ? "pushState" : "replaceState"](null, "", next);
  window.dispatchEvent(new Event("frilcraft:navigate"));
}

function FilterButton({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: string }) {
  return (
    <Button
      variant="outline"
      size="sm"
      aria-pressed={pressed}
      className={cn(pressed && "border-primary bg-primary text-primary-foreground hover:bg-primary/90")}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

function ComponentCard({ component }: { component: ComponentCatalogEntry }) {
  // Only the card in use moves, and only when the visitor accepts motion. Browsers do not
  // reliably pass that preference to an SVG inside an image, so check it here.
  const [active, setActive] = useState(false);
  const activate = () => setActive(!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const image = active && component.motionImage ? component.motionImage : component.previewImage;
  return (
    <article
      onPointerEnter={activate}
      onPointerLeave={() => setActive(false)}
      onFocus={activate}
      onBlur={() => setActive(false)}
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card transition-colors focus-within:border-foreground hover:border-foreground"
    >
      <div className="aspect-[8/5] overflow-hidden border-b bg-muted">
        {image && (
          <img className="size-full object-cover" src={toPublicPath(image)} alt="" width={640} height={400} loading="lazy" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-lg font-semibold tracking-tight">
          <SiteLink className="after:absolute after:inset-0 group-hover:text-brand-fril" href={`/components/${component.id}`}>{component.name}</SiteLink>
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{component.description}</p>
        <p className="mt-auto flex flex-wrap gap-1.5 pt-4">
          <span className="sr-only">Filed under </span>
          {[componentCategories[component.category], ...component.tags.map((tag) => componentTags[tag])].map((label) => (
            <Badge key={label}>{label}</Badge>
          ))}
        </p>
      </div>
    </article>
  );
}

/** Gallery cards and filters use static metadata; detail loaders stay untouched. */
export function ComponentGallery({ search }: { search: string }) {
  const filters = parseGalleryFilters(search);
  const categories = getCategoryOptions(componentCatalog);
  const tags = getTagOptions(componentCatalog);
  const visibleComponents = filterComponents(componentCatalog, filters);
  const searchSession = useRef(false);
  const hasActiveFilters = filters.query.trim().length > 0 || filters.category !== "all" || filters.tags.length > 0;

  useEffect(() => {
    const resetSearchSession = () => { searchSession.current = false; };
    window.addEventListener("popstate", resetSearchSession);
    return () => window.removeEventListener("popstate", resetSearchSession);
  }, []);

  const setFilters = (next: GalleryFilters) => {
    searchSession.current = false;
    updateGalleryUrl(next, "push");
  };

  const updateSearch = (query: string) => {
    // One history entry per search, not one per keystroke.
    updateGalleryUrl({ ...filters, query }, searchSession.current ? "replace" : "push");
    searchSession.current = true;
  };

  const toggleTag = (tag: GalleryFilters["tags"][number]) => setFilters({
    ...filters,
    tags: filters.tags.includes(tag) ? filters.tags.filter((selected) => selected !== tag) : [...filters.tags, tag],
  });

  return (
    <div className="pb-20">
      <section className="py-10 sm:py-14" aria-labelledby="gallery-title">
        <h1 id="gallery-title" className="text-4xl font-bold tracking-tight sm:text-5xl">Motion and interaction for React</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">Try each component, change its properties, and take the code into your own project.</p>
      </section>

      <section className="grid gap-4" aria-label="Find a component">
        <div className="relative max-w-xl">
          <label className="sr-only" htmlFor="component-search">Find a component</label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            className="h-10 pl-9"
            id="component-search"
            type="search"
            value={filters.query}
            placeholder="Search by name, category, or tag"
            onChange={(event) => updateSearch(event.target.value)}
            onFocus={() => { searchSession.current = false; }}
            onBlur={() => { searchSession.current = false; }}
          />
        </div>
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Category</legend>
          <span className="w-20 text-sm text-muted-foreground" aria-hidden="true">Category</span>
          {categories.map((category) => (
            <FilterButton key={category.id} pressed={filters.category === category.id} onClick={() => setFilters({ ...filters, category: category.id })}>
              {category.label}
            </FilterButton>
          ))}
        </fieldset>
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Tags</legend>
          <span className="w-20 text-sm text-muted-foreground" aria-hidden="true">Tags</span>
          {tags.map((tag) => (
            <FilterButton key={tag.id} pressed={filters.tags.includes(tag.id)} onClick={() => toggleTag(tag.id)}>
              {tag.label}
            </FilterButton>
          ))}
        </fieldset>
      </section>

      <div className="mt-8 flex min-h-9 items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground" role="status">
          {visibleComponents.length} {visibleComponents.length === 1 ? "component" : "components"}
        </p>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={() => setFilters({ query: "", category: "all", tags: [] })}>
            <X aria-hidden="true" />Clear filters
          </Button>
        )}
      </div>

      {visibleComponents.length > 0 ? (
        <div className="mt-3 grid gap-6 sm:grid-cols-2">
          {visibleComponents.map((component) => <ComponentCard key={component.id} component={component} />)}
        </div>
      ) : (
        <div className="mt-3 rounded-lg border border-dashed px-6 py-16 text-center">
          <h2 className="text-lg font-semibold">No components found</h2>
          <p className="mt-1 text-sm text-muted-foreground">Try another search, or clear the filters to see every component.</p>
        </div>
      )}
    </div>
  );
}
