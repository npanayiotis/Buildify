import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No remote images: next/image isn't used, and an open pattern would let anyone use our image optimizer.
  images: { unoptimized: true },
  serverExternalPackages: ["@prisma/client", "pg"],
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // The platform may frame its own pages (editor, previews) but no other site may frame it.
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
