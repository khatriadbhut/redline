import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { display, text } from "./fonts";
import "./globals.css";

const title = "See what your LLM bill should be";
const description = "Tell us which AI models you run. Redline finds the cheaper setup that still does the job, and shows the sums. Free, no login.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? process.env.URL ?? "http://localhost:3000"),
  title: { default: `Redline: ${title.toLowerCase()}`, template: "%s | Redline" },
  description,
  openGraph: { type: "website", siteName: "Redline", title, description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#dce8ef" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${text.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
