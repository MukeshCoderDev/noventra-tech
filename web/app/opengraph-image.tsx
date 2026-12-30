import { ImageResponse } from "next/og";
import { company } from "@/content/site";
import { mark } from "./og-mark";

/**
 * Social preview card (Open Graph / X / LinkedIn), rendered once at build time.
 * Kept typographic on purpose: the image runtime cannot load the site's woff2 fonts,
 * and a system sans-serif at this size stays crisp and on-brand. The N mark is embedded
 * as a PNG data URI (the runtime renders raster images, not CSS variables).
 */
export const alt = `${company.name} — ${company.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const palette = {
  paper: "#F3F1EC",
  ink: "#16181B",
  muted: "#5F6368",
  accent: "#7A2E2E",
};

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px 64px",
          backgroundColor: palette.paper,
          color: palette.ink,
          fontFamily: "sans-serif",
        }}
      >
        {/* Masthead */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {/* The Noventra N mark (oxblood ribbon, ink shadow face) on paper. */}
            <img src={mark} width={66} height={40} alt="" />
            <div style={{ display: "flex", fontSize: 22, letterSpacing: "0.22em", fontWeight: 600 }}>{company.shortName.toUpperCase()}</div>
          </div>
          <div style={{ display: "flex", fontSize: 20, color: palette.muted, letterSpacing: "0.06em" }}>
            AI Data &amp; Intelligence Operations
          </div>
        </div>

        {/* Statement */}
        <div style={{ display: "flex", flexDirection: "column", marginTop: -8 }}>
          <div style={{ display: "flex", fontSize: 78, fontWeight: 600, lineHeight: 1.08, letterSpacing: "-0.025em" }}>
            Human intelligence
          </div>
          <div style={{ display: "flex", fontSize: 78, fontWeight: 600, lineHeight: 1.08, letterSpacing: "-0.025em" }}>
            powering better AI.
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              width: 160,
              height: 6,
              backgroundColor: palette.accent,
            }}
          />
        </div>

        {/* Footer */}
        <div style={{ display: "flex", fontSize: 22, color: palette.muted, letterSpacing: "0.02em" }}>
          Data · Human expertise · Evaluation · Operations
        </div>
      </div>
    ),
    { ...size }
  );
}
