"use client";

import { useEffect, useRef } from "react";
import { dollars, money } from "@/lib/format";

/** A price that runs from what you pay to what you need, once, when it comes into view. The page always holds the final number. */
export function Count({ from, to, text }: { from: number; to: number; text?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const final = text ?? money(to);

  useEffect(() => {
    const el = ref.current;
    if (!el || from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      let start = 0;
      const step = (t: number) => {
        start ||= t;
        const k = Math.min(1, (t - start) / 1300);
        el.textContent = k < 1 ? dollars(to + (from - to) * (1 - k) ** 3) : final;
        if (k < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = final;
    };
  }, [from, to, final]);

  return (
    <>
      <span className="sr-only">{final}</span>
      <span ref={ref} aria-hidden="true">{final}</span>
    </>
  );
}
