import { ImageResponse } from "next/og";

export const alt = "Syrvane: the platform for your business";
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
          color: "#0f1730",
          background: "#f5f3fc",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="88" height="88" viewBox="0 0 64 64">
            <defs>
              <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#2563eb" /><stop offset=".5" stopColor="#7c3aed" />
                <stop offset="1" stopColor="#db2777" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="18" fill="url(#g)" />
            <path d="M44.5 20.5C42 17.2 37.6 15.5 32.6 15.5C25.4 15.5 20.5 19.2 20.5 24.6C20.5 36.6 44.5 31.6 44.5 41.8C44.5 47.2 39.4 50.5 32.2 50.5C26.6 50.5 21.9 48.4 19.5 44.8" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: -3, color: "#0f1730" }}>syrvane</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>Your whole business, on one platform.</div>
          <div style={{ fontSize: 34, color: "#566079" }}>Website, bookings, shop and customers in one place.</div>
        </div>
        <div style={{ display: "flex", height: 8, width: 160, borderRadius: 8, background: "linear-gradient(90deg, #2563eb, #7c3aed, #db2777)" }} />
      </div>
    ),
    size,
  );
}
