import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const POSTER_SIZE = { width: 1200, height: 630 };

const INK = "#0f1a20";
const LINE = "#e0201b";
const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

/** The link preview: the same poster as the page, so a shared link looks like the thing it opens. */
export async function poster({ was, now, words }: { was: string; now?: string; words: string }) {
  const [display, text] = await Promise.all([font("SpecialGothicExpandedOne.ttf"), font("SpecialGothic-Medium.ttf")]);
  // Long totals shrink so the old price always fits.
  const size = Math.min(250, Math.floor(1420 / Math.max(was.length, 5)));
  const spacing = -size * 0.055;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#dce8ef", color: INK, fontFamily: "Display" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", padding: "26px 52px 0", fontSize: size, lineHeight: 0.9, letterSpacing: spacing }}>
          <div style={{ display: "flex", position: "relative" }}>
            {was}
            {now && <div style={{ position: "absolute", left: -1200, right: -8, top: size * 0.42, height: size * 0.1, background: LINE }} />}
          </div>
          {now && <div style={{ display: "flex" }}>{now}</div>}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 52px 44px" }}>
          <div style={{ display: "flex", fontFamily: "Text", fontSize: 40 }}>{words}</div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 44, letterSpacing: -2 }}>
            Red
            <div style={{ width: 66, height: 9, marginLeft: 6, marginTop: 6, background: LINE }} />
          </div>
        </div>
      </div>
    ),
    { ...POSTER_SIZE, fonts: [{ name: "Display", data: display }, { name: "Text", data: text }] },
  );
}
