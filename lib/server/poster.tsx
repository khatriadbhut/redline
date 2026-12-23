import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const POSTER_SIZE = { width: 1200, height: 630 };

const INK = "#111111";
const ORANGE = "#ff4d12";
const [CX, CY, R, BAND] = [600, 566, 470, 104];

const at = (radius: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return `${(CX - radius * Math.cos(a)).toFixed(1)} ${(CY - radius * Math.sin(a)).toFixed(1)}`;
};
const arc = (to: number) => `M${at(R - BAND / 2, 0)}A${R - BAND / 2} ${R - BAND / 2} 0 0 1 ${at(R - BAND / 2, to)}`;

/** The link preview: the same dial as the page, so a shared link looks like the thing it opens. */
export async function poster({ share, big, words }: { share: number; big: string; words: string }) {
  const font = await readFile(join(process.cwd(), "assets/fonts/HostGrotesk-SemiBold.ttf"));
  const logo = await readFile(join(process.cwd(), "docs/brand/logo-orange-needle-on-light.svg"), "base64");
  const degrees = Math.min(180, Math.max(1, share * 180));
  // Long totals shrink so they always fit inside the dial.
  const size = Math.min(190, Math.floor(860 / Math.max(big.length, 4)));

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#ffffff", color: INK, fontFamily: "Host" }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={arc(180)} fill="none" stroke={ORANGE} strokeWidth={BAND} />
          <path d={arc(degrees)} fill="none" stroke={INK} strokeWidth={BAND} />
          {Array.from({ length: 29 }, (_, i) => i + 1).map((day) => (
            <path key={day} d={`M${at(R + 1, day * 6)}L${at(R - BAND * (day % 5 ? 0.13 : 0.28), day * 6)}`} stroke="#ffffff" strokeWidth={2.5} />
          ))}
          <path d={`M${at(R - BAND - 9, degrees)}L${at(R - BAND - 72, degrees - 1.8)}L${at(R - BAND - 88, degrees)}L${at(R - BAND - 72, degrees + 1.8)}Z`} fill={INK} />
        </svg>
        <div style={{ position: "absolute", left: 48, top: 36, display: "flex", fontSize: 46, letterSpacing: -2 }}>Overkill</div>
        <div style={{ position: "absolute", right: 48, top: 40, display: "flex", alignItems: "flex-end", fontSize: 26, color: "#66666a" }}>
          by
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={`data:image/svg+xml;base64,${logo}`} height={38} style={{ marginLeft: 10 }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: size, lineHeight: 1, letterSpacing: -size * 0.055 }}>{big}</div>
          <div style={{ display: "flex", fontSize: 34, color: "#55555a", letterSpacing: -0.6, marginTop: 6 }}>{words}</div>
        </div>
      </div>
    ),
    { ...POSTER_SIZE, fonts: [{ name: "Host", data: font, weight: 600 }] },
  );
}
