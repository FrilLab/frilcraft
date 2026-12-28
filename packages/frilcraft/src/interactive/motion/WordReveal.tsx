"use client";

import { useMemo, useRef } from "react";
import { cn } from "cn";
import { clamp, useTimeline, type PlaybackProps } from "./playback.js";

export interface WordRevealProps extends PlaybackProps {
  text: string;
  unit?: "word" | "grapheme";
  /** Fraction of the timeline reserved for staggered starts. */
  stagger?: number;
}

export function WordReveal({ text, unit = "word", stagger = 0.62, className, ...motion }: WordRevealProps) {
  const host = useRef<HTMLSpanElement>(null);
  const { value } = useTimeline(host, { ...motion, easing: motion.easing ?? "linear" });
  const words = useMemo(() => {
    const segmenter = unit === "grapheme" ? new Intl.Segmenter("en", { granularity: "grapheme" }) : null;
    return text.split(/(\s+)/u).map((word) => {
      if (!word || /^\s/u.test(word)) return word;
      return segmenter ? Array.from(segmenter.segment(word), (part) => part.segment) : [word];
    });
  }, [text, unit]);
  const count = words.reduce((sum, word) => sum + (typeof word === "string" ? 0 : word.length), 0);
  const spread = count < 2 ? 0 : Math.min(0.95, clamp(stagger));
  let index = 0;

  return (
    <span ref={host} data-component="word-reveal" className={cn("fc-word-reveal whitespace-pre-wrap", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) =>
          typeof word === "string" ? (
            word
          ) : (
            <span className="inline-block max-w-full align-bottom" key={i}>
              {word.map((part, j) => {
                const start = (spread * index++) / Math.max(1, count - 1);
                const t = clamp((value - start) / (1 - spread));
                return (
                  <span
                    key={j}
                    className="inline-block max-w-full [overflow-wrap:anywhere]"
                    style={{
                      opacity: 1 - (1 - t) ** 2,
                      transform: `translateY(${0.65 * (1 - t) ** 3}em)`,
                      clipPath: `inset(-15% -20% ${110 * (1 - t) - 10}% -20%)`,
                    }}
                  >
                    {part}
                  </span>
                );
              })}
            </span>
          ),
        )}
      </span>
    </span>
  );
}

export { frameToTime, usePlayback } from "./playback.js";
