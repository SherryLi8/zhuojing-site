import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 85],
    deviceSizes: [640, 750, 828, 1080, 1200, 1280, 1600, 1920, 2048, 2400, 2880, 3840],
  },
  async headers() {
    return [{
      source: "/portfolio-images/:file*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    }];
  },
};

export default nextConfig;
