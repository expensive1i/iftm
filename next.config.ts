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
  // While developing, the API answers on this app's own address, so the
  // browser keeps its sign-in cookie on localhost. The live site calls the
  // API directly (see src/lib/api).
  async rewrites() {
    if (process.env.NODE_ENV !== "development") return [];
    const api =
      process.env.NEXT_PUBLIC_API_URL ?? "https://apiv1.ifollowthemoney.org";
    return [{ source: "/api/v1/:path*", destination: `${api}/api/v1/:path*` }];
  },
  partialPrefetching: true,
  // Campaign photos. The same list is in src/lib/campaigns/live.ts.
  images: {
    remotePatterns: [new URL("https://apiv1.ifollowthemoney.org/uploads/**")],
  },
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
