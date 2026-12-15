import { ImageResponse } from "next/og";

export const dynamic = "force-static";

/** The one, generic social preview used for every gift link. Contains no gift data. */
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(160deg, #fff8ef 0%, #fde6e4 55%, #f6d7e4 100%)",
          color: "#391832",
          fontFamily: "serif",
        }}
      >
        <svg width="220" height="220" viewBox="0 0 240 240">
          <rect x="44" y="106" width="152" height="104" rx="10" fill="#c2456b" />
          <rect x="106" y="106" width="28" height="104" fill="#f4b860" />
          <rect x="34" y="80" width="172" height="34" rx="9" fill="#d75f80" />
          <rect x="104" y="80" width="32" height="34" fill="#f4b860" />
          <path d="M120 82c-9-26-41-35-46-17-4 15 18 23 46 17Z" fill="#f4b860" />
          <path d="M120 82c9-26 41-35 46-17 4 15-18 23-46 17Z" fill="#f4b860" />
          <rect x="111" y="73" width="18" height="17" rx="6" fill="#e9a347" />
        </svg>
        <div style={{ marginTop: 28, fontSize: 68, fontStyle: "italic", letterSpacing: -1 }}>Someone sent you a surprise</div>
        <div style={{ marginTop: 14, fontSize: 30, color: "#6b5663", fontFamily: "sans-serif" }}>
          Open it to see what&apos;s inside · Wishora
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
