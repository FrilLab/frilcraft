import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

type LoadState<Module> =
  | { status: "loading" }
  | { status: "loaded"; module: Module }
  | { status: "error" };

/** Load a module when it is first shown, with a retry when that fails. `load` must be stable. */
export function Lazy<Module>({ name, load, children }: {
  name: string;
  load: () => Promise<Module>;
  children: (module: Module) => ReactNode;
}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState<Module>>({ status: "loading" });

  useEffect(() => {
    let active = true;
    setState({ status: "loading" });
    load().then(
      (module) => { if (active) setState({ status: "loaded", module }); },
      () => { if (active) setState({ status: "error" }); },
    );
    return () => { active = false; };
  }, [load, attempt]);

  if (state.status === "loaded") return children(state.module);
  if (state.status === "loading") {
    return <p className="grid min-h-[480px] place-items-center rounded-lg border bg-card text-sm text-muted-foreground" role="status">Loading {name}…</p>;
  }
  return (
    <div className="rounded-lg border bg-card px-6 py-16 text-center" role="alert">
      <p className="font-semibold">Could not load {name}.</p>
      <p className="mt-1 text-sm text-muted-foreground">Check your connection and try again.</p>
      <Button className="mt-5" variant="outline" onClick={() => setAttempt((value) => value + 1)}>Try again</Button>
    </div>
  );
}
