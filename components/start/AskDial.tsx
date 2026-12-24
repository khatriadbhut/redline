"use client";

import { type CSSProperties, useDeferredValue, useMemo } from "react";
import { glimpse } from "@/lib/intake/simple";
import { arc, at, CENTRE } from "../Dial";
import { useDraft } from "../useDraft";

const BAND = 92;
const GAP = 0.7;
const MIDDLE = CENTRE - BAND / 2;

const between = (radius: number, from: number, to: number) => `M${at(radius, from)}A${radius} ${radius} 0 0 1 ${at(radius, to)}`;

/** The dial as a question. Its three parts fill in as the text says them, and the needle points at the next one missing. */
export function AskDial() {
  const description = useDeferredValue(useDraft().description);
  const known = useMemo(() => glimpse(description), [description]);
  const parts = [
    { ask: "What it does", got: known.what },
    { ask: "Which AI", got: known.ai },
    { ask: "How often", got: known.often },
  ];
  const missing = parts.findIndex((p) => !p.got);

  return (
    <>
      <div className="month" style={{ "--point": missing < 0 ? 174 : 30 + missing * 60 } as CSSProperties}>
        <svg className="dial asks" viewBox="0 0 1000 500" aria-hidden="true">
          <path id="ask-words" d={arc(MIDDLE - 9)} fill="none" />
          {parts.map(({ ask, got }, i) => {
            const d = between(MIDDLE, i * 60 + (i ? GAP : 0), i * 60 + 60 - (i < 2 ? GAP : 0));
            return (
              <g key={ask} data-got={got ? "" : undefined}>
                <path className="ask-part" d={d} strokeWidth={BAND} />
                <path className="ask-fill" d={d} strokeWidth={BAND} pathLength={100} />
                <text className="ask-word"><textPath href="#ask-words" startOffset={`${((i + 0.5) / 3) * 100}%`}>{got ?? ask}</textPath></text>
              </g>
            );
          })}
          <path className="dial-needle" d={`M${BAND + 9} 500L${BAND + 62} 491.4L${BAND + 75} 500L${BAND + 62} 508.6Z`} />
        </svg>
      </div>
      <dl className="known" aria-live="polite">
        {parts.map(({ ask, got }) => (
          <div key={ask} data-got={got ? "" : undefined}>
            <dt>{ask}</dt>
            <dd>{got ?? <span className="sr-only">not said yet</span>}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
