import type { CSSProperties } from "react";

/** The logo: the word "Red", then a red line. */
export function Logo() {
  return (
    <span className="logo">
      <span aria-hidden="true">Red<i /></span>
      <span className="sr-only">Redline</span>
    </span>
  );
}

/** An old price with the line through it. */
export function Struck({ children }: { children: string }) {
  return (
    <del className="struck">
      <span className="sr-only">was </span>
      {children}
    </del>
  );
}

/** A new price whose digits roll into place once. Screen readers get the plain number. */
export function Rolled({ children }: { children: string }) {
  let place = 0;
  return (
    <ins className="rolled">
      <span className="sr-only">now {children}</span>
      <span aria-hidden="true">
        {[...children].map((character, i) =>
          /\d/.test(character) ? (
            <span key={i} className="digit" style={{ "--d": Number(character), "--n": place++ } as CSSProperties}>
              {/* The real digit sets the width; the column of ten rolls over it. */}
              <i>{character}</i>
              <span>{"0123456789".split("").map((d) => <b key={d}>{d}</b>)}</span>
            </span>
          ) : (
            <span key={i}>{character}</span>
          ),
        )}
      </span>
    </ins>
  );
}

/** Roughly how many ems wide a price is in the expanded face, so any bill fills the width and none overflows it. */
const widthInEms = (price: string) => [...price].reduce((total, c) => total + (/[,.]/.test(c) ? 0.32 : 0.8), 0);

/** The old price, the line, and the new one, as large as the screen allows. */
export function Poster({ was, now, caption }: { was: string; now?: string; caption: string }) {
  return (
    <div className="poster" style={{ "--ems": Math.max(3, widthInEms(was)).toFixed(2) } as CSSProperties}>
      <p className="poster-price">
        {now ? <Struck>{was}</Struck> : <span>{was}</span>}
        {now && <Rolled>{now}</Rolled>}
      </p>
      <p className="poster-caption">{caption}</p>
    </div>
  );
}
