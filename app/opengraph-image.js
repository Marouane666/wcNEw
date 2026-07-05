import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Bracketeer — Predict every knockout. Crown your champion.";

/* Social share card from the brand sheet (2c): Bracket Blue field,
   red corner brackets, mark + wordmark + gold tagline. */
export default function OGImage() {
  return new ImageResponse(
    (
      <div style={{
        width: "100%", height: "100%", background: "#1638c2", position: "relative",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28,
      }}>
        <div style={{ position: "absolute", left: -28, top: 72, width: 120, height: 180, borderTop: "14px solid #e8402a", borderBottom: "14px solid #e8402a", borderLeft: "14px solid #e8402a", display: "flex" }} />
        <div style={{ position: "absolute", right: -28, bottom: 72, width: 120, height: 180, borderTop: "14px solid #e8402a", borderBottom: "14px solid #e8402a", borderRight: "14px solid #e8402a", display: "flex" }} />
        <svg width="184" height="184" viewBox="0 0 64 64" fill="none">
          <rect x="17" y="8" width="30" height="5" rx="2.5" fill="#ffd23e" />
          <path d="M21 15 H43 V25 A11 11 0 0 1 21 25 Z" fill="#ffd23e" />
          <rect x="29.5" y="35" width="5" height="10" fill="#ffd23e" />
          <rect x="22" y="46" width="20" height="5" rx="2" fill="#ffd23e" />
          <path d="M16 17 H9 V28 H14" stroke="#e8402a" strokeWidth="4" fill="none" />
          <path d="M48 17 H55 V28 H50" stroke="#e8402a" strokeWidth="4" fill="none" />
        </svg>
        <div style={{ fontSize: 88, fontWeight: 900, color: "#ffffff", letterSpacing: 2, display: "flex" }}>BRACKETEER</div>
        <div style={{ fontSize: 32, fontWeight: 700, color: "#ffd23e", display: "flex" }}>Predict every knockout. Crown your champion.</div>
        <div style={{ fontSize: 20, letterSpacing: 4, color: "rgba(255,255,255,.55)", textTransform: "uppercase", display: "flex" }}>World Cup 2026 · Free · No sign-up</div>
      </div>
    ),
    size
  );
}
