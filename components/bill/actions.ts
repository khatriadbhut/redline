"use client";

import type { LeadInput } from "@/lib/lead";
import type { WorkloadLine } from "@/lib/workload";

interface Failure {
  ok: false;
  message: string;
  fields?: Record<string, string>;
}

async function post<T>(url: string, body: unknown): Promise<({ ok: true } & T) | Failure> {
  try {
    const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    return (await response.json()) as ({ ok: true } & T) | Failure;
  } catch {
    return { ok: false, message: "We couldn't reach the server. Check your connection and try again." };
  }
}

const saved = new Map<string, string>();

/** Saves the bill once. Asking again with the same lines returns the same address. */
export async function publishBill(lines: WorkloadLine[]): Promise<{ ok: true; slug: string } | Failure> {
  const key = JSON.stringify(lines);
  const known = saved.get(key);
  if (known) return { ok: true, slug: known };
  const reply = await post<{ slug: string }>("/api/reports", { lines });
  if (reply.ok) saved.set(key, reply.slug);
  return reply;
}

export const sendLead = (lead: LeadInput) => post<{ email: "sent" | "failed" | "off" }>("/api/leads", lead);
