import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Sheet } from "@/components/Chrome";
import { archivo, azeret } from "./fonts";
import "./globals.css";

const description = "Describe the LLM APIs you pay for. Redline crosses out what you're overpaying, writes in the cheaper price and shows the sums. Free, no login.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? process.env.URL ?? "http://localhost:3000"),
  title: { default: "Redline: your LLM bill, marked up in red", template: "%s | Redline" },
  description,
  openGraph: { type: "website", siteName: "Redline", title: "Your LLM bill, marked up in red", description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#fbfdfa" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${archivo.variable} ${azeret.variable}`}>
      <body>
        <Sheet>{children}</Sheet>
      </body>
    </html>
  );
}
