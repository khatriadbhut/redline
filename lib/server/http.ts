import "server-only";
import type { z } from "zod";
import { allow, clientIp, type LimitName } from "./limits";

const MAX_BODY_BYTES = 20_000;

export const problem = (status: number, message: string, fields?: Record<string, string>) =>
  Response.json({ ok: false, message, ...(fields ? { fields } : {}) }, { status });

export const TOO_LARGE = Symbol("body too large");

/** The parsed body, undefined when it isn't JSON, or TOO_LARGE. */
export async function readJson(request: Request): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return TOO_LARGE;
  const text = await request.text();
  if (Buffer.byteLength(text) > MAX_BODY_BYTES) return TOO_LARGE;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** First message for each field, keyed by its path ("lines.0.inputTokens"). */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[issue.path.join(".")] ??= issue.message;
  return fields;
}

export const withinLimit = (name: LimitName, request: Request) => allow(name, clientIp(request.headers));

/** The address people reach this site at, for links in emails. */
export function siteUrl(): string {
  return (process.env.SITE_URL ?? process.env.URL ?? "http://localhost:3000").replace(/\/$/, "");
}
