import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { dollars, yearlySaving } from "@/lib/format";
import { getModel } from "@/lib/pricing/models";
import { getReport } from "@/lib/server/reports";

export const alt = "An LLM bill with the old total crossed out in red and the new one beside it";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#15271d";
const SOFT = "#46594d";
const PEN = "#c1121f";
const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const [report, sans, mono] = await Promise.all([
    getReport((await params).slug),
    font("Archivo-Condensed-ExtraBold.ttf"),
    font("AzeretMono-Medium.ttf"),
  ]);

  const cuts = report && report.verdict !== "efficient" ? report : null;
  const was = report ? dollars(report.currentMonthly) : "";
  const now = cuts ? dollars(cuts.optimisedMonthly) : "";
  // Long totals shrink so both always fit on one row.
  const figure = Math.min(230, Math.floor(2050 / Math.max(8, was.length + now.length)));
  const rows = report?.lines.slice(0, 3) ?? [];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#fbfdfa", color: INK, fontFamily: "Archivo" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 92, padding: "0 56px", fontSize: 44 }}>
          <div style={{ display: "flex", position: "relative" }}>
            Redline
            <div style={{ position: "absolute", left: -6, right: -6, top: 31, height: 5, background: PEN }} />
          </div>
          <div style={{ display: "flex", fontFamily: "Azeret", fontSize: 24, letterSpacing: -1, color: SOFT }}>Your LLM bill, marked up. Free, no login.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, padding: "0 56px", background: "#e3f0e3" }}>
          {cuts ? (
            <div style={{ display: "flex", alignItems: "center", fontSize: figure, lineHeight: 1, letterSpacing: -figure / 30 }}>
              <div style={{ display: "flex", position: "relative", marginRight: 44 }}>
                {was}
                <div style={{ position: "absolute", left: -12, right: -12, top: figure * 0.5, height: figure * 0.07, background: PEN, transform: "rotate(-1.5deg)" }} />
              </div>
              <div style={{ display: "flex", color: PEN }}>{now}</div>
            </div>
          ) : (
            <div style={{ display: "flex", fontSize: 104, lineHeight: 1 }}>{report ? "Already in good shape" : "Your LLM bill, marked up in red"}</div>
          )}
          <div style={{ display: "flex", marginTop: 18, fontSize: 46 }}>
            {cuts ? `a month. ${yearlySaving(cuts)} less over a year.` : report ? `${was} a month, and nothing worth cutting.` : ""}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontFamily: "Azeret", fontSize: 25, letterSpacing: -1 }}>
          {rows.map((r, i) => (
            <div key={r.line.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 54, padding: "0 56px", background: i % 2 ? "#e3f0e3" : "#fbfdfa" }}>
              <div style={{ display: "flex" }}>{r.line.label.length > 26 ? `${r.line.label.slice(0, 25)}…` : r.line.label}</div>
              <div style={{ display: "flex" }}>
                {getModel(r.line.modelId).name}
                {r.recommendedModelId !== r.line.modelId && <span style={{ color: PEN, marginLeft: 16 }}>{`to ${getModel(r.recommendedModelId).name}`}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: sans, weight: 800 }, { name: "Azeret", data: mono, weight: 500 }] },
  );
}
