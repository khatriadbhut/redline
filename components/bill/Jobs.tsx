import type { LineResult } from "@/lib/engine/types";
import { about, count, money, tokenPrice } from "@/lib/format";
import { getModel } from "@/lib/pricing/models";
import { TIER_LABELS } from "@/lib/tiers";
import { shortAdvice } from "@/lib/words";
import { Basis } from "../Basis";
import { Compare } from "../Compare";
import { Split } from "../Split";

/** One row and one bar per job. The comparison, the reasoning and the other models wait behind a tap. */
export function BillJobs({ rows }: { rows: LineResult[] }) {
  const most = Math.max(...rows.map((r) => r.currentCost), 0.01);
  return (
    <div className="rows">
      {rows.map((row) => <Job key={row.line.id} row={row} most={most} open={rows.length === 1} />)}
    </div>
  );
}

function Job({ row, most, open }: { row: LineResult; most: number; open: boolean }) {
  const { line } = row;
  const price = line.sizeGuessed ? about : money;
  const steps = line.steps ?? 1;
  return (
    <details className="row" open={open}>
      <summary>
        <span className="job-name">{line.label}</span>
        <span className="job-price">{price(row.optimisedCost)}{row.savings > 0 && <small> was {price(row.currentCost)}</small>}</span>
        <span className="job-how">{shortAdvice(row)}</span>
        {row.currentCost > 0 && <Split was={row.currentCost} now={row.optimisedCost} most={most} />}
      </summary>
      <div className="row-more">
        <Compare row={row} job={line.label} />
        <p>{row.reason} Test a new model on your own work before you switch.</p>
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
                    <td className="option-price">{price(o.monthlyCost)}</td>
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
          <li>
            Based on {count(line.requestsPerMonth)} {steps > 1 ? `tasks a month of ${steps} steps, each` : "requests a month, each"} reading {count(line.inputTokens)} tokens and writing {count(line.outputTokens)}.
            {line.sizeGuessed && <> <Basis task={line.task} /></>}
          </li>
          {row.notes.map((note) => <li key={note}>{note}</li>)}
        </ul>
      </div>
    </details>
  );
}
