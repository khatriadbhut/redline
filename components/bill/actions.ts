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

type Published = { ok: true; slug: string } | Failure;

const published = new Map<string, Promise<Published>>();

/** Saves the bill once. Asking again with the same lines, even at the same moment, gives the same address. */
export function publishBill(lines: WorkloadLine[]): Promise<Published> {
  const key = JSON.stringify(lines);
  const known = published.get(key);
  if (known) return known;
  const reply = post<{ slug: string }>("/api/reports", { lines });
  published.set(key, reply);
  void reply.then((r) => {
    if (!r.ok) published.delete(key);
  });
  return reply;
}

export const sendLead = (lead: LeadInput) => post<{ email: "sent" | "failed" | "off" }>("/api/leads", lead);
