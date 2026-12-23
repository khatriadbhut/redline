import { Archivo, Azeret_Mono } from "next/font/google";

// Archivo's width axis gives condensed headings and normal text from one file.
// Azeret Mono descends from OCR and early operating-system type, which suits a computer bill.
export const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
export const azeret = Azeret_Mono({ subsets: ["latin"], variable: "--font-azeret", display: "swap" });
