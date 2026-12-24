export function money(amount: number): string {
  const abs = Math.abs(amount);
  const digits = abs > 0 && abs < 100 ? 2 : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
}

/** Dollars and cents, for columns a reader might add up. */
export function exact(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

/** Whole dollars, for headlines. */
export function dollars(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

/** A per-million-token price: $0.10, $0.018, $40. */
export function tokenPrice(amount: number): string {
  if (Number.isInteger(amount)) return `$${amount}`;
  const text = amount < 0.1 ? amount.toFixed(4).replace(/0+$/, "") : amount.toFixed(2);
  return `$${text}`;
}

export function count(n: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
}

export function percent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

/** Twelve times the monthly saving as it is shown, in whole dollars, so a reader who checks the sum gets the same answer. */
export function yearlySaving(bill: { currentMonthly: number; optimisedMonthly: number }): string {
  return dollars(12 * (Math.round(bill.currentMonthly) - Math.round(bill.optimisedMonthly)));
}

/** Two leading digits, for amounts that rest on a guess: $810, $1,200, $6. More digits would claim more than we know. */
export function about(amount: number): string {
  if (Math.abs(amount) < 1) return money(amount);
  return dollars(Number(amount.toPrecision(Math.abs(amount) < 10 ? 1 : 2)));
}

interface Totals {
  currentMonthly: number;
  optimisedMonthly: number;
  range?: { now: [number, number]; enough: [number, number] };
}

/** The headline amounts as they should be said: exact when every size was given, rounded when one was guessed. */
export function headline(bill: Totals): { now: string; enough: string; year: string } {
  if (!bill.range) return { now: dollars(bill.currentMonthly), enough: dollars(bill.optimisedMonthly), year: yearlySaving(bill) };
  return { now: about(bill.currentMonthly), enough: about(bill.optimisedMonthly), year: about(12 * (bill.currentMonthly - bill.optimisedMonthly)) };
}

export const span = ([low, high]: [number, number]) => (about(low) === about(high) ? about(low) : `${about(low)} to ${about(high)}`);
