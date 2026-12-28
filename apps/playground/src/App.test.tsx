import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ts from "typescript-api";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

    expect(cardNames()).toEqual(["Envelope Reveal", "Wedding Journey", "Image Compare", "Flip Card", "Step Flow", "Balance Scale"]);
    expect(screen.getByRole("status")).toHaveTextContent("6 components");
    await userEvent.setup().type(screen.getByRole("searchbox", { name: "Find a component" }), "DRAG");
    expect(cardNames()).toEqual(["Image Compare"]);
    expect(window.location.search).toBe("?q=DRAG");
    for (const load of loads) expect(load).not.toHaveBeenCalled();
  });

  it("combines category and tag filters and clears them after an empty result", async () => {
    const user = userEvent.setup();
    openRoute("/");

    await user.click(screen.getByRole("button", { name: "Gallery" }));
    expect(cardNames()).toEqual(["Image Compare"]);
    await user.click(screen.getByRole("button", { name: "Interaction" }));
    await user.click(screen.getByRole("button", { name: "Reveal" }));
    await user.click(screen.getByRole("button", { name: "Card" }));
    expect(cardNames()).toEqual(["Flip Card"]);
    expect(window.location.search).toBe("?category=interaction&tag=reveal&tag=card");

    await user.type(screen.getByRole("searchbox"), "no such component");
    expect(screen.getByRole("heading", { name: "No components found" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(cardNames()).toHaveLength(6);
    expect(window.location.search).toBe("");
    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
  });

  it("restores filters from a shared URL and through browser history", async () => {
    const user = userEvent.setup();
    openRoute("/?category=interaction&tag=invitation&q=garden");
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
    expect(screen.getByRole("heading", { level: 1, name: "Interactive React components" })).toBeInTheDocument();
    expect(document.title).toBe("FrilCraft Playground");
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
