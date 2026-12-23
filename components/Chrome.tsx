import Link from "next/link";
import type { ReactNode } from "react";
import { MeterlineLogo } from "./MeterlineLogo";

export function Page({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to the content</a>
      <header className="top">
        <Link href="/" className="home">
          <b>Overkill</b> <span>by <MeterlineLogo /></span>
        </Link>
        <nav aria-label="Main">
          <Link href="/method">How it works</Link>
        </nav>
      </header>
      <main id="main">{children}</main>
    </>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <span>Meterline is a fictional company, made up for a hiring assignment.</span>
      <span>
        <Link href="/method">Prices and method</Link>
        <a href="https://github.com/khatriadbhut/redline">Source</a>
      </span>
    </footer>
  );
}
