import { useEffect, useRef, useState } from "react";
import Check from "lucide-react/icons/check";
import Copy from "lucide-react/icons/copy";
import { Button } from "@/components/ui/button";

type CopyState = "idle" | "copied" | "failed";

/** Copy text and report the result next to the button. */
export function CopyButton({ text, label, children = "Copy" }: { text: string; label: string; children?: string }) {
  const [state, setState] = useState<CopyState>("idle");
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);
  useEffect(() => setState("idle"), [text]);

  const copy = async () => {
    window.clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
      resetTimer.current = window.setTimeout(() => setState("idle"), 2500);
    } catch {
      setState("failed");
    }
  };

  return (
    <span className="flex shrink-0 items-center gap-2">
      <span className="text-xs text-muted-foreground" role="status">
        {state === "copied" ? "Copied" : state === "failed" ? "Copy failed. Select the text and copy it manually." : ""}
      </span>
      <Button variant="outline" size="sm" aria-label={label} onClick={copy}>
        {state === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {children}
      </Button>
    </span>
  );
}

/** A titled code panel with its own copy action. */
export function CodeBlock({ title, code, copyLabel }: { title: string; code: string; copyLabel: string }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-lg border bg-card" aria-label={title}>
      <div className="flex min-h-12 items-center justify-between gap-3 border-b py-2 pr-2 pl-4">
        <h4 className="min-w-0 truncate text-sm font-medium">{title}</h4>
        <CopyButton text={code} label={copyLabel} />
      </div>
      <pre className="max-h-[440px] overflow-auto p-4 font-mono text-[13px] leading-6" tabIndex={0}><code>{code}</code></pre>
    </section>
  );
}
