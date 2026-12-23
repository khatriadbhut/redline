import type { CSSProperties } from "react";
import type { BillResult, LineResult } from "@/lib/engine/types";
import { count, dollars, money } from "@/lib/format";
import { getModel } from "@/lib/pricing/models";

/** An old value crossed out in red with the new one under it, or just the value when nothing changed. */
function Marked({ was, now }: { was: string; now: string }) {
  if (was === now) return <span className="was">{was}</span>;
  return (
    <>
      <span className="was">
        <span className="sr-only">Was </span>
        <del>{was}</del>
      </span>
      <span className="now">
        <span className="sr-only">Now </span>
        <ins>{now}</ins>
      </span>
    </>
  );
}

function Row({ row, index, compact }: { row: LineResult; index: number; compact?: boolean }) {
  const { line } = row;
  return (
    <tbody style={{ "--i": index } as CSSProperties}>
      <tr>
        <th scope="row">
          {line.label}
          <span className="spec">
            {count(line.requestsPerMonth)} requests
            <br />
            {count(line.inputTokens)} in, {count(line.outputTokens)} out
          </span>
        </th>
        <td className="model">
          <Marked was={getModel(line.modelId).name} now={getModel(row.recommendedModelId).name} />
        </td>
        {!compact && <td className="why">{row.reason}</td>}
        <td className="cost">
          <Marked was={money(row.currentCost)} now={money(row.optimisedCost)} />
        </td>
      </tr>
      {compact && (
        <tr className="reason">
          <td colSpan={3}>{row.reason}</td>
        </tr>
      )}
    </tbody>
  );
}

interface BillProps {
  result: BillResult;
  /** Puts each reason under its row, for the narrow copy on the landing page. */
  compact?: boolean;
  /** Draws the crossings-out in, once. */
  marking?: boolean;
}

export function Bill({ result, compact, marking }: BillProps) {
  const saves = result.monthlySavings > 0;
  return (
    <div className={`bill${compact ? " compact" : ""}${marking ? " marking" : ""}`}>
      <div className="bill-head">
        <span>LLM API usage, 30 days</span>
        <span>List prices, {result.pricesCheckedOn}</span>
      </div>
      <table>
        <caption className="sr-only">Each job on the bill, what it costs today and what it could cost</caption>
        <thead>
          <tr>
            <th scope="col">Job</th>
            <th scope="col">Model</th>
            {!compact && <th scope="col">What to change</th>}
            <th scope="col" className="cost">A month</th>
          </tr>
        </thead>
        {result.lines.map((row, i) => (
          <Row key={row.line.id} row={row} index={i} compact={compact} />
        ))}
        <tfoot style={{ "--i": result.lines.length } as CSSProperties}>
          <tr>
            <th scope="row" colSpan={compact ? 2 : 3}>
              Total
              {saves && <span className="spec year">{dollars(result.annualSavings)} less over a year</span>}
            </th>
            <td className="cost">
              <Marked was={money(result.currentMonthly)} now={money(result.optimisedMonthly)} />
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
