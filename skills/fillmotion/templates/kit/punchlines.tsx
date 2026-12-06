import type { ReactNode } from "react";

import { EASE_LAND } from "./easing";
import { clamp01 } from "./grid";

/**
 * Punchlines: big words landing one by one on the beat, with nothing else on
 * screen (except a brand element, if the film has one). Every word keeps its
 * slot from the start (opacity, not unmount), so centered lines never jump.
 * A brand name can land with its logo (`logo`, rendered at 0.82em before text),
 * and individual words can pass a custom hex `color` for multi-accent brands.
 */
export type Word = { text: string; at: number; accent?: boolean; color?: string; logo?: ReactNode };
export type Card = { lines: Word[][]; out: number; y: number; size: number };
export type PunchlineTheme = { font: string; color: string; accent: string; weight?: number; letterSpacing?: string };

export function Punchlines({ t, cards, theme }: { t: number; cards: readonly Card[]; theme: PunchlineTheme }) {
  return (
    <>
      {cards.map((card, index) => {
        const first = card.lines[0]?.[0]?.at ?? 0;
        if (t < first - 0.05 || t > card.out + 0.25) return null;
        const leave = clamp01((t - card.out) / 0.18);
        return (
          <div
            key={index}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: card.y,
              translate: "0 -50%",
              zIndex: 60,
              pointerEvents: "none",
              display: "grid",
              justifyItems: "center",
              fontFamily: theme.font,
              fontSize: card.size,
              fontWeight: theme.weight ?? 600,
              letterSpacing: theme.letterSpacing,
              lineHeight: 1.08,
              color: theme.color,
              opacity: 1 - leave,
              filter: leave > 0 ? `blur(${leave * 12}px)` : undefined,
            }}
          >
            {card.lines.map((line, row) => (
              <div key={row} style={{ display: "flex", alignItems: "center", gap: "0.26em", whiteSpace: "nowrap" }}>
                {line.map((word, wordIndex) => {
                  const u = EASE_LAND(clamp01((t - word.at) / 0.3));
                  const wordColor = word.color ?? (word.accent ? theme.accent : undefined);
                  return (
                    <span
                      key={`${row}-${wordIndex}-${word.text}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.2em",
                        color: wordColor,
                        opacity: u,
                        filter: u < 1 ? `blur(${(1 - u) * 16}px)` : undefined,
                        translate: `0 ${(1 - u) * 36 - leave * 16}px`,
                      }}
                    >
                      {word.logo ? (
                        <span style={{ display: "inline-flex", width: "0.82em", height: "0.82em", flex: "none" }}>
                          {word.logo}
                        </span>
                      ) : null}
                      {word.text}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
}
