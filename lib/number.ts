/** Reads 40000, 40,000, 1,00,000, 40k or 1.2m. Null when it isn't a number. */
export function readNumber(text: string): number | null {
  const match = /^(\d+\.?\d*|\.\d+)([km])?$/i.exec(text.replace(/[,\s%]/g, ""));
  if (!match) return null;
  const scale = { k: 1_000, m: 1_000_000 }[match[2]?.toLowerCase() ?? ""] ?? 1;
  return Math.round(Number(match[1]) * scale);
}
