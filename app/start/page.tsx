import type { Metadata } from "next";
import { Page } from "@/components/Chrome";
import { Describe } from "@/components/start/Describe";

export const metadata: Metadata = { title: "Check my bill" };

export default function StartPage() {
  return (
    <Page>
      <div className="step">
        <h1>What do you use AI for?</h1>
        <p className="lede">What it does, which AI it runs on, and how often.</p>
        <Describe full />
      </div>
    </Page>
  );
}
