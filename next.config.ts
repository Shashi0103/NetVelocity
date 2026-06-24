import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow cross-origin requests to Cloudflare speed test servers
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
        ],
      },
    ];
  },
  // Optimize images from external sources
  images: {
    remotePatterns: [],
  },
  // Compiler options
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
};

export default nextConfig;
