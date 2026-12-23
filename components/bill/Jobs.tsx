import type { LineResult } from "@/lib/engine/types";
import { count, money, tokenPrice } from "@/lib/format";
import { getModel } from "@/lib/pricing/models";
import { TIER_LABELS } from "@/lib/tiers";
import { Struck } from "../Line";

/** One row per job. The reasoning and the other models wait behind a tap. */
export function BillJobs({ rows }: { rows: LineResult[] }) {
  return (
    <section className="band bill" aria-labelledby="jobs-title">
      <h2 id="jobs-title">What to change</h2>
      <div className="rows">
        {rows.map((row) => <Job key={row.line.id} row={row} open={rows.length === 1} />)}
      </div>
    </section>
  );
}

function Job({ row, open }: { row: LineResult; open: boolean }) {
  const { line } = row;
  const saves = row.savings > 0;
  return (
    <details className="row" open={open}>
      <summary>
        <span className="row-name">{line.label}</span>
        <span className="row-price">
          {saves ? <><Struck>{money(row.currentCost)}</Struck> <ins>{money(row.optimisedCost)}</ins></> : money(row.currentCost)}
        </span>
        <span className="row-why">{row.reason}</span>
      </summary>
      <div className="row-more">
        {row.options.length > 0 ? (
          <table className="options">
            <caption>Models that would do this job</caption>
            <thead className="sr-only">
              <tr><th scope="col">Model</th><th scope="col">Cost a month</th><th scope="col">Trade-off</th></tr>
            </thead>
            <tbody>
              {row.options.map((o) => {
                const model = getModel(o.modelId);
                return (
                  <tr key={o.modelId}>
                    <th scope="row">
                      <a href={model.priceUrl} rel="noreferrer">{model.name}</a>
                      <small>{TIER_LABELS[o.tier]} tier, {tokenPrice(o.inputPrice)} in, {tokenPrice(o.outputPrice)} out</small>
                    </th>
                    <td className="option-price">{money(o.monthlyCost)}</td>
                    <td>{o.tradeOff}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p>No model we price takes a prompt this long at the quality you asked for, so we left it alone.</p>
        )}
        <ul className="notes">
          <li>Based on {count(line.requestsPerMonth)} requests a month, {count(line.inputTokens)} tokens in and {count(line.outputTokens)} out.</li>
          {row.notes.map((note) => <li key={note}>{note}</li>)}
        </ul>
      </div>
    </details>
  );
}
