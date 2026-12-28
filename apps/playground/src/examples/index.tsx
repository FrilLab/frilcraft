import { useState } from "react";
import type { ReactNode } from "react";
import { usePlayback } from "frilcraft/motion/animate";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "../components/CopyButton.js";
import { PlaybackControls } from "../components/PlaybackControls.js";
import { SiteLink } from "../lib/navigation.js";
import { IssueMenu } from "./IssueMenu.js";
import { NewsCard } from "./NewsCard.js";
import { sceneFps, sceneFrames, VideoScene } from "./VideoScene.js";
import type { exampleSources } from "./source.js";

type ExampleFile = keyof typeof exampleSources;

function ExampleCode({ file }: { file: ExampleFile }) {
  const [state, setState] = useState<"closed" | "loading" | "error" | { code: string }>("closed");
  const open = typeof state === "object";
  const toggle = () => {
    if (open) return setState("closed");
    setState("loading");
    import("./source.js").then(({ exampleSources: sources }) => setState({ code: sources[file] }), () => setState("error"));
  };
  return (
    <div className="grid min-w-0 gap-3">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" aria-expanded={open} aria-label={`${open ? "Hide" : "View"} ${file}`} onClick={toggle}>{open ? "Hide code" : "View code"}</Button>
        {state === "error" && <span className="text-sm" role="alert">The code could not be loaded. Try again.</span>}
      </div>
      {open && <CodeBlock title={file} code={state.code} copyLabel={`Copy ${file}`} />}
    </div>
  );
}

function Example({ title, description, components, file, children }: {
  title: string;
  description: string;
  components: readonly { id: string; name: string }[];
  file: ExampleFile;
  children: ReactNode;
}) {
  return (
    <section className="grid min-w-0 gap-4" aria-label={title}>
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {description} Uses{" "}
          {components.map(({ id, name }, index) => (
            <span key={id}>{index > 0 && " and "}<SiteLink className="font-medium text-foreground underline underline-offset-4" href={`/components/${id}`}>{name}</SiteLink></span>
          ))}.
        </p>
      </div>
      <div className="overflow-hidden rounded-lg border bg-card p-4 sm:p-8">{children}</div>
      <ExampleCode file={file} />
    </section>
  );
}

/** The browser clock only picks a frame number; the scene draws whatever frame it gets. */
function VideoPlayer() {
  const lastFrame = sceneFrames - 1;
  const playback = usePlayback({ duration: (lastFrame / sceneFps) * 1000, initialTime: (45 / sceneFps) * 1000 });
  const frame = Math.min(lastFrame, Math.floor((playback.time / 1000) * sceneFps + 1e-6));
  return (
    <div className="grid gap-6">
      <VideoScene frame={frame} fps={sceneFps} />
      <PlaybackControls
        playback={playback}
        label="Frame"
        position={frame}
        max={lastFrame}
        text={`${frame} / ${lastFrame}`}
        onSeek={(next) => playback.seek((next / sceneFps) * 1000)}
      />
    </div>
  );
}

const flipCard = { id: "flip-card", name: "Flip Card" };
const stagger = { id: "stagger", name: "Stagger" };

export function Examples() {
  return (
    <div className="grid gap-14">
      <Example title="Product menu" description="Open the menu and choose a status." components={[stagger]} file="IssueMenu.tsx"><IssueMenu /></Example>
      <Example title="News card" description="Click the headline to read the summary." components={[flipCard]} file="NewsCard.tsx"><NewsCard /></Example>
      <Example title="Video scene" description="Choose any frame. The scene is a function of the frame number." components={[stagger, flipCard]} file="VideoScene.tsx"><VideoPlayer /></Example>
    </div>
  );
}
