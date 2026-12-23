import { optimiseBill } from "./engine/optimise";
import type { BillResult } from "./engine/types";
import type { WorkloadLine } from "./workload";

const MIN_CHANGE_DOLLARS = 10;
const MIN_CHANGE_SHARE = 0.1;

/** Marks a saved bill again at today's prices. Returns it only when the saving grew enough to be worth an email. */
export function newlyWorthTelling(lines: WorkloadLine[], lastSavings: number): BillResult | null {
  const result = optimiseBill(lines);
  const gain = result.monthlySavings - lastSavings;
  return gain >= MIN_CHANGE_DOLLARS && gain >= result.currentMonthly * MIN_CHANGE_SHARE ? result : null;
}
