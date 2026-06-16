import type { NextConfig } from "next";

const config: NextConfig = {
  experimental: {
    typedRoutes: false,
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "logo.clearbit.com" }],
  },
};

export default config;
