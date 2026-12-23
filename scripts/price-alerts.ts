/**
 * Run after changing prices in lib/pricing/models.ts.
 *   npm run alerts             lists who would hear about it
 *   npm run alerts -- --send   sends the emails
 */
import { newlyWorthTelling } from "../lib/alerts";
import { query } from "../lib/server/db";
import { sendPriceChange } from "../lib/server/email";
import { siteUrl } from "../lib/server/http";
import type { WorkloadLine } from "../lib/workload";

const send = process.argv.includes("--send");

async function main() {
  const rows = await query<{ id: string; email: string; slug: string; lines: WorkloadLine[]; last: string }>(
    `SELECT l.id, l.email, r.slug, r.lines, COALESCE(l.last_savings, (r.result->>'monthlySavings')::numeric) AS last
     FROM leads l JOIN reports r ON r.slug = l.report_slug
     WHERE l.kind = 'price_alert'
     ORDER BY l.id`,
  );
  let due = 0;
  for (const row of rows) {
    const result = newlyWorthTelling(row.lines, Number(row.last));
    if (!result) continue;
    due++;
    if (!send) continue;
    const status = await sendPriceChange(row.email, result, `${siteUrl()}/r/${row.slug}`);
    if (status === "sent") await query("UPDATE leads SET last_savings = $2 WHERE id = $1", [row.id, result.monthlySavings]);
    else console.error(`lead ${row.id}: email ${status}`);
  }
  console.log(`${rows.length} people signed up, ${due} due an email${send ? "" : " (nothing sent, add --send)"}`);
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  },
);
