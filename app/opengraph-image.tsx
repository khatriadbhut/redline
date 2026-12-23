import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { optimiseBill } from "@/lib/engine/optimise";
import { dollars } from "@/lib/format";
import { SAMPLE_LINES } from "@/lib/sample";

export const alt = "Redline: your LLM bill, marked up in red";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const sample = optimiseBill(SAMPLE_LINES);
  const sans = await readFile(join(process.cwd(), "assets/fonts/Archivo-Condensed-ExtraBold.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#fbfdfa", color: "#15271d", fontFamily: "Archivo" }}>
        <div style={{ display: "flex", flex: 1, alignItems: "center", padding: "0 64px", fontSize: 150, lineHeight: 0.92, letterSpacing: -4 }}>Your LLM bill, marked up in red</div>
        <div style={{ display: "flex", alignItems: "center", height: 210, padding: "0 64px", background: "#e3f0e3", fontSize: 130, letterSpacing: -4 }}>
          <div style={{ display: "flex", position: "relative", marginRight: 44 }}>
            {dollars(sample.currentMonthly)}
            <div style={{ position: "absolute", left: -10, right: -10, top: 72, height: 10, background: "#c1121f", transform: "rotate(-1.5deg)" }} />
          </div>
          <div style={{ display: "flex", color: "#c1121f" }}>{dollars(sample.optimisedMonthly)}</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: sans, weight: 800 }] },
  );
}
