import { leadSchema } from "@/lib/lead";
import { sendLeadEmail } from "@/lib/server/email";
import { fieldErrors, problem, readJson, siteUrl, withinLimit } from "@/lib/server/http";
import { claimEmail, saveLead, setEmailStatus } from "@/lib/server/leads";
import { getReport } from "@/lib/server/reports";

export async function POST(request: Request) {
  const parsed = leadSchema.safeParse(await readJson(request));
  if (!parsed.success) return problem(400, "Check the highlighted fields.", fieldErrors(parsed.error));
  const lead = parsed.data;

  // Tell bots it worked, so they don't try something smarter.
  if (lead.website) return Response.json({ ok: true, email: "sent" }, { status: 201 });

  try {
    if (!(await withinLimit("lead", request))) return problem(429, "You've used this form 5 times this hour. Try again in an hour.");
    const report = await getReport(lead.slug);
    if (!report) return problem(404, "We can't find that report. Save it again.");

    const id = await saveLead(lead);
    if (!(await claimEmail(id))) return Response.json({ ok: true, email: "sent" });

    const email = await sendLeadEmail(lead, report, `${siteUrl()}/r/${lead.slug}`);
    await setEmailStatus(id, email);
    return Response.json({ ok: true, email }, { status: 201 });
  } catch (error) {
    console.error("saving lead failed", error instanceof Error ? error.message : error);
    return problem(500, "We couldn't save that. Try again in a minute.");
  }
}
