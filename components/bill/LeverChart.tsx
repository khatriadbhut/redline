import Link from "next/link";
import { METERLINE_DISCOUNT } from "@/lib/engine/optimise";
import { type BillResult, type Lever, LEVERS } from "@/lib/engine/types";
import { exact } from "@/lib/format";

const LEVER_NAMES: Record<Lever, string> = {
  downgrade: "Cheaper models",
  routing: "Routing easy requests",
  batch: "Batch pricing",
  caching: "Prompt caching",
};

interface Bar {
  name: string;
  amount: string;
  /** Percent of today's bill. */
  left: number;
  width: number;
  kind: "total" | "cut" | "maybe";
}

/** The red line again, once per saving. Each starts where the last one stopped, so nothing can be counted twice. */
export function LeverChart({ result }: { result: BillResult }) {
  const whole = result.currentMonthly;
  const share = (n: number) => (whole > 0 ? (n / whole) * 100 : 0);
  const optional = result.lines.reduce((total, l) => total + (l.optionalRouting?.savings ?? 0), 0);
  const withMeterline = result.optimisedMonthly - result.committedExtra;

  const cuts: Bar[] = LEVERS.map((lever, i) => {
    const amount = result.levers[lever];
    const left = whole - LEVERS.slice(0, i + 1).reduce((total, l) => total + result.levers[l], 0);
    return { name: LEVER_NAMES[lever], amount: amount > 0 ? `\u2212${exact(amount)}` : exact(0), left: share(left), width: share(amount), kind: "cut" };
  });
  const bars: Bar[] = [
    { name: "Today", amount: exact(whole), left: 0, width: 100, kind: "total" },
    ...cuts,
    { name: "After", amount: exact(result.optimisedMonthly), left: 0, width: share(result.optimisedMonthly), kind: "total" },
  ];

  return (
    <section className="band" aria-labelledby="chart-title">
      <h2 id="chart-title">Where it comes off</h2>
      <div>
        <table className="chart">
          <caption className="sr-only">Monthly cost today, what each change takes off, and the cost after</caption>
          <tbody>
            {bars.map((b) => (
              <tr key={b.name} className={b.kind}>
                <th scope="row">{b.name}</th>
                <td className="plot" aria-hidden="true"><i style={{ left: `${b.left}%`, width: `${b.width}%` }} data-zero={b.width <= 0 || undefined} /></td>
                <td className="amount">{b.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="chart-note">
          {optional > 0 && <>Routing easy requests to a smaller model would save another {exact(optional)}, but you asked for frontier, so it isn&rsquo;t counted. </>}
          Meterline&rsquo;s {METERLINE_DISCOUNT * 100}% off list price would bring this to {exact(withMeterline)}. <Link href="/method">How it&rsquo;s worked out</Link>
        </p>
      </div>
    </section>
  );
}
