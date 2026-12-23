import { Special_Gothic, Special_Gothic_Expanded_One } from "next/font/google";

// One family in two widths. The expanded cut is for prices and headlines only; its figures are the brand.
export const text = Special_Gothic({ subsets: ["latin"], variable: "--font-text", display: "swap" });
export const display = Special_Gothic_Expanded_One({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });
