import type { CSSProperties, ReactNode } from "react";

const DAYS = 30;
const CENTRE = 500;

const at = (radius: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return [CENTRE - radius * Math.cos(a), CENTRE - radius * Math.sin(a)].map((n) => n.toFixed(1)).join(" ");
};
const arc = (radius: number) => `M${at(radius, 0)}A${radius} ${radius} 0 0 1 ${at(radius, 180)}`;

interface DialProps {
  /** The part of the bill that is needed, from 0 to 1. */
  share: number;
  /** Width of the coloured band. The whole dial is 500 from centre to edge. */
  band?: number;
  /** Extra drawing on the band, such as the labels on the landing page. */
  children?: ReactNode;
}

/**
 * One month as a meter. Black is what the bill should be, orange is the rest, and the needle from the Meterline logo
 * points at the day you could have stopped. On load it swings back from the end of the month.
 */
export function Dial({ share, band = 126, children }: DialProps) {
  const degrees = Math.min(1, Math.max(0, share)) * 180;
  const inner = CENTRE - band;
  const needle = band * 0.72;
  const tip = CENTRE - inner + 9;
  return (
    <svg className="dial" viewBox="0 0 1000 500" aria-hidden="true" style={{ "--needed": degrees.toFixed(2) } as CSSProperties}>
      <path className="dial-all" d={arc(CENTRE - band / 2)} strokeWidth={band} />
      <path className="dial-needed" d={arc(CENTRE - band / 2)} strokeWidth={band} pathLength={180} />
      {Array.from({ length: DAYS - 1 }, (_, i) => i + 1).map((day) => (
        <path key={day} className="dial-day" d={`M${at(501, day * 6)}L${at(500 - band * (day % 5 ? 0.13 : 0.28), day * 6)}`} />
      ))}
      {children}
      <path className="dial-needle" d={`M${tip} 500L${tip + needle * 0.8} ${500 - needle * 0.13}L${tip + needle} 500L${tip + needle * 0.8} ${500 + needle * 0.13}Z`} />
    </svg>
  );
}

/** The labels written on the big dial. Screen readers get the same facts as a sentence beside it. */
export function DialLabels({ needed, extra, share, band }: { needed: string; extra: string; share: number; band: number }) {
  const [x, y] = at(CENTRE - band / 2 - 5, share * 90 + 0.5).split(" ").map(Number);
  return (
    <>
      <path id="dial-words" d={arc(CENTRE - band + 16)} fill="none" />
      <text className="dial-extra"><textPath href="#dial-words" startOffset="50%">{extra}</textPath></text>
      {[5, 10, 15, 20, 25].map((day) => {
        const [dx, dy] = at(CENTRE - band * 0.45, day * 6).split(" ");
        return <text key={day} className="dial-number" x={dx} y={dy} transform={`rotate(${day * 6 - 90} ${dx} ${dy})`}>{day}</text>;
      })}
      <g className="dial-enough">
        <text x={x} y={y + 3}>{needed}</text>
        <text x={x} y={y + 21}>is enough</text>
      </g>
    </>
  );
}
