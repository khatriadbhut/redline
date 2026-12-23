import type { ReactNode } from "react";
import type { BillResult } from "@/lib/engine/types";
import { dollars, yearlySaving } from "@/lib/format";
import { Poster } from "../Line";

/** The numbers people screenshot, one sentence, and one thing to do. */
export function Verdict({ result, actions }: { result: BillResult; actions: ReactNode }) {
  const now = dollars(result.currentMonthly);
  if (result.verdict === "efficient") {
    return (
      <section className="hero verdict">
        <Poster was={now} caption="Per month" />
        <h1>Your bill is fine</h1>
        <div className="hero-go">
          <p>
            {result.monthlySavings >= 1
              ? `We could only take ${dollars(result.monthlySavings)} a month off. That may not be worth your time.`
              : "Nothing we price does the same work for less."}
          </p>
          {actions}
        </div>
      </section>
    );
  }
  return (
    <section className="hero verdict">
      <Poster was={now} now={dollars(result.optimisedMonthly)} caption="Per month" />
      <h1>{yearlySaving(result)} less a year</h1>
      <div className="hero-go">
        <p>Test a new model on your own prompts before you switch.</p>
        {actions}
      </div>
    </section>
  );
}
