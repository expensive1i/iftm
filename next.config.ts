import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Discover was folded into Campaigns; old links land there.
  async redirects() {
    return [
      { source: "/discover", destination: "/campaigns", permanent: true },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    // Pin the root to this project so a stray lockfile in a parent folder isn't picked up.
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
