"use client";

import { type ReactNode, useEffect, useRef } from "react";

/** Marks its content when it first comes into view, so CSS can play it once. Without JavaScript nothing is hidden. */
export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.dataset.seen = "no";
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.seen = "yes";
      seen.disconnect();
    }, { threshold: 0.35 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return <div className="reveal" ref={ref}>{children}</div>;
}
