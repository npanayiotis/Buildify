import { ImageResponse } from "next/og";

export const alt = "Syrvane: websites for Cypriot businesses";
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
          background: "radial-gradient(70% 60% at 50% 0%, rgba(124,58,237,0.45), transparent 70%), linear-gradient(180deg, #0f0b22 0%, #1a0b3a 50%, #0f172a 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="88" height="88" viewBox="0 0 64 64">
            <defs>
              <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#2563eb" />
                <stop offset=".5" stopColor="#7c3aed" />
                <stop offset="1" stopColor="#db2777" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="18" fill="url(#g)" />
            <path d="M44.5 20.5C42 17.2 37.6 15.5 32.6 15.5C25.4 15.5 20.5 19.2 20.5 24.6C20.5 36.6 44.5 31.6 44.5 41.8C44.5 47.2 39.4 50.5 32.2 50.5C26.6 50.5 21.9 48.4 19.5 44.8" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: -3, color: "#ffffff" }}>syrvane</div>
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
