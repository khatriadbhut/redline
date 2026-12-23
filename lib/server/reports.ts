import "server-only";
import { randomBytes } from "node:crypto";
import { cache } from "react";
import { optimiseBill } from "../engine/optimise";
import type { BillResult } from "../engine/types";
import type { WorkloadLine } from "../workload";
import { query } from "./db";

export const SLUG_PATTERN = /^[A-Za-z0-9_-]{11}$/;

/**
 * Saves a bill and returns its public address. The server works the numbers out again,
 * so nobody can publish a report with savings they typed in.
 */
export async function saveReport(lines: WorkloadLine[]): Promise<{ slug: string; result: BillResult }> {
  const slug = randomBytes(8).toString("base64url");
  const result = optimiseBill(lines);
  await query("INSERT INTO reports (slug, lines, result) VALUES ($1, $2, $3)", [slug, JSON.stringify(lines), JSON.stringify(result)]);
  return { slug, result };
}

/** Reads the public half of a report. Leads live in another table and are never joined here. */
export const getReport = cache(async (slug: string): Promise<BillResult | null> => {
  if (!SLUG_PATTERN.test(slug)) return null;
  const [row] = await query<{ result: BillResult }>("SELECT result FROM reports WHERE slug = $1", [slug]);
  return row?.result ?? null;
});
