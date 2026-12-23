import type { Metadata } from "next";
import { Page } from "@/components/Chrome";
import { Describe } from "@/components/start/Describe";

export const metadata: Metadata = { title: "Check my bill" };

export default function StartPage() {
  return (
    <Page>
      <div className="step">
        <h1>What do you use AI for?</h1>
        <p className="lede">Plain words are fine. Say what it does, which AI it runs on, and roughly how often.</p>
        <Describe focus />
      </div>
    </Page>
  );
}
