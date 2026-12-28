import { StrictMode, useState } from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Animate } from "./Animate.js";
import { Stagger } from "./Stagger.js";
import { frameToTime } from "./timing.js";

afterEach(() => vi.unstubAllGlobals());

const item = (name: string) => screen.getByText(name);

describe("Animate", () => {
  it("wraps any content and passes attributes to the chosen element", () => {
    render(<Animate as="section" id="panel" className="card" style={{ color: "red", opacity: 0.2 }}><button type="button">Save</button></Animate>);
    const panel = document.getElementById("panel")!;
    expect(panel.tagName).toBe("SECTION");
    expect(panel).toHaveClass("card");
    expect(panel).toHaveStyle({ color: "rgb(255, 0, 0)", opacity: "1" });
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
  });

  it("starts hidden and ends at rest on mount, unless appear is off", () => {
    expect(renderToStaticMarkup(<Animate type="slide">A</Animate>)).toContain("opacity:0;transform:translate(0px, 24px)");
    expect(renderToStaticMarkup(<Animate type="slide" appear={false}>A</Animate>)).toContain("opacity:1;transform:none");
    render(<StrictMode><Animate type="slide" delay={80}>A</Animate></StrictMode>);
    expect(item("A")).toHaveStyle({ opacity: "1", transform: "none" });
    expect(item("A").style.transition).toContain("opacity 500ms cubic-bezier(0.22, 1, 0.36, 1) 80ms");
  });

  it("follows a click, and takes faded content out of reach at once", async () => {
    const user = userEvent.setup();
    function Menu() {
      const [open, setOpen] = useState(false);
      return <><button type="button" onClick={() => setOpen(!open)}>Menu</button><Animate show={open} type="scale" delay={200}><a href="#a">Item</a></Animate></>;
    }
    render(<Menu />);
    const panel = document.querySelector<HTMLElement>('[data-component="animate"]')!;
    expect(panel).toHaveAttribute("inert");
    expect(panel).toHaveStyle({ opacity: "0", transform: "scale(0.9)" });

    await user.click(screen.getByRole("button", { name: "Menu" }));
    expect(panel).not.toHaveAttribute("inert");
    expect(panel).toHaveStyle({ opacity: "1" });
    await user.keyboard("{Enter}");
    expect(panel).toHaveAttribute("inert");
    expect(panel.style.transition).toMatch(/ 0ms$/);
  });

  it("keeps moved content in reach when it does not fade", () => {
    render(<Animate type="rotate" fade={false} show={false}>Arrow</Animate>);
    expect(item("Arrow")).toHaveStyle({ transform: "rotate(-90deg)" });
    expect(item("Arrow")).not.toHaveAttribute("inert");
    expect(item("Arrow").style.opacity).toBe("");
  });

  it("shows the exact state for a progress or time, without a transition", () => {
    const { rerender } = render(<Animate type="slide" easing="linear" progress={0.5}>A</Animate>);
    expect(item("A")).toHaveStyle({ opacity: "0.5", transform: "translate(0px, 12px)", transition: "none" });
    rerender(<Animate type="slide" easing="linear" progress={4} time={0}>A</Animate>);
    expect(item("A")).toHaveStyle({ opacity: "1", transform: "none" });
    rerender(<Animate type="slide" easing="linear" duration={400} delay={100} time={200} show={false}>A</Animate>);
    expect(item("A")).toHaveStyle({ opacity: "0.25", transform: "translate(0px, 18px)" });
    expect(item("A")).not.toHaveAttribute("inert");
  });

  it("takes fully transparent timeline content out of reach", () => {
    const button = <button type="button">Save</button>;
    const inert = () => screen.getByText("Save").closest("[inert]") !== null;
    const { rerender } = render(<Animate progress={0}>{button}</Animate>);
    expect(inert()).toBe(true);
    rerender(<Animate progress={0.1}>{button}</Animate>);
    expect(inert()).toBe(false);
    rerender(<Animate delay={200} time={100}>{button}</Animate>);
    expect(inert()).toBe(true);
    rerender(<Animate delay={200} time={300}>{button}</Animate>);
    expect(inert()).toBe(false);
    rerender(<Animate type="slide" fade={false} progress={0}>{button}</Animate>);
    expect(inert()).toBe(false);
  });

  it("renders a video frame the same way in any order", () => {
    const frame = (index: number) => renderToStaticMarkup(
      <Stagger as="ul" itemAs="li" type="slide" time={frameToTime(index, 30)}>{["A", "B", "C"].map((name) => <b key={name}>{name}</b>)}</Stagger>,
    );
    const first = [0, 7, 15, 22].map(frame);
    expect([22, 15, 7, 0].map(frame).reverse()).toEqual(first);
    expect(new Set(first).size).toBe(4);
  });

  it("changes state without a transition when motion is reduced", () => {
    let update = () => {};
    const query = { matches: true, addEventListener: (_: string, listener: () => void) => { update = listener; }, removeEventListener: vi.fn() };
    vi.stubGlobal("matchMedia", () => query);
    const { unmount } = render(<Animate type="slide">A</Animate>);
    expect(item("A")).toHaveStyle({ opacity: "1", transform: "none", transition: "none" });
    query.matches = false;
    act(() => update());
    expect(item("A").style.transition).toContain("500ms");
    unmount();
    expect(query.removeEventListener).toHaveBeenCalled();
  });
});

describe("Stagger", () => {
  const opacities = () => screen.getAllByRole("listitem").map((element) => Number(element.style.opacity));

  it("starts each item one interval after the last and keeps list semantics", () => {
    render(<Stagger as="ul" itemAs="li" itemClassName="row" interval={40} delay={10} aria-label="Tasks">{["A", "B", "C"]}</Stagger>);
    expect(screen.getByRole("list", { name: "Tasks" }).children).toHaveLength(3);
    expect(screen.getAllByRole("listitem").map((element) => element.style.transition.split(" ").at(-1))).toEqual(["10ms", "50ms", "90ms"]);
    expect(item("A")).toHaveClass("row");
  });

  it("spreads progress over the whole sequence", () => {
    const at = (progress: number) => <Stagger as="ul" itemAs="li" easing="linear" duration={100} interval={50} delay={500} progress={progress}>{["A", "B", "C"]}</Stagger>;
    const { rerender } = render(at(0));
    expect(opacities()).toEqual([0, 0, 0]);
    rerender(at(0.5));
    expect(opacities()).toEqual([1, 0.5, 0]);
    expect(screen.getAllByText(/^[ABC]$/).map((element) => element.hasAttribute("inert"))).toEqual([false, false, true]);
    rerender(at(1));
    expect(opacities()).toEqual([1, 1, 1]);
  });

  it("keeps an item's element when the order changes", () => {
    const list = (names: string[]) => <Stagger>{names.map((name) => <p key={name}>{name}</p>)}</Stagger>;
    const { rerender } = render(list(["A", "B"]));
    const wrapper = item("B").parentElement;
    rerender(list(["B", "A", "C"]));
    expect(item("B").parentElement).toBe(wrapper);
  });

  it("hides every item together", () => {
    render(<Stagger as="ul" itemAs="li" show={false} interval={40}>{["A", "B"]}</Stagger>);
    for (const name of ["A", "B"]) {
      expect(item(name)).toHaveAttribute("inert");
      expect(item(name).style.transition).toMatch(/ 0ms$/);
    }
  });
});
