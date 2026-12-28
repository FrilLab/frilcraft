import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Animate, Stagger } from "frilcraft/motion/stagger";

const statuses = ["To do", "In progress", "In review", "Done"];

/** A task card with a status menu. Arrow keys move, Enter selects, and Escape closes. */
export function IssueMenu() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    items.current[selected]?.focus({ preventScroll: true });
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
    // Focus follows the selection only when the menu opens.
  }, [open]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (event.key === "Escape") close();
    else if (event.key === "Tab") setOpen(false);
    else if (step) {
      event.preventDefault();
      const current = items.current.indexOf(document.activeElement as HTMLButtonElement);
      items.current[(current + step + statuses.length) % statuses.length]?.focus();
    }
  };

  return (
    <div ref={root} className="relative mx-auto h-72 w-full max-w-sm">
      <div className="rounded-lg border border-current/15 p-4">
        <p className="text-xs opacity-60">TASK-42</p>
        <p className="mt-1 font-medium">Polish the invite flow</p>
        <button
          ref={trigger}
          type="button"
          className="mt-4 flex h-8 cursor-pointer items-center gap-2 rounded-md border border-current/20 px-2.5 text-sm hover:bg-current/5"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {/* A new key plays the entrance again for the new status. */}
          <Animate key={selected} as="span" className="block" type="slide" distance={8} duration={250}>{statuses[selected]}</Animate>
          <Animate as="span" className="block opacity-60" type="rotate" angle={180} fade={false} show={open} appear={false} duration={250} aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 15 6-6 6 6" /></svg>
          </Animate>
        </button>
      </div>
      <Animate
        className="absolute top-[7.5rem] left-4 w-48 origin-top-left rounded-lg border border-current/15 bg-white shadow-lg dark:bg-neutral-900"
        type="scale"
        scale={0.96}
        duration={180}
        show={open}
        appear={false}
      >
        <div className="relative p-1" role="menu" aria-label="Status" onKeyDown={handleKeyDown}>
          {/* Rows are 2rem tall, so the highlight can slide between them with one transform. */}
          <div
            className="absolute inset-x-1 h-8 rounded-md bg-current/10 transition-transform duration-200 ease-out motion-reduce:transition-none"
            style={{ transform: `translateY(${selected * 2}rem)` }}
            aria-hidden="true"
          />
          <Stagger show={open} appear={false} type="slide" direction="down" distance={6} duration={220} interval={25} role="presentation">
            {statuses.map((status, index) => (
              <button
                key={status}
                ref={(element) => { items.current[index] = element; }}
                type="button"
                role="menuitemradio"
                aria-checked={index === selected}
                tabIndex={-1}
                className="relative block h-8 w-full cursor-pointer rounded-md px-2.5 text-left text-sm hover:bg-current/5"
                onClick={() => { setSelected(index); close(); }}
              >
                {status}
              </button>
            ))}
          </Stagger>
        </div>
      </Animate>
    </div>
  );
}
