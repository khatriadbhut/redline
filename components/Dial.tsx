import type { CSSProperties, ReactNode } from "react";

export const CENTRE = 500;

export const at = (radius: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return [CENTRE - radius * Math.cos(a), CENTRE - radius * Math.sin(a)].map((n) => n.toFixed(1)).join(" ");
};
export const arc = (radius: number) => `M${at(radius, 0)}A${radius} ${radius} 0 0 1 ${at(radius, 180)}`;

interface DialProps {
  /** The part of the bill that is needed, from 0 to 1. */
  share: number;
  /** Width of the coloured band. The whole dial is 500 from centre to edge. */
  band?: number;
  className?: string;
  children?: ReactNode;
}

/**
 * One month as a meter. Black is what the bill should be, orange is the rest, and the needle from the Meterline logo
 * points at the day you could have stopped. Everything that moves is two numbers in CSS: how far the month has run
 * (--run) and where the needle points (--point), both in degrees.
 */
export function Dial({ share, band = 100, className = "", children }: DialProps) {
  const middle = arc(CENTRE - band / 2);
  const needle = band * 0.72;
  const tip = band + 9;
  return (
    <svg className={`dial ${className}`} viewBox="0 0 1000 500" aria-hidden="true" style={{ "--needed": (Math.min(1, Math.max(0, share)) * 180).toFixed(2) } as CSSProperties}>
      <path className="dial-all" d={middle} strokeWidth={band} />
      <path className="dial-needed" d={middle} strokeWidth={band} pathLength={180} />
      {/* The days still to come, laid over the rest. */}
      <path className="dial-ahead" d={middle} strokeWidth={band + 2} pathLength={180} />
      {children}
      <path className="dial-needle" d={`M${tip} 500L${tip + needle * 0.8} ${500 - needle * 0.13}L${tip + needle} 500L${tip + needle * 0.8} ${500 + needle * 0.13}Z`} />
    </svg>
  );
}
