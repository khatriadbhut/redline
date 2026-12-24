import type { ReactNode } from "react";
import type { BillResult } from "@/lib/engine/types";
import { dollars, yearlySaving } from "@/lib/format";
import { Count } from "../Count";
import { Dial } from "../Dial";

/** The dial people screenshot, one sentence, and one thing to do. */
export function Verdict({ result, actions }: { result: BillResult; actions: ReactNode }) {
  const fine = result.verdict === "efficient";
  const now = dollars(result.currentMonthly);
  return (
    <div className="verdict">
      <div className="verdict-dial">
        <Dial share={result.currentMonthly > 0 ? result.optimisedMonthly / result.currentMonthly : 1} className="returns" />
        <p><b>{fine ? now : <Count from={result.currentMonthly} to={result.optimisedMonthly} whole />}</b> {fine ? "a month" : "a month is enough"}</p>
      </div>
      <p className="verdict-line">
        {!fine
          ? `You pay ${now} now. That’s ${yearlySaving(result)} too much every year.`
          : result.monthlySavings >= 1
            ? `We could only take ${dollars(result.monthlySavings)} a month off. That may not be worth your time.`
            : "Nothing we price does the same work for less."}
      </p>
      {actions}
    </div>
  );
}
