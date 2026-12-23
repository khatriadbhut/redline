import { fieldErrors, problem, readJson, withinLimit } from "@/lib/server/http";
import { saveReport } from "@/lib/server/reports";
import { workloadSchema } from "@/lib/workload";

export async function POST(request: Request) {
  const body = await readJson(request);
  const lines = typeof body === "object" && body !== null && "lines" in body ? body.lines : undefined;
  const parsed = workloadSchema.safeParse(lines);
  if (!parsed.success) return problem(400, "Some lines need fixing before this can be saved.", fieldErrors(parsed.error));

  try {
    if (!(await withinLimit("report", request))) return problem(429, "You've saved 30 reports this hour. Try again in an hour.");
    const { slug } = await saveReport(parsed.data);
    return Response.json({ ok: true, slug }, { status: 201 });
  } catch (error) {
    console.error("saving report failed", error instanceof Error ? error.message : error);
    return problem(500, "We couldn't save the report. Your numbers are still on this page, so try again in a minute.");
  }
}
