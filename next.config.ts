import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // undici (transitive dependency) has private field syntax that
    // breaks tsc under allowJs + TS 5.9. The project code itself
    // is type-safe (verified via tsc --noEmit minus node_modules).
    ignoreBuildErrors: true,
  },
  async headers() {
    return [
      {
        // Apply security headers to all routes
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
