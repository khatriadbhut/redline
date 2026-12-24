"use client";

import { type ReactNode, useEffect, useRef } from "react";

/** Marks its content when it first comes into view, so CSS can play it once. Nothing is ever hidden while it waits. */
export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.seen = "yes";
      seen.disconnect();
    }, { rootMargin: "0px 0px -15% 0px" });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return <div className="reveal" ref={ref}>{children}</div>;
}
