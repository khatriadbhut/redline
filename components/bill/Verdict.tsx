import type { ReactNode } from "react";
import type { BillResult } from "@/lib/engine/types";
import { dollars, headline, span } from "@/lib/format";
import { Count } from "../Count";
import { Dial } from "../Dial";

/** The dial people screenshot, the two amounts beside it, and one thing to do. */
export function Verdict({ result, actions }: { result: BillResult; actions: ReactNode }) {
  const fine = result.verdict === "efficient";
  const { now, enough, year } = headline(result);
  return (
    <div className="verdict">
      <div className="verdict-dial">
        <Dial share={result.currentMonthly > 0 ? result.optimisedMonthly / result.currentMonthly : 1} className="returns" />
        <p><b>{fine ? now : <Count from={result.currentMonthly} to={result.optimisedMonthly} text={enough} />}</b> {fine ? "a month" : result.range ? "a month is about enough" : "a month is enough"}</p>
      </div>
      {fine ? (
        <p className="verdict-line">
          {result.monthlySavings >= 1 ? `We could only take ${dollars(result.monthlySavings)} a month off. That may not be worth your time.` : "Nothing we price does the same work for less."}
        </p>
      ) : (
        <dl className="figures">
          <div><dt>You pay now</dt><dd>{now}</dd></div>
          <div><dt>You’d save a year</dt><dd>{year}</dd></div>
        </dl>
      )}
      {result.range && <p className="small">You didn’t give a size, so we guessed. You could be paying {span(result.range.now)} a month.</p>}
      {actions}
    </div>
  );
}
