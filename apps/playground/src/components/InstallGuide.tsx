import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ComponentCatalogEntry, ComponentDetailRegistration, SourceFile } from "../catalog/index.js";
import { CodeBlock, CopyButton } from "./CopyButton.js";
import {
  createFrilAddComponentCommand,
  createFrilAddQualifiedComponentCommand,
  createFrilAddRegistrationCommand,
} from "../lib/friladd.js";
import { PACKAGE_NAME } from "../lib/package-release.js";

const tailwindGuide = "https://tailwindcss.com/docs/installation/using-vite";

/** Packages and CSS that copied source needs; FrilAdd does not install these. */
function ProjectSetup({ id, setup }: { id: string; setup: ComponentDetailRegistration["sourceSetup"] }) {
  if (!setup.tailwind && !setup.stylesheet) {
    return <p className="text-sm leading-6 text-muted-foreground">This component needs only React 19. It uses inline styles, so there is no CSS to set up.</p>;
  }
  if (!setup.tailwind) {
    return <p className="text-sm leading-6 text-muted-foreground">This component needs React 19 and the stylesheet imported in the usage code. It has no other dependencies.</p>;
  }
  const commands = [
    `npm install ${setup.dependencies.join(" ")}`,
    "npm install -D tailwindcss @tailwindcss/vite",
  ].join("\n");
  return (
    <>
      <p className="text-sm leading-6 text-muted-foreground">
        The copied files need React 19 and Tailwind CSS v4. Add the Tailwind plugin to your build as described in the{" "}
        <a className="font-medium text-foreground underline underline-offset-4" href={tailwindGuide} target="_blank" rel="noreferrer">Tailwind guide for Vite</a>.
      </p>
      <CodeBlock title="Dependencies" code={commands} copyLabel="Copy dependency commands" />
      <CodeBlock title="src/app.css" code={`@import "tailwindcss";\n@source "./components/${id}";`} copyLabel="Copy Tailwind stylesheet" />
    </>
  );
}

export function FrilAddGuide({ component, setup }: { component: ComponentCatalogEntry; setup: ComponentDetailRegistration["sourceSetup"] }) {
  if (!component.installable) {
    return <p className="text-sm text-muted-foreground">This component is not in the FrilCraft Registry. Copy its source files instead.</p>;
  }
  return (
    <div className="grid gap-4">
      <p className="text-sm leading-6 text-muted-foreground">FrilAdd copies the component source and its license into <code className="font-mono text-foreground">src/components/{component.id}/</code>. You own the files and can edit them.</p>
      <CodeBlock title="1. Register FrilCraft once" code={createFrilAddRegistrationCommand()} copyLabel="Copy registration command" />
      <p className="text-sm leading-6 text-muted-foreground"><code className="font-mono text-foreground">--default</code> replaces your current default Registry. Leave it out to keep that Registry, then install with <code className="font-mono break-all text-foreground">{createFrilAddQualifiedComponentCommand(component.id)}</code>.</p>
      <CodeBlock title={`2. Add ${component.name}`} code={createFrilAddComponentCommand(component.id)} copyLabel="Copy install command" />
      <ProjectSetup id={component.id} setup={setup} />
    </div>
  );
}

type SourceState =
  | { status: "loading" }
  | { status: "loaded"; files: readonly SourceFile[] }
  | { status: "error" };

/** Source text is large, so it loads only when this panel opens. */
export function SourceGuide({ component, detail }: { component: ComponentCatalogEntry; detail: ComponentDetailRegistration }) {
  const [state, setState] = useState<SourceState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: "loading" });
    detail.loadSourceFiles().then(
      (files) => { if (active) setState({ status: "loaded", files }); },
      () => { if (active) setState({ status: "error" }); },
    );
    return () => { active = false; };
  }, [detail, attempt]);

  return (
    <div className="grid gap-4">
      <p className="text-sm leading-6 text-muted-foreground">Create these files in <code className="font-mono text-foreground">src/components/{component.id}/</code>. Keep the license with them.</p>
      {state.status === "loading" && <p className="text-sm text-muted-foreground" role="status">Loading source files…</p>}
      {state.status === "error" && (
        <div className="flex flex-wrap items-center gap-3 text-sm" role="alert">
          <span>The source files could not be loaded.</span>
          <Button variant="outline" size="sm" onClick={() => setAttempt((value) => value + 1)}>Try again</Button>
        </div>
      )}
      {state.status === "loaded" && (
        <ul className="divide-y overflow-hidden rounded-lg border bg-card">
          {state.files.map((file) => <SourceFileRow key={file.path} file={file} />)}
        </ul>
      )}
      <ProjectSetup id={component.id} setup={detail.sourceSetup} />
    </div>
  );
}

function SourceFileRow({ file }: { file: SourceFile }) {
  const [open, setOpen] = useState(false);
  const contentId = `source-${file.path}`;
  return (
    <li>
      <div className="flex items-center justify-between gap-3 py-2 pr-2 pl-4">
        <span className="min-w-0 truncate font-mono text-[13px]">{file.path}</span>
        <span className="flex shrink-0 items-center gap-2">
          <CopyButton text={file.content} label={`Copy ${file.path}`} />
          <Button variant="outline" size="sm" aria-expanded={open} aria-controls={contentId} aria-label={`${open ? "Hide" : "View"} ${file.path}`} onClick={() => setOpen(!open)}>
            {open ? "Hide" : "View"}
          </Button>
        </span>
      </div>
      <div id={contentId} hidden={!open}>
        {open && <pre className="max-h-[440px] overflow-auto border-t p-4 font-mono text-[13px] leading-6" tabIndex={0}><code>{file.content}</code></pre>}
      </div>
    </li>
  );
}

export function PackageGuide({ publishedVersion }: { publishedVersion: string | null }) {
  if (publishedVersion === null) {
    return (
      <p className="rounded-lg border bg-card p-4 text-sm leading-6">
        <strong className="font-semibold">Not on npm yet.</strong>{" "}
        <span className="text-muted-foreground">{PACKAGE_NAME} has no public release, so the import above works only inside the FrilCraft repository. Use FrilAdd or Source in your own project.</span>
      </p>
    );
  }
  return (
    <div className="grid gap-4">
      <CodeBlock title="Install" code={`npm install ${PACKAGE_NAME}@${publishedVersion}`} copyLabel="Copy npm install command" />
      <p className="text-sm leading-6 text-muted-foreground">Any stylesheet in the usage code works with or without Tailwind CSS.</p>
    </div>
  );
}
