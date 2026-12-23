import "server-only";
import type { Lead } from "../lead";
import { query } from "./db";
import type { EmailStatus } from "./email";

/** Saves a lead, or updates it if the same person saves the same report again. */
export async function saveLead(lead: Lead): Promise<{ id: string; alreadyEmailed: boolean }> {
  const [row] = await query<{ id: string; email_status: string }>(
    `INSERT INTO leads (kind, email, report_slug, company, role, spend_band, wants_call)
     VALUES ($1, lower($2), $3, $4, $5, $6, $7)
     ON CONFLICT (email, kind, report_slug) DO UPDATE SET
       company = COALESCE(EXCLUDED.company, leads.company),
       role = COALESCE(EXCLUDED.role, leads.role),
       spend_band = COALESCE(EXCLUDED.spend_band, leads.spend_band),
       wants_call = leads.wants_call OR EXCLUDED.wants_call
     RETURNING id, email_status`,
    [lead.kind, lead.email, lead.slug, lead.company, lead.role, lead.spendBand, lead.wantsCall],
  );
  return { id: row.id, alreadyEmailed: row.email_status === "sent" };
}

export async function setEmailStatus(id: string, status: EmailStatus): Promise<void> {
  await query("UPDATE leads SET email_status = $2 WHERE id = $1", [id, status]);
}
