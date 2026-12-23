import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { text } from "./fonts";
import "./globals.css";

const title = "Your AI bill should stop on the 3rd";
const description = "Say what you use AI for. Overkill shows what it should cost, and which cheaper AI would do the same work. Free, no login.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? process.env.URL ?? "http://localhost:3000"),
  title: { default: "Overkill: is your AI stronger than the job needs?", template: "%s | Overkill" },
  description,
  openGraph: { type: "website", siteName: "Overkill", title, description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={text.variable}>
      <body>{children}</body>
    </html>
  );
}
