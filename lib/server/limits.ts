import "server-only";
import { createHmac } from "node:crypto";
import { query } from "./db";

export const LIMITS = {
  intake: { max: 10, windowSeconds: 3600 },
  report: { max: 30, windowSeconds: 3600 },
  lead: { max: 5, windowSeconds: 3600 },
} as const;

export type LimitName = keyof typeof LIMITS;

export function clientIp(headers: Headers): string {
  // Netlify sets the first header itself, so a visitor can't fake it. On other hosts take the last forwarded
  // address, which the nearest proxy added. The ones before it can be made up by the visitor.
  return headers.get("x-nf-client-connection-ip") ?? headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "unknown";
}

function hashIp(ip: string): string {
  return createHmac("sha256", process.env.IP_HASH_SALT ?? "redline").update(ip).digest("base64url").slice(0, 22);
}

/** Counts this request and says whether it is still within the limit. One statement, so parallel requests can't slip past. */
export async function allow(name: LimitName, ip: string): Promise<boolean> {
  const { max, windowSeconds } = LIMITS[name];
  const [row] = await query<{ hits: number }>(
    `INSERT INTO rate_limits (key, window_start)
     VALUES ($1, to_timestamp(floor(extract(epoch FROM now()) / $2::int) * $2::int))
     ON CONFLICT (key, window_start) DO UPDATE SET hits = rate_limits.hits + 1
     RETURNING hits`,
    [`${name}:${hashIp(ip)}`, windowSeconds],
  );
  if (row.hits === 1) await query("DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'");
  return row.hits <= max;
}
