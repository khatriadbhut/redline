import type { LineResult } from "@/lib/engine/types";
import { money, tokenPrice } from "@/lib/format";
import { getModel } from "@/lib/pricing/models";
import { PROVIDERS } from "@/lib/pricing/providers";
import { TIER_LABELS } from "@/lib/tiers";

export function JobDetails({ rows }: { rows: LineResult[] }) {
  return (
    <section className="block" aria-labelledby="options-title">
      <h2 id="options-title">Models that would do each job</h2>
      {rows.map((row) => (
        <article key={row.line.id} className="job">
          <h3>{row.line.label}</h3>
          {row.options.length > 0 ? (
            <div className="scroll">
              <table className="grid-table options">
                <caption className="sr-only">Model options for {row.line.label}</caption>
                <thead>
                  <tr>
                    <th scope="col">Model</th>
                    <th scope="col">Our tier</th>
                    <th scope="col" className="num">In / out per 1M</th>
                    <th scope="col" className="num">A month</th>
                    <th scope="col">The trade-off</th>
                  </tr>
                </thead>
                <tbody>
                  {row.options.map((o) => {
                    const model = getModel(o.modelId);
                    return (
                      <tr key={o.modelId}>
                        <th scope="row">
                          <a href={model.priceUrl} rel="noreferrer">{model.name}</a>
                        </th>
                        <td>{TIER_LABELS[o.tier]}, {PROVIDERS[model.provider].name}</td>
                        <td className="num">
                          {tokenPrice(o.inputPrice)} / {tokenPrice(o.outputPrice)}<span className="phone-only"> per 1M</span>
                        </td>
                        <td className="num month">
                          {money(o.monthlyCost)}<span className="phone-only"> a month</span>
                        </td>
                        <td className="trade">{o.tradeOff}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No model we price takes a prompt this long at the quality you asked for, so we left this line alone.</p>
          )}
          {row.notes.length > 0 && (
            <ul className="notes">
              {row.notes.map((note) => <li key={note}>{note}</li>)}
            </ul>
          )}
        </article>
      ))}
    </section>
  );
}
