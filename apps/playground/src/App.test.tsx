import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ts from "typescript-api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.js";
import { componentCatalog } from "./catalog/index.js";

function openRoute(path: string) {
  window.history.replaceState(null, "", path);
  return render(<App />);
}

async function openEnvelope() {
  const view = openRoute("/components/envelope-reveal");
  await screen.findByRole("button", { name: "Open the letter" });
  return view;
}

const usageCode = () => screen.getByRole("region", { name: "Usage" }).querySelector("code")!.textContent ?? "";
const cardNames = () => screen.queryAllByRole("article").map((card) => within(card).getByRole("link").textContent);

function mockClipboard(writeText = vi.fn().mockResolvedValue(undefined)) {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  return writeText;
}

async function historyMove(direction: "back" | "forward") {
  await act(async () => {
    await new Promise<void>((resolve) => {
      window.addEventListener("popstate", () => resolve(), { once: true });
      window.history[direction]();
    });
  });
}

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});

describe("gallery", () => {
  it("lists every registered component without loading its implementation", async () => {
    const loads = componentCatalog.map((entry) => vi.spyOn(entry, "load"));
    openRoute("/");

    expect(cardNames()).toEqual(componentCatalog.map(entry => entry.name));
    expect(screen.getByRole("status")).toHaveTextContent(`${componentCatalog.length} components`);
    await userEvent.setup().type(screen.getByRole("searchbox", { name: "Find a component" }), "DRAG");
    expect(cardNames()).toEqual(["Image Compare"]);
    expect(window.location.search).toBe("?q=DRAG");
    for (const load of loads) expect(load).not.toHaveBeenCalled();
  });

  it("combines category and tag filters and clears them after an empty result", async () => {
    const user = userEvent.setup();
    openRoute("/");

    await user.click(screen.getByRole("button", { name: "Motion" }));
    expect(cardNames()).toEqual(["Animate", "Stagger"]);
    await user.click(screen.getByRole("button", { name: "Experience" }));
    expect(cardNames()).toEqual(["Wedding Journey"]);
    await user.click(screen.getByRole("button", { name: "Interaction" }));
    await user.click(screen.getByRole("button", { name: "Reveal" }));
    await user.click(screen.getByRole("button", { name: "Card" }));
    expect(cardNames()).toEqual(["Flip Card"]);
    expect(window.location.search).toBe("?category=interaction&tag=reveal&tag=card");

    await user.type(screen.getByRole("searchbox"), "no such component");
    expect(screen.getByRole("heading", { name: "No components found" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(cardNames()).toHaveLength(componentCatalog.length);
    expect(window.location.search).toBe("");
    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
  });

  it("restores filters from a shared URL and through browser history", async () => {
    const user = userEvent.setup();
    openRoute("/?category=experience&tag=invitation&q=garden");
    expect(cardNames()).toEqual(["Wedding Journey"]);
    expect(screen.getByRole("searchbox")).toHaveValue("garden");
    expect(screen.getByRole("button", { name: "Invitation" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    await user.click(screen.getByRole("button", { name: "Drag" }));
    await historyMove("back");
    expect(screen.getByRole("button", { name: "Drag" })).toHaveAttribute("aria-pressed", "false");
    await historyMove("forward");
    expect(screen.getByRole("button", { name: "Drag" })).toHaveAttribute("aria-pressed", "true");
    expect(cardNames()).toEqual(["Image Compare"]);
  });

  it("opens a component and returns", async () => {
    const user = userEvent.setup();
    openRoute("/");
    await user.click(screen.getByRole("link", { name: "Envelope Reveal" }));
    expect(window.location.pathname).toBe("/components/envelope-reveal");
    expect(await screen.findByRole("button", { name: "Open the letter" })).toBeInTheDocument();
    expect(document.title).toBe("Envelope Reveal · FrilCraft");

    await user.click(screen.getByRole("link", { name: "All components" }));
    expect(screen.getByRole("heading", { level: 1, name: "Motion and interaction for React" })).toBeInTheDocument();
    expect(document.title).toBe("FrilCraft Playground");
  });

  it("moves only the artwork of the card in use", async () => {
    const user = userEvent.setup();
    openRoute("/");
    const images = () => [...document.querySelectorAll("article img")].map((image) => image.getAttribute("src")!).filter((src) => src.includes("-motion"));
    expect(images()).toEqual([]);
    await user.hover(screen.getByRole("link", { name: "Stagger" }));
    expect(images()).toEqual(["/previews/stagger-motion.svg"]);
    await user.hover(screen.getByRole("link", { name: "Image Compare" }));
    expect(images()).toEqual([]);

    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    await user.hover(screen.getByRole("link", { name: "Stagger" }));
    expect(images()).toEqual([]);
    vi.unstubAllGlobals();
  });

  it("switches and remembers the theme", async () => {
    const user = userEvent.setup();
    openRoute("/");
    await user.click(screen.getByRole("button", { name: "Use dark theme" }));
    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem("frilcraft-theme")).toBe("dark");
    await user.click(screen.getByRole("button", { name: "Use light theme" }));
    expect(document.documentElement).not.toHaveClass("dark");
  });
});

describe("component detail", () => {
  it("opens direct links with a trailing slash and explains unknown ones", async () => {
    openRoute("/components/envelope-reveal/");
    expect(await screen.findByRole("button", { name: "Open the letter" })).toBeInTheDocument();

    act(() => {
      window.history.replaceState(null, "", "/components/unknown-component");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(screen.getByRole("heading", { name: "Component not found." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to all components" })).toHaveAttribute("href", "/");
  });

  it("updates the preview and usage code together, and Reset restores both", async () => {
    const user = userEvent.setup();
    await openEnvelope();
    expect(usageCode()).toContain("<EnvelopeReveal />");

    const title = 'Sam said "hello" \\ again — こんにちは';
    const message = "First line\nSecond line with 'quotes' and \\\nThird line 😀";
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: title } });
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: message } });
    fireEvent.change(screen.getByLabelText("Envelope color"), { target: { value: "#123456" } });

    const component = () => document.querySelector('[data-component="envelope-reveal"]');
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(component()).toHaveStyle({ "--fc-envelope-color": "#123456" });
    expect(usageCode()).toContain(`title={${JSON.stringify(title)}}`);
    expect(usageCode()).toContain(`message={${JSON.stringify(message)}}`);
    expect(usageCode()).toContain('envelopeColor={"#123456"}');
    expect(ts.transpileModule(usageCode(), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
      reportDiagnostics: true,
    }).diagnostics).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Open the letter" }));
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(component()).toHaveStyle({ "--fc-envelope-color": "#d9bda7" });
    expect(screen.getByRole("button", { name: "Open the letter" })).toBeInTheDocument();
    expect(usageCode()).toContain("<EnvelopeReveal />");
  });

  it("keeps the Flip Card, its property, and its code in step", async () => {
    const user = userEvent.setup();
    openRoute("/components/flip-card");
    await user.click(await screen.findByRole("button", { name: "Show back" }));

    expect(screen.getByLabelText("Show the back")).toBeChecked();
    expect(usageCode()).toContain("defaultFlipped={true}");
    await user.click(screen.getByLabelText("Show the back"));
    expect(screen.getByRole("button", { name: "Show back" })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Turn axis"), "x");
    expect(document.querySelector('[data-component="flip-card"]')).toHaveAttribute("data-axis", "x");
    expect(usageCode()).toContain('axis={"x"}');
  });

  it("keeps Step Flow, its controls, and its usage code in step", async () => {
    const user = userEvent.setup();
    openRoute("/components/step-flow");
    const confirmStep = await screen.findByRole("button", { name: "Confirm result" });
    expect(usageCode()).toContain('"title": "Capture request"');
    expect(usageCode()).toContain("defaultActiveStep={1}");
    await user.click(confirmStep);

    expect(document.querySelector('[data-component="step-flow"]')).toHaveAttribute("data-active-step", "2");
    expect(usageCode()).toContain("defaultActiveStep={2}");
    await user.selectOptions(screen.getByLabelText("Orientation"), "horizontal");
    expect(document.querySelector('[data-component="step-flow"]')).toHaveAttribute("data-orientation", "horizontal");
    expect(usageCode()).toContain('orientation={"horizontal"}');
  });

  it("shows the Balance Scale weights and labels in its usage code", async () => {
    openRoute("/components/balance-scale");
    await screen.findByText("Learn a new skill");
    for (const line of ['leftLabel={"Value ahead"}', "leftWeight={3}", "rightWeight={2}"]) expect(usageCode()).toContain(line);
  });

  it("connects every Image Compare property to the preview", async () => {
    const user = userEvent.setup();
    openRoute("/components/image-compare");
    const slider = await screen.findByRole("slider");
    expect(slider).toHaveAttribute("aria-valuenow", "50");
    expect(usageCode()).toContain('before={"/images/garden-before.webp"}');

    const position = screen.getByLabelText("Initial position");
    await user.clear(position);
    await user.type(position, "20");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "20");
    await user.selectOptions(screen.getByLabelText("Direction"), "vertical");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-orientation", "vertical");
    await user.selectOptions(screen.getByLabelText("Example images"), "layout");
    expect(screen.getByRole("img", { name: "Wireframe of a hiking website" })).toHaveAttribute("src", "/samples/image-compare/layout-before.svg");
    await user.click(screen.getByLabelText("Show labels"));
    expect(screen.queryByText("Before")).not.toBeInTheDocument();
    for (const line of ["initialPosition={20}", 'direction={"vertical"}', "showLabels={false}", "layout-after.svg"]) {
      expect(usageCode()).toContain(line);
    }
  });

  it("gives the Wedding Journey links real sections to open", async () => {
    const user = userEvent.setup();
    openRoute("/components/wedding-journey");
    await user.click(await screen.findByRole("link", { name: /Skip to the invitation/ }));
    const actions = screen.getByRole("navigation", { name: "Invitation details" });
    for (const link of within(actions).getAllByRole("link")) {
      expect(document.querySelector(link.getAttribute("href")!)).toBeInTheDocument();
    }
    await user.selectOptions(screen.getByLabelText("Language"), "ko");
    expect(screen.getByRole("region", { name: "신랑 신부를 만나러 가는 길" })).toBeInTheDocument();
  });

  it("explains a property when its hint has focus", async () => {
    await openEnvelope();
    act(() => screen.getByRole("button", { name: "About Title" }).focus());
    expect(await screen.findByRole("tooltip")).toHaveTextContent("The main line printed on the revealed letter.");
  });
});

describe("motion", () => {
  let frames: Map<number, FrameRequestCallback>;
  const nextFrame = (now: number) => act(() => {
    const pending = [...frames.values()];
    frames.clear();
    for (const callback of pending) callback(now);
  });
  const preview = () => document.querySelector<HTMLElement>('[data-component="animate"]')!;
  const slider = () => screen.getByRole("slider", { name: "Progress" });

  beforeEach(() => {
    frames = new Map();
    let id = 0;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { frames.set(++id, callback); return id; });
    vi.stubGlobal("cancelAnimationFrame", (handle: number) => { frames.delete(handle); });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("mounts the optional comparison on demand and releases its timeline", async () => {
    const user = userEvent.setup();
    openRoute("/components/animate");
    const toggle = await screen.findByRole("button", { name: "Compare object motions" });
    expect(screen.queryByLabelText("Object motion progress")).not.toBeInTheDocument();
    await user.click(toggle);
    const scrub = screen.getByLabelText("Object motion progress");
    fireEvent.change(scrub, { target: { value: "55" } });
    expect(scrub).toHaveValue("55");
    expect(screen.getByText("stamp")).toBeInTheDocument();
    expect(slider()).toHaveValue("100");
    await user.click(toggle);
    expect(scrub).not.toBeInTheDocument();
  });

  it("opens at rest, scrubs to an exact point, plays, and pauses", async () => {
    const user = userEvent.setup();
    openRoute("/components/animate");
    await screen.findByRole("button", { name: "Play" });
    nextFrame(0); // Radix Tabs requests frames when it mounts.
    expect(slider()).toHaveValue("100");
    expect(frames.size).toBe(0);

    await user.selectOptions(screen.getByLabelText("Easing"), "linear");
    fireEvent.change(slider(), { target: { value: "50" } });
    expect(preview()).toHaveStyle({ opacity: "0.5", transform: "translate(0px, 12px)" });

    await user.click(screen.getByRole("button", { name: "Play" }));
    nextFrame(0);
    nextFrame(125);
    expect(preview()).toHaveStyle({ opacity: "0.75" });
    await user.click(screen.getByRole("button", { name: "Pause" }));
    expect(frames.size).toBe(0);
    await user.click(screen.getByRole("button", { name: "Back to start" }));
    expect(preview()).toHaveStyle({ opacity: "0" });
  });

  it("keeps its place when the duration changes and shows only properties that matter", async () => {
    const user = userEvent.setup();
    openRoute("/components/animate");
    await screen.findByRole("button", { name: "Play" });
    fireEvent.change(slider(), { target: { value: "40" } });
    fireEvent.change(screen.getByLabelText("Duration"), { target: { value: "2000" } });
    expect(slider()).toHaveValue("40");

    expect(screen.getByLabelText("Distance")).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Type"), "rotate");
    expect(screen.queryByLabelText("Distance")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Angle"), { target: { value: "45" } });
    await user.click(screen.getByLabelText("Loop"));

    expect(usageCode()).toContain('import { Animate } from "./components/animate";');
    expect(usageCode()).toContain('type={"rotate"}');
    expect(usageCode()).toContain("angle={45}");
    expect(usageCode()).not.toContain("loop");
    const playback = screen.getByRole("region", { name: "Play, pause, and seek" });
    expect(playback).toHaveTextContent("usePlayback({ duration: 2000, loop: true })");
    expect(screen.getByRole("region", { name: "Render a video frame" })).toHaveTextContent("frameToTime(frame, fps) % 2000");
  });

  it("replays after a property changes at rest and stops when the page changes", async () => {
    const user = userEvent.setup();
    openRoute("/components/stagger");
    await screen.findByRole("button", { name: "Play" });
    nextFrame(0);
    expect(screen.getAllByText(/^(Review|Sketch|Build|Test)/)).toHaveLength(4);
    await user.selectOptions(screen.getByLabelText("Type"), "scale");
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    expect(frames.size).toBe(1);
    await user.click(screen.getByRole("link", { name: "All components" }));
    expect(frames.size).toBe(0);
  });

  it("says that only React is needed", async () => {
    openRoute("/components/animate");
    expect(await screen.findByText(/needs only React 19/)).toBeInTheDocument();
    expect(screen.queryByText(/npm install/)).not.toBeInTheDocument();
  });
});

describe("examples", () => {
  it("runs each example with the public components", async () => {
    const user = userEvent.setup();
    openRoute("/");
    await user.click(screen.getByRole("link", { name: "Examples" }));
    expect(document.title).toBe("Examples · FrilCraft");

    const menuButton = await screen.findByRole("button", { name: /In progress/ });
    expect(screen.getByRole("menu").closest("[inert]")).not.toBeNull();
    await user.click(menuButton);
    expect(screen.getByRole("menuitemradio", { name: "In progress" })).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(menuButton).toHaveTextContent("Done");
    expect(menuButton).toHaveFocus();
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await user.click(menuButton);
    await user.keyboard("{Escape}");
    expect(menuButton).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Read the summary" }));
    expect(screen.getByRole("button", { name: "Back to the headline" })).toBeInTheDocument();

    const scene = screen.getByRole("region", { name: "Video scene" });
    const frame = within(scene).getByRole("slider", { name: "Frame" });
    const card = scene.querySelector('[data-component="flip-card"]')!;
    fireEvent.change(frame, { target: { value: "0" } });
    expect(card).toHaveAttribute("data-state", "front");
    fireEvent.change(frame, { target: { value: "89" } });
    expect(card).toHaveAttribute("data-state", "back");
  });

  it("shows code with copied-source imports", async () => {
    const user = userEvent.setup();
    openRoute("/examples/");
    await user.click(await screen.findByRole("button", { name: "View VideoScene.tsx" }));
    const code = await screen.findByRole("region", { name: "VideoScene.tsx" });
    expect(code).toHaveTextContent('from "./components/stagger"');
    expect(code).not.toHaveTextContent("frilcraft/");
  });
});

describe("installation", () => {
  it("offers FrilAdd, source, and an honest npm status", async () => {
    const user = userEvent.setup();
    await openEnvelope();

    expect(screen.getByText("npx --yes friladd@latest registry add frilcraft https://raw.githubusercontent.com/FrilLab/frilcraft/main/registry.json --global --default")).toBeInTheDocument();
    expect(screen.getByText("npx --yes friladd@latest add envelope-reveal")).toBeInTheDocument();
    expect(screen.getByText("npx --yes friladd@latest add frilcraft/envelope-reveal")).toBeInTheDocument();
    expect(usageCode()).toContain('from "./components/envelope-reveal";');

    await user.click(screen.getByRole("tab", { name: "FrilAdd" }));
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("tab", { name: "npm" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Not on npm yet.")).toBeInTheDocument();
    expect(screen.queryByText(/npm install/)).not.toBeInTheDocument();
    expect(usageCode()).toContain('from "frilcraft/interactive/envelope-reveal";');
    expect(usageCode()).toContain('import "frilcraft/interactive/envelope-reveal.css";');
  });

  it("copies the current usage code, commands, and complete source files", async () => {
    const user = userEvent.setup();
    const writeText = mockClipboard();
    await openEnvelope();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Save the date" } });

    await user.click(screen.getByRole("button", { name: "Copy usage code" }));
    expect(writeText).toHaveBeenLastCalledWith(usageCode());
    expect(usageCode()).toContain("Save the date");
    expect(await screen.findByText("Copied")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Copy install command" }));
    expect(writeText).toHaveBeenLastCalledWith("npx --yes friladd@latest add envelope-reveal");

    await user.click(screen.getByRole("tab", { name: "Source" }));
    for (const [file, content] of [
      ["EnvelopeReveal.tsx", "export function EnvelopeReveal"],
      ["index.ts", "./EnvelopeReveal.js"],
      ["LICENSE", "Permission is hereby granted"],
    ] as const) {
      await user.click(await screen.findByRole("button", { name: `Copy ${file}` }));
      expect(writeText.mock.calls.at(-1)?.[0]).toContain(content);
    }
  });

  it("reports a rejected clipboard", async () => {
    const user = userEvent.setup();
    mockClipboard(vi.fn().mockRejectedValue(new Error("clipboard unavailable")));
    await openEnvelope();
    await user.click(screen.getByRole("button", { name: "Copy usage code" }));
    await waitFor(() => expect(screen.getByText("Copy failed. Select the text and copy it manually.")).toBeInTheDocument());
  });
});
