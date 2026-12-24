import type { CSSProperties } from "react";
import { arc, at, CENTRE } from "./Dial";

const BAND = 92;
const GAP = 0.7;
const MIDDLE = CENTRE - BAND / 2;

const between = (radius: number, from: number, to: number) => `M${at(radius, from)}A${radius} ${radius} 0 0 1 ${at(radius, to)}`;

export interface Part {
  ask: string;
  /** What we understood, or null while it is missing. */
  got: string | null;
  guessed?: boolean;
}

const state = ({ got, guessed }: Part) => (got ? (guessed ? "guessed" : "known") : undefined);

/** The dial in three parts: grey is missing, black was said, orange is our guess. The needle points at the first thing to look at. */
export function PartsDial({ parts }: { parts: Part[] }) {
  const look = [parts.findIndex((p) => !p.got), parts.findIndex((p) => p.guessed)].find((i) => i >= 0);
  return (
    <>
      <div className="month" style={{ "--point": look === undefined ? 174 : 30 + look * 60 } as CSSProperties}>
        <svg className="dial asks" viewBox="0 0 1000 500" aria-hidden="true">
          <path id="ask-words" d={arc(MIDDLE - 9)} fill="none" />
          {parts.map((part, i) => {
            const d = between(MIDDLE, i * 60 + (i ? GAP : 0), i * 60 + 60 - (i < 2 ? GAP : 0));
            return (
              <g key={part.ask} data-got={state(part)}>
                <path className="ask-part" d={d} strokeWidth={BAND} />
                <path className="ask-fill" d={d} strokeWidth={BAND} pathLength={100} />
                <text className="ask-word"><textPath href="#ask-words" startOffset={`${((i + 0.5) / 3) * 100}%`}>{part.got ?? part.ask}</textPath></text>
              </g>
            );
          })}
          <path className="dial-needle" d={`M${BAND + 9} 500L${BAND + 62} 491.4L${BAND + 75} 500L${BAND + 62} 508.6Z`} />
        </svg>
      </div>
      <dl className="known" aria-live="polite">
        {parts.map((part) => (
          <div key={part.ask} data-got={state(part)}>
            <dt>{part.ask}</dt>
            <dd>{part.got ?? <span className="sr-only">not said yet</span>}{part.guessed && <span className="sr-only">, our guess</span>}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
