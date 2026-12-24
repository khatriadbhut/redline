import type { Metadata } from "next";
import { Page } from "@/components/Chrome";
import { AskDial } from "@/components/start/AskDial";
import { Describe } from "@/components/start/Describe";

export const metadata: Metadata = { title: "Check my bill" };

export default function StartPage() {
  return (
    <Page>
      <section className="hero asking">
        <AskDial />
        <div className="hero-words">
          <h1>What do you use AI for?</h1>
          <Describe full />
        </div>
      </section>
    </Page>
  );
}
