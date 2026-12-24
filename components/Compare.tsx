import type { LineResult } from "@/lib/engine/types";
import { about, money } from "@/lib/format";
import { getModel } from "@/lib/pricing/models";
import { comparison } from "@/lib/words";
import { Count } from "./Count";

/** Two models side by side. Everything is close except the price, and the price is drawn to scale. */
export function Compare({ row, job, brief = false }: { row: LineResult; job: string; brief?: boolean }) {
  const rows = brief ? comparison(row).slice(0, 1) : comparison(row);
  if (!rows.length) return null;
  const price = row.line.sizeGuessed ? about : money;
  const height = (cost: number) => `${Math.max(0.6, (cost / row.currentCost) * 100)}%`;
  return (
    <table className="compare">
      <caption className="sr-only">{job}: the model you use now and the one that would do</caption>
      <thead>
        <tr>
          <td />
          <th scope="col"><small>Now</small>{getModel(row.line.modelId).name}</th>
          <th scope="col"><small>Worth testing</small>{getModel(row.recommendedModelId).name}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label}>
            <th scope="row">{r.label}<small>{r.hint}</small></th>
            <td>{r.now}</td>
            <td>{r.next}</td>
          </tr>
        ))}
        <tr className="compare-price">
          <th scope="row">Price a month<small>drawn to scale</small></th>
          <td><span>{price(row.currentCost)}</span><i className="extra" style={{ height: height(row.currentCost) }} /></td>
          <td><span><Count from={row.currentCost} to={row.optimisedCost} text={price(row.optimisedCost)} /></span><i style={{ height: height(row.optimisedCost) }} /></td>
        </tr>
      </tbody>
    </table>
  );
}
