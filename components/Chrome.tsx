import Link from "next/link";
import type { ReactNode } from "react";

/** The sheet every page is printed on. */
export function Sheet({ children }: { children: ReactNode }) {
  return (
    <div className="sheet">
      <a className="skip" href="#main">Skip to the content</a>
      <header className="top">
        <Link className="wordmark" href="/">Redline</Link>
        <small>by Meterline</small>
        <nav aria-label="Main">
          <Link href="/method">How it works</Link>
          <Link href="/#lines">Your bill</Link>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="foot">
        <p>
          Prices come from each provider&rsquo;s own page and are linked on the <Link href="/method">method page</Link>. Meterline is a
          fictional company, made up for a hiring assignment.
        </p>
        <p>
          <a href="https://github.com/khatriadbhut/redline">Source code</a>
        </p>
      </footer>
    </div>
  );
}
