"use client";

import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { dollars } from "@/lib/format";
import { moment } from "@/lib/month";
import { arc, at, CENTRE, Dial } from "./Dial";

const BAND = 92;

/**
 * The dial on the landing page. When the page opens, the month runs from the 1st to the 30th and the needle swings back.
 * After that you can move it: along the band with a mouse or a finger, or with the arrow keys.
 */
export function MonthDial({ monthly, needed }: { monthly: number; needed: number }) {
  const box = useRef<HTMLDivElement>(null);
  /** How far through the month to show, from 0 to 1. Null is the resting state. */
  const [run, setRun] = useState<number | null>(null);
  const [held, setHeld] = useState(false);
  const share = needed / monthly;
  const now = moment(run ?? 1, monthly, needed);
  const [x, y] = at(CENTRE - BAND / 2, share * 90 + 0.5).split(" ").map(Number);

  // The opening is a CSS animation. This only reads where it has got to, so the dollars keep up with it.
  useEffect(() => {
    const dial = box.current?.querySelector(".dial");
    const opening = dial?.getAnimations().find((a) => (a as CSSAnimation).animationName === "month");
    if (!dial || !opening) return;
    let frame = 0;
    const follow = () => {
      const running = opening.playState === "running";
      setRun(running ? Number(getComputedStyle(dial).getPropertyValue("--run")) / 180 : null);
      if (running) frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (held || run === null) return;
    if (box.current?.querySelector(".dial")?.getAnimations().some((a) => (a as CSSAnimation).animationName === "month")) return;
    const rest = setTimeout(() => setRun(null), 900);
    return () => clearTimeout(rest);
  }, [held, run]);

  function move(event: PointerEvent<SVGPathElement>) {
    const dial = event.currentTarget.ownerSVGElement;
    if (!dial) return;
    const r = dial.getBoundingClientRect();
    const [dx, dy] = [r.left + r.width / 2 - event.clientX, r.bottom - event.clientY];
    const degrees = dy <= 0 ? (dx > 0 ? 0 : 180) : (Math.atan2(dy, dx) * 180) / Math.PI;
    // Touching the dial during the opening skips to the end of it.
    for (const a of dial.getAnimations()) if ((a as CSSAnimation).animationName === "month") a.finish();
    setHeld(true);
    setRun(degrees / 180);
  }

  const moved = held && run !== null;
  return (
    <div className="month" ref={box} data-held={moved || undefined} style={moved ? ({ "--run": run * 180, "--point": run * 180 } as CSSProperties) : undefined}>
      <Dial share={share} band={BAND} className="opens">
        <path id="dial-words" d={arc(CENTRE - BAND / 2 - 11)} fill="none" />
        <text className="dial-extra"><textPath href="#dial-words" startOffset="50%">{now.verdict}</textPath></text>
        <text className="dial-end" x={BAND / 2} y={524}>1st</text>
        <text className="dial-end" x={1000 - BAND / 2} y={524}>30th</text>
        <g className="dial-enough">
          <text x={x} y={y + 3}>{dollars(needed)}</text>
          <text x={x} y={y + 21}>is enough</text>
        </g>
        <path className="dial-grip" d={arc(CENTRE - BAND / 2 - 32)} strokeWidth={BAND + 76} onPointerDown={move} onPointerMove={move} onPointerLeave={() => setHeld(false)} onPointerCancel={() => setHeld(false)} />
      </Dial>
      <p className="month-now" aria-hidden="true">
        {run === null ? <><b>{dollars(needed)}</b> is enough</> : <><b>{now.spent}</b> by the {now.day}</>}
      </p>
      <input
        className="month-keys"
        type="range"
        min={1}
        max={30}
        value={run === null ? Math.ceil(share * 30) : Math.max(1, Math.round(run * 30))}
        aria-label="Day of the month"
        aria-valuetext={run === null ? `By the 3rd, ${dollars(needed)} is spent and that is enough` : `${now.day}: ${now.spent} spent. ${now.verdict}`}
        onChange={(e) => {
          setHeld(true);
          setRun(Number(e.target.value) / 30);
        }}
        onBlur={() => setHeld(false)}
      />
    </div>
  );
}
