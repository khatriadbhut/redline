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
