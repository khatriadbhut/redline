import "server-only";
import { query } from "./db";

/** The brief's ceiling. The environment can lower the cap but never raise it past this. */
const HARD_CEILING_USD = 5;
const DEFAULT_CAP_USD = 2;

const micros = (usd: number) => Math.ceil(usd * 1_000_000);

export function dailyCapUsd(): number {
  const setting = process.env.LLM_DAILY_CAP_USD?.trim();
  const configured = setting ? Number(setting) : DEFAULT_CAP_USD;
  return Number.isFinite(configured) && configured >= 0 ? Math.min(configured, HARD_CEILING_USD) : DEFAULT_CAP_USD;
}

export interface Reservation {
  day: string;
  usd: number;
}

/**
 * Sets aside the most a call could cost, before making it. Returns null when that would pass today's cap.
 * The check and the addition are one UPDATE, so calls arriving together can't overspend.
 */
export async function reserveSpend(usd: number): Promise<Reservation | null> {
  const day = new Date().toISOString().slice(0, 10);
  await query("INSERT INTO llm_spend (day) VALUES ($1) ON CONFLICT (day) DO NOTHING", [day]);
  const rows = await query(
    "UPDATE llm_spend SET micros = micros + $2 WHERE day = $1 AND micros + $2 <= $3 RETURNING micros",
    [day, micros(usd), micros(dailyCapUsd())],
  );
  return rows.length ? { day, usd } : null;
}

/** Replaces a reservation with what the call really cost. */
export async function settleSpend(reservation: Reservation, actualUsd: number): Promise<void> {
  const unused = micros(reservation.usd) - micros(Math.min(actualUsd, reservation.usd));
  await query("UPDATE llm_spend SET micros = GREATEST(0, micros - $2) WHERE day = $1", [reservation.day, unused]);
}
