import "server-only";
import { reserveSpend, settleSpend } from "../server/spend";
import { readDescription, worstCaseCostUsd } from "./llm";
import type { IntakeFailure } from "./messages";
import { type IntakeLine, parseIntake } from "./schema";

export type IntakeOutcome = { ok: true; lines: IntakeLine[] } | { ok: false; reason: IntakeFailure };

/** Reads a description within today's budget. Every way this can go wrong ends in a reason, never a throw. */
export async function runIntake(description: string): Promise<IntakeOutcome> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || process.env.INTAKE_AI === "off") return { ok: false, reason: "off" };

  try {
    // If the database is down we can't check the budget, so we don't spend.
    const reservation = await reserveSpend(worstCaseCostUsd(description));
    if (!reservation) return { ok: false, reason: "budget" };

    const reply = await readDescription(description, apiKey);
    if (reply.costUsd !== null) await settleSpend(reservation, reply.costUsd);
    if (!reply.ok) return { ok: false, reason: reply.reason };
    return parseIntake(reply.text, description);
  } catch (error) {
    console.error("intake failed", error instanceof Error ? error.message : error);
    return { ok: false, reason: "failed" };
  }
}
