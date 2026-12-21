import { ImageResponse } from "next/og";

export const alt = "Monderna: websites for Cypriot businesses";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share image for the platform (Facebook, LinkedIn, WhatsApp, X). */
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
          padding: 80,
          color: "white",
          background: "linear-gradient(135deg, #0f172a 0%, #3b0764 55%, #0f172a 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="88" height="88" viewBox="0 0 64 64">
            <path d="M32 10a22 22 0 1 1-22 22" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
            <path d="M32 44a12 12 0 1 1 12-12" fill="none" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" />
            <circle cx="32" cy="32" r="4.5" fill="#a78bfa" />
          </svg>
          <div style={{ fontSize: 64, fontWeight: 800, letterSpacing: -2, color: "#c4b5fd" }}>Monderna</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>Your business website, bookings and shop. Ready today.</div>
          <div style={{ fontSize: 32, color: "rgba(255,255,255,0.75)" }}>18 templates for restaurants, shops, offices, salons, hotels and more.</div>
        </div>
        <div style={{ display: "flex", height: 8, width: 360, borderRadius: 8, background: "linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899)" }} />
      </div>
    ),
    size,
  );
}
