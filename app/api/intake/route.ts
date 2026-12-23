import { FAILURE_MESSAGES, type IntakeFailure } from "@/lib/intake/messages";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/intake/limits";
import { runIntake } from "@/lib/intake/service";
import { readJson, TOO_LARGE, withinLimit } from "@/lib/server/http";

const STATUS: Record<IntakeFailure, number> = {
  off: 503, budget: 503, "rate-limited": 429, timeout: 504, failed: 502, invalid: 502, "no-workload": 422, "too-long": 413, empty: 400,
};

const fail = (reason: IntakeFailure) =>
  Response.json({ ok: false, reason, message: FAILURE_MESSAGES[reason] }, { status: STATUS[reason] });

export async function POST(request: Request) {
  const body = await readJson(request);
  if (body === TOO_LARGE) return fail("too-long");
  const text = typeof body === "object" && body !== null && "description" in body ? body.description : undefined;
  if (typeof text !== "string" || !text.trim()) return fail("empty");
  if (text.length > MAX_DESCRIPTION_LENGTH) return fail("too-long");

  try {
    if (!(await withinLimit("intake", request))) return fail("rate-limited");
  } catch (error) {
    // Without the database there is no rate limit and no budget, so there is no call either.
    console.error("intake limit check failed", error instanceof Error ? error.message : error);
    return fail("failed");
  }
  const outcome = await runIntake(text);
  return outcome.ok ? Response.json(outcome) : fail(outcome.reason);
}
