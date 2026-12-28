import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ComponentDetail } from "./ComponentDetail.js";
import { PackageGuide } from "../components/InstallGuide.js";
import type { ComponentCatalogEntry, ComponentDetailRegistration } from "../catalog/index.js";

function makeDetail(label: string): ComponentDetailRegistration {
  return {
    defaultProps: {},
    controls: [],
    previewHint: "",
    loadSourceFiles: async () => [],
    sourceSetup: { dependencies: ["cn"], tailwind: true },
    render: () => <span>{label} preview</span>,
    generateUsageCode: () => "",
  };
}

function makeEntry(id: string, name: string, load: ComponentCatalogEntry["load"]): ComponentCatalogEntry {
  return {
    id,
    name,
    description: `${name} component`,
    category: "interaction",
    tags: ["reveal"],
    badges: [],
    installable: false,
    load,
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

describe("lazy component detail", () => {
  it("shows a loading state until its detail module resolves", async () => {
    const request = deferred<ComponentDetailRegistration>();
    const entry = makeEntry("sample", "Sample", () => request.promise);
    render(<ComponentDetail selectedComponent={entry} />);

    expect(screen.getByRole("status")).toHaveTextContent("Loading Sample");
    await act(async () => request.resolve(makeDetail("Sample")));
    expect(await screen.findByText("Sample preview")).toBeInTheDocument();
  });

  it("offers a retry when the detail module fails to load", async () => {
    const load = vi.fn()
      .mockRejectedValueOnce(new Error("network error"))
      .mockResolvedValueOnce(makeDetail("Retry"));
    const entry = makeEntry("retry", "Retry", load);
    render(<ComponentDetail selectedComponent={entry} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load Retry");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Retry preview")).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("does not show an old module after a rapid route change", async () => {
    const firstRequest = deferred<ComponentDetailRegistration>();
    const secondRequest = deferred<ComponentDetailRegistration>();
    const first = makeEntry("first", "First", () => firstRequest.promise);
    const second = makeEntry("second", "Second", () => secondRequest.promise);
    const view = render(<ComponentDetail selectedComponent={first} />);

    view.rerender(<ComponentDetail selectedComponent={second} />);
    await act(async () => secondRequest.resolve(makeDetail("Second")));
    expect(await screen.findByText("Second preview")).toBeInTheDocument();

    await act(async () => firstRequest.resolve(makeDetail("First")));
    expect(screen.queryByText("First preview")).not.toBeInTheDocument();
    expect(screen.getByText("Second preview")).toBeInTheDocument();
  });

  it("loads large source files only after selecting the source tab", async () => {
    const user = userEvent.setup();
    const loadSourceFiles = vi.fn().mockResolvedValue([{ path: "Example.tsx", content: "export const example = true;" }]);
    const detail = { ...makeDetail("Lazy source"), loadSourceFiles };
    const entry = makeEntry("lazy", "Lazy", async () => detail);
    render(<ComponentDetail selectedComponent={entry} />);

    expect(await screen.findByText("Lazy source preview")).toBeInTheDocument();
    expect(loadSourceFiles).not.toHaveBeenCalled();
    await user.click(screen.getByRole("tab", { name: "Source" }));
    expect(loadSourceFiles).toHaveBeenCalledTimes(1);
    await user.click(await screen.findByRole("button", { name: "View Example.tsx" }));
    expect(screen.getByText("export const example = true;")).toBeInTheDocument();
  });

  it("retries failed source files", async () => {
    const user = userEvent.setup();
    const loadSourceFiles = vi.fn()
      .mockRejectedValueOnce(new Error("network error"))
      .mockResolvedValueOnce([{ path: "Example.tsx", content: "" }]);
    render(<ComponentDetail selectedComponent={makeEntry("lazy", "Lazy", async () => ({ ...makeDetail("Lazy"), loadSourceFiles }))} />);

    await user.click(await screen.findByRole("tab", { name: "Source" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("The source files could not be loaded.");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Example.tsx")).toBeInTheDocument();
  });

  it("keeps an unfinished number out of the preview and explains the problem", async () => {
    const user = userEvent.setup();
    const detail: ComponentDetailRegistration = {
      ...makeDetail("Number"),
      defaultProps: { amount: 50 },
      controls: [{ key: "amount", label: "Amount", kind: "number", min: 0, max: 100 }],
      render: ({ amount }) => <output>{String(amount)}</output>,
      generateUsageCode: ({ amount }) => `amount=${String(amount)}`,
    };
    render(<ComponentDetail selectedComponent={makeEntry("number", "Number", async () => detail)} />);

    const input = await screen.findByLabelText("Amount");
    await user.clear(input);
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a number.");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("50")).toBeInTheDocument();
    await user.type(input, "250");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a number from 0 to 100. The preview keeps 25.");
    expect(screen.getByText("amount=25")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByLabelText("Amount")).toHaveValue(50);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("npm availability", () => {
  it("shows no install command before a public release", () => {
    const { rerender } = render(<PackageGuide publishedVersion={null} />);
    expect(screen.getByText("Not on npm yet.")).toBeInTheDocument();
    expect(screen.queryByText(/npm install/)).not.toBeInTheDocument();

    rerender(<PackageGuide publishedVersion="1.2.3" />);
    expect(screen.getByText("npm install frilcraft@1.2.3")).toBeInTheDocument();
  });
});
