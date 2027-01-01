import path from "node:path";
import type { NextConfig } from "next";

// The backend's address, a private setting (see .env.example). Never put it
// in the code or in a NEXT_PUBLIC_ setting: those end up in the browser.
const API = process.env.API_URL?.trim().replace(/\/+$/, "");
if (!API)
  throw new Error(
    "API_URL is not set. Add the backend's address to .env.local (copy " +
      ".env.example), or to the site's environment variables, then build again.",
  );

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Discover was folded into Campaigns; old links land there.
  async redirects() {
    return [
      { source: "/discover", destination: "/campaigns", permanent: true },
    ];
  },
  // The browser only ever talks to this site. API calls and the platform's
  // files are passed on to the backend from here, so its address stays on
  // the server and the sign-in cookie belongs to this site.
  async rewrites() {
    return [
      { source: "/api/v1/:path*", destination: `${API}/api/v1/:path*` },
      { source: "/uploads/:path*", destination: `${API}/uploads/:path*` },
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
