import type { BillResult } from "@/lib/engine/types";
import { dollars } from "@/lib/format";

/** The numbers people screenshot. When there is little to save, it says that instead. */
export function Headline({ result }: { result: BillResult }) {
  if (result.verdict === "efficient") {
    return (
      <>
        <h1 className="headline steady">This bill is already in good shape</h1>
        <p className="year-line">
          You pay {dollars(result.currentMonthly)} a month.{" "}
          {result.monthlySavings >= 1
            ? `We could only find ${dollars(result.monthlySavings)} a month to take off (${dollars(result.annualSavings)} a year), which may not be worth your time.`
            : "We looked at every model we price and found nothing worth changing."}
        </p>
      </>
    );
  }
  return (
    <>
      <h1 className="headline marking">
        <span className="sr-only">You pay </span>
        <del>{dollars(result.currentMonthly)}</del>
        <span className="sr-only"> a month. It could be </span>
        <ins>{dollars(result.optimisedMonthly)}</ins>
        <span className="unit">a month</span>
      </h1>
      <p className="year-line">
        That&rsquo;s <strong>{dollars(result.annualSavings)} less over a year</strong>, at list prices. Test a new model on your own prompts
        before you switch.
      </p>
    </>
  );
}
