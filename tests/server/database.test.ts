import { beforeEach, describe, expect, it, vi } from "vitest";
import { workloadSchema } from "@/lib/workload";
import { line } from "../helpers";

// These need a real Postgres, because what they check is that the SQL holds up under parallel requests.
// CI sets TEST_DATABASE_URL. Without it they are skipped.
const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)("with a real database", async () => {
  vi.stubEnv("DATABASE_URL", url ?? "");
  const { query } = await import("@/lib/server/db");
  const { allow, LIMITS } = await import("@/lib/server/limits");
  const { reserveSpend, settleSpend } = await import("@/lib/server/spend");
  const { getReport, saveReport } = await import("@/lib/server/reports");
  const { claimEmail, saveLead } = await import("@/lib/server/leads");

  beforeEach(async () => {
    await query("TRUNCATE leads, reports, rate_limits, llm_spend");
    vi.stubEnv("LLM_DAILY_CAP_USD", "1");
  });

  it("never lets parallel calls set aside more than the daily cap", async () => {
    const results = await Promise.all(Array.from({ length: 30 }, () => reserveSpend(0.1)));
    expect(results.filter(Boolean)).toHaveLength(10);
  });

  it("gives back what a call didn't use", async () => {
    const first = await reserveSpend(1);
    expect(await reserveSpend(0.5)).toBeNull();
    await settleSpend(first!, 0.2);
    expect(await reserveSpend(0.5)).not.toBeNull();
  });

  it("treats any configured cap above $5 as $5", async () => {
    vi.stubEnv("LLM_DAILY_CAP_USD", "500");
    expect(await reserveSpend(5)).not.toBeNull();
    expect(await reserveSpend(0.01)).toBeNull();
  });

  it("treats an empty cap setting as the default, not as zero", async () => {
    vi.stubEnv("LLM_DAILY_CAP_USD", "");
    expect(await reserveSpend(1)).not.toBeNull();
  });

  it("stores a job name that contained a null character", async () => {
    const [clean] = workloadSchema.parse([line({ label: "Bot\u0000 one" })]);
    const { slug } = await saveReport([clean]);
    expect((await getReport(slug))?.lines[0].line.label).toBe("Bot  one");
  });

  it("counts requests per address, and stores no address", async () => {
    const tries = await Promise.all(Array.from({ length: LIMITS.lead.max + 3 }, () => allow("lead", "203.0.113.7")));
    expect(tries.filter(Boolean)).toHaveLength(LIMITS.lead.max);
    expect(await allow("lead", "203.0.113.8")).toBe(true);
    const rows = await query<{ key: string }>("SELECT key FROM rate_limits");
    expect(rows.every((r) => !r.key.includes("203.0.113"))).toBe(true);
  });

  it("keeps email and company out of the public report", async () => {
    const { slug } = await saveReport([line()]);
    const lead = { kind: "report", slug, email: "Asha@Example.com", company: "Secret Co", role: undefined, spendBand: undefined, wantsCall: true } as const;
    const first = await saveLead(lead);
    expect(await saveLead({ ...lead, wantsCall: false })).toBe(first);
    const claims = await Promise.all([claimEmail(first), claimEmail(first), claimEmail(first)]);
    expect(claims.filter(Boolean)).toHaveLength(1);

    const publicReport = JSON.stringify(await getReport(slug));
    expect(publicReport).toContain("gpt-6.3-astra");
    expect(publicReport.toLowerCase()).not.toContain("asha");
    expect(publicReport).not.toContain("Secret Co");
  });
});
