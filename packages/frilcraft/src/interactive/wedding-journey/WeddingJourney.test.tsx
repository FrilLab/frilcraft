import { StrictMode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WeddingJourney } from "./WeddingJourney.js";
import { DEFAULT_WEDDING_JOURNEY_ARTWORK, WeddingJourney as PackagedWeddingJourney } from "./package-entry.js";

const artwork = {
  landscape: "/garden.webp",
  portrait: "/garden-portrait.webp",
  guestWalkCycle: "/guest.webp",
  couple: "/couple.webp",
  foreground: "/foreground.webp",
};

describe("WeddingJourney", () => {
  beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", vi.fn(() => 12));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
  });

  afterEach(() => vi.unstubAllGlobals());

  it("opens the invitation from the skip link and keeps the couple details and existing anchors", async () => {
    const user = userEvent.setup();
    const { container } = render(<WeddingJourney
      names="Mina & Joon"
      invitationTitle="A garden wedding"
      startsAt="2027-03-04T05:30:00.000Z"
      timezone="Asia/Seoul"
      venueName="The Garden Hall"
      venueAddress="Seoul, Korea"
      locale="ko"
      scheduleHref="#event-schedule"
      mapHref="#event-venues"
      rsvpHref="#event-rsvp"
      galleryHref="#event-gallery"
      artwork={artwork}
    />);

    expect(screen.getByRole("region", { name: "신랑 신부를 만나러 가는 길" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /초대장 바로 보기/ }));

    const invitation = container.querySelector(".fc-wedding-journey__invitation");
    expect(invitation).toHaveFocus();
    expect(invitation).toHaveTextContent("Mina & Joon");
    expect(invitation).toHaveTextContent("A garden wedding");
    expect(invitation).toHaveTextContent("2027년 3월 4일 오후 2:30");
    expect(invitation).toHaveTextContent("The Garden Hall");
    expect(screen.getByRole("link", { name: /참석 여부/ })).toHaveAttribute("href", "#event-rsvp");
    expect(screen.getByRole("link", { name: /장소 안내/ })).toHaveAttribute("href", "#event-venues");
    expect(screen.getByRole("link", { name: /사진 보기/ })).toHaveAttribute("href", "#event-gallery");
    expect(fireEvent.pointerDown(container.querySelector("section")!, { pointerType: "touch", pointerId: 9 })).toBe(true);

    await user.click(screen.getByRole("button", { name: "초대장을 접고 정원으로 돌아가기" }));
    expect(screen.getByRole("button", { name: "초대장 펼쳐 보기" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "초대장 펼쳐 보기" }));
    expect(container.querySelector(".fc-wedding-journey__invitation")).toBeInTheDocument();
  });

  it("moves with keyboard and touch, honors focus, and cancels its frame on unmount", async () => {
    const user = userEvent.setup();
    const { container, unmount } = render(
      <StrictMode><WeddingJourney locale="en" artwork={artwork} /></StrictMode>,
    );
    const stage = container.querySelector<HTMLElement>("[data-template='wedding-journey']")!;
    const player = container.querySelector<HTMLElement>(".fc-wedding-journey__character-layer")!;

    await user.tab();
    expect(stage).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(player).toHaveClass("is-walking");

    fireEvent.pointerDown(stage, { pointerType: "touch", pointerId: 7, clientX: 700, clientY: 460 });
    expect(player).toHaveClass("is-walking");

    unmount();
    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(12);
  });

  it("opens the invitation as a fallback when the garden artwork fails", () => {
    const { container } = render(<WeddingJourney locale="en" artwork={artwork} />);
    fireEvent.error(container.querySelector(".fc-wedding-journey__background-layer img")!);

    expect(container.querySelector(".fc-wedding-journey__invitation")).toBeInTheDocument();
    expect(screen.getByText("The Garden Hall")).toBeInTheDocument();
  });

  it("walks to the couple, opens the invitation, folds it, and starts over", () => {
    vi.useFakeTimers();
    let nextFrame: FrameRequestCallback | null = null;
    vi.stubGlobal("requestAnimationFrame", vi.fn((callback: FrameRequestCallback) => { nextFrame = callback; return 1; }));
    try {
      const { container } = render(<WeddingJourney locale="en" artwork={artwork} />);
      const stage = container.querySelector<HTMLElement>("[data-template='wedding-journey']")!;
      const player = container.querySelector<HTMLElement>(".fc-wedding-journey__character-layer")!;
      const start = player.style.top;

      fireEvent.click(screen.getByRole("button", { name: "Follow the butterfly to the lily pond" }));
      let now = 0;
      const walk = () => {
        for (let step = 0; step < 2000 && player.classList.contains("is-walking"); step += 1) {
          now += 50;
          act(() => nextFrame?.(now));
        }
      };
      walk();
      expect(player).not.toHaveClass("is-walking");
      expect(player.style.top).not.toBe(start);
      expect(stage).toHaveAttribute("data-phase", "journey");

      // JSDOM has no layout, so the frame uses the 1024 x 768 window. This point is the garden arch.
      fireEvent.pointerDown(stage, { pointerType: "touch", pointerId: 4, clientX: 1536, clientY: 0 });
      walk();
      fireEvent.pointerUp(stage, { pointerId: 4 });
      expect(stage).toHaveAttribute("data-phase", "meeting");
      act(() => { vi.advanceTimersByTime(1500); });
      expect(stage).toHaveAttribute("data-phase", "arrived");
      expect(container.querySelector(".fc-wedding-journey__invitation")).toHaveFocus();

      fireEvent.click(screen.getByRole("button", { name: "Fold the invitation and return to the garden" }));
      fireEvent.click(screen.getByRole("button", { name: "Start over" }));
      expect(stage).toHaveAttribute("data-phase", "journey");
      expect(stage).toHaveFocus();
      expect(player.style.top).toBe(start);
      expect(screen.getByRole("link", { name: /Skip to the invitation/ })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("steps along the path without an animated walk when motion is reduced", async () => {
    const user = userEvent.setup();
    const { container } = render(<WeddingJourney locale="en" artwork={artwork} reducedMotion />);
    const player = container.querySelector<HTMLElement>(".fc-wedding-journey__character-layer")!;
    const start = player.style.top;

    await user.tab();
    await user.keyboard("{ArrowUp}");
    expect(player.style.top).not.toBe(start);
    expect(player).not.toHaveClass("is-walking");
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
  });

  it("clears the pending arrival when it unmounts", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      const { container, unmount } = render(<WeddingJourney locale="en" artwork={artwork} reducedMotion />);
      const stage = container.querySelector<HTMLElement>("[data-template='wedding-journey']")!;
      fireEvent.pointerDown(stage, { pointerType: "touch", pointerId: 4, clientX: 1536, clientY: 0 });
      expect(stage).toHaveAttribute("data-phase", "meeting");
      expect(vi.getTimerCount()).toBe(1);
      unmount();
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("leaves bundled artwork out of server HTML and loads it in the browser", () => {
    expect(renderToString(<PackagedWeddingJourney />)).not.toMatch(/garden-(?:landscape|portrait)|foreground-blooms/);
    expect(renderToString(<PackagedWeddingJourney artwork={artwork} />)).toContain('src="/garden.webp"');

    const { container } = render(<PackagedWeddingJourney />);
    expect(container.querySelector(".fc-wedding-journey__background-layer img")).toHaveAttribute("src", DEFAULT_WEDDING_JOURNEY_ARTWORK.landscape);
  });

  it("reaches the couple with the Up key alone and keeps the guest upright", async () => {
    const user = userEvent.setup();
    const { container } = render(<WeddingJourney artwork={artwork} reducedMotion />);
    const stage = container.querySelector<HTMLElement>(".fc-wedding-journey")!;
    const lean = () => Math.abs(Number.parseFloat(
      container.querySelector<HTMLElement>(".fc-wedding-journey__character-layer")!.style.getPropertyValue("--guest-lean"),
    ));
    stage.focus();
    for (let step = 0; step < 12 && stage.dataset.phase === "journey"; step += 1) {
      expect(lean()).toBeLessThanOrEqual(5);
      await user.keyboard("{ArrowUp}");
    }
    expect(stage.dataset.phase).not.toBe("journey");
  });
});
