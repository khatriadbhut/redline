import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./Line";

export function Page({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to the content</a>
      <header className="top">
        <Link href="/" className="home"><Logo /></Link>
        {action ?? <Link href="/method">How it works</Link>}
      </header>
      <main id="main">{children}</main>
    </>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <span>Redline, by Meterline. A fictional company, made up for a hiring assignment.</span>
      <span>
        <Link href="/method">Prices and method</Link>
        <a href="https://github.com/khatriadbhut/redline">Source</a>
      </span>
    </footer>
  );
}
