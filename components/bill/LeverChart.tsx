import Link from "next/link";
import type { CSSProperties } from "react";
import { METERLINE_DISCOUNT } from "@/lib/engine/optimise";
import { type BillResult, type Lever, LEVERS } from "@/lib/engine/types";
import { about, exact } from "@/lib/format";

const LEVER_NAMES: Record<Lever, string> = {
  downgrade: "Cheaper models",
  routing: "Small model for easy requests",
  batch: "Discount for work that can wait",
  caching: "Discount for repeated text",
};

interface Bar {
  name: string;
  amount: string;
  /** Percent of today's bill. */
  left: number;
  width: number;
  kind: "total" | "now total" | "cut";
}

/** One orange bar per saving. Each starts where the last one stopped, so nothing can be counted twice. */
export function LeverChart({ result }: { result: BillResult }) {
  const price = result.range ? about : exact;
  const whole = result.currentMonthly;
  const share = (n: number) => (whole > 0 ? (n / whole) * 100 : 0);
  const optional = result.lines.reduce((total, l) => total + (l.optionalRouting?.savings ?? 0), 0);
  const withMeterline = result.optimisedMonthly - result.committedExtra;

  const cuts: Bar[] = LEVERS.map((lever, i) => {
    const amount = result.levers[lever];
    const left = whole - LEVERS.slice(0, i + 1).reduce((total, l) => total + result.levers[l], 0);
    return { name: LEVER_NAMES[lever], amount: `\u2212${price(amount)}`, left: share(left), width: share(amount), kind: "cut" };
  });
  const bars: Bar[] = [
    // Changes that save nothing here are left out.
    { name: "You pay now", amount: price(whole), left: 0, width: 100, kind: "now total" },
    ...cuts.filter((c) => c.width > 0),
    { name: "Enough", amount: price(result.optimisedMonthly), left: 0, width: share(result.optimisedMonthly), kind: "total" },
  ];

  return (
    <section className="band" aria-labelledby="chart-title">
      <h2 id="chart-title">What brings it down</h2>
      <div>
        <table className="chart">
          <caption className="sr-only">Monthly cost today, what each change takes off, and the cost after</caption>
          <tbody>
            {bars.map((b) => (
              <tr key={b.name} className={b.kind}>
                <th scope="row">{b.name}</th>
                <td className="plot" aria-hidden="true"><i style={{ left: `${b.left}%`, width: `${b.width}%`, "--needed": `${share(result.optimisedMonthly)}%` } as CSSProperties} /></td>
                <td className="amount">{b.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="chart-note">
          {optional > 0 && <>Routing easy requests to a smaller model would save another {price(optional)}, but you asked for the strongest, so it isn&rsquo;t counted. </>}
          Meterline&rsquo;s {METERLINE_DISCOUNT * 100}% off list price would bring this to {price(withMeterline)}. <Link href="/method">See the sums</Link>
        </p>
      </div>
    </section>
  );
}
