import { ImageResponse } from "next/og";

export const runtime = "edge";
export const dynamic = "force-static";
export const contentType = "image/png";
export const size = { width: 1200, height: 630 };

/** Generic brand Open Graph image for marketing pages. Never includes private gift content. */
export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(145deg, #fffcf7 0%, #f8e9e6 48%, #f3d6cf 100%)",
          color: "#391832",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, fontWeight: 700, letterSpacing: 1 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: "#391832",
              color: "#fffcf7",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
            }}
          >
            W
          </div>
          wishora
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 900 }}>
          <div style={{ fontSize: 64, lineHeight: 1.05, fontWeight: 600 }}>Make Every Feeling a Celebration.</div>
          <div style={{ fontSize: 28, color: "#6b4a5c", lineHeight: 1.35 }}>
            Personalised digital surprises for birthdays, anniversaries and every feeling in between.
          </div>
        </div>
        <div style={{ fontSize: 22, color: "#a14d4a" }}>wishora.in · From ₹49 · Private link · No app needed</div>
      </div>
    ),
    { ...size },
  );
}
