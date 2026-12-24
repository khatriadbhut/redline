"use client";

import { type CSSProperties, useEffect, useRef } from "react";

/**
 * The name, standing on the bottom edge of the page. Its letters rise into place when they come into view, and the last
 * one keeps going past the others in the same move. It plays again after it has been out of sight. Without scripts the name is just there.
 */
export function Giant() {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.4) el.dataset.state = "in";
      else if (!entry.isIntersecting) el.dataset.state = "waiting";
    }, { threshold: [0, 0.4] });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <p className="giant" aria-hidden="true" ref={ref}>
      {[..."Overkill"].map((letter, i) => <span key={i} style={{ "--i": i } as CSSProperties}>{letter}</span>)}
    </p>
  );
}
