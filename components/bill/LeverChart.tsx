import { METERLINE_DISCOUNT } from "@/lib/engine/optimise";
import { type BillResult, type Lever, LEVERS } from "@/lib/engine/types";
import { money } from "@/lib/format";
import Link from "next/link";

const LEVER_NAMES: Record<Lever, string> = {
  downgrade: "Cheaper models",
  routing: "Routing easy requests",
  batch: "Batch pricing",
  caching: "Prompt caching",
};

const width = (part: number, whole: number) => `${whole > 0 ? (part / whole) * 100 : 0}%`;

/** A waterfall: each red bar starts where the last one stopped, so it's plain that no saving is counted twice. */
export function LeverChart({ result }: { result: BillResult }) {
  const whole = result.currentMonthly;
  const optional = result.lines.reduce((total, l) => total + (l.optionalRouting?.savings ?? 0), 0);
  const steps = LEVERS.map((lever, i) => {
    const saved = LEVERS.slice(0, i).reduce((total, l) => total + result.levers[l], 0);
    return { lever, amount: result.levers[lever], left: whole - saved - result.levers[lever] };
  }).filter((step) => step.lever !== "routing" || step.amount > 0 || optional === 0);

  return (
    <section className="block levers" aria-labelledby="levers-title">
      <div className="intro">
        <h2 id="levers-title">Where the {money(result.monthlySavings)} comes off</h2>
        <p>
          The model comes first because it sets the price every other discount is taken from. Each step only works on what the one
          before it left, so nothing is counted twice.
        </p>
        {optional > 0 && (
          <p>
            The striped bar isn&rsquo;t in your total. It&rsquo;s what routing easy requests would save on the jobs you said must stay
            frontier.
          </p>
        )}
        <p>
          <Link href="/method">How every step is worked out</Link>
        </p>
      </div>
      <table className="waterfall">
        <caption className="sr-only">Monthly cost today, what each change takes off, and the cost after</caption>
        <tbody>
          <tr className="end">
            <th scope="row">Today</th>
            <td className="plot" aria-hidden="true">
              <span className="track"><i style={{ left: 0, width: "100%" }} /></span>
            </td>
            <td className="amount">{money(whole)}</td>
          </tr>
          {steps.map(({ lever, amount, left }) => (
            <tr key={lever} className={amount > 0 ? undefined : "none"}>
              <th scope="row">{LEVER_NAMES[lever]}</th>
              <td className="plot" aria-hidden="true">
                <span className="track">{amount > 0 && <i style={{ left: width(left, whole), width: width(amount, whole) }} />}</span>
              </td>
              <td className="amount">{amount > 0 ? `-${money(amount)}` : "$0"}</td>
            </tr>
          ))}
          <tr className="end">
            <th scope="row">After</th>
            <td className="plot" aria-hidden="true">
              <span className="track"><i style={{ left: 0, width: width(result.optimisedMonthly, whole) }} /></span>
            </td>
            <td className="amount">{money(result.optimisedMonthly)}</td>
          </tr>
          {optional > 0 && (
            <tr>
              <th scope="row">Optional: route easy requests</th>
              <td className="plot" aria-hidden="true">
                <span className="track">
                  <i className="maybe" style={{ left: width(result.optimisedMonthly - optional, whole), width: width(optional, whole) }} />
                </span>
              </td>
              <td className="amount">(-{money(optional)})</td>
            </tr>
          )}
          <tr>
            <th scope="row">With Meterline&rsquo;s {METERLINE_DISCOUNT * 100}% off</th>
            <td className="plot" aria-hidden="true">
              <span className="track"><i style={{ left: 0, width: width(result.optimisedMonthly - result.committedExtra, whole), background: "var(--ink-soft)" }} /></span>
            </td>
            <td className="amount">{money(result.optimisedMonthly - result.committedExtra)}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
