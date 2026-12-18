import type { NextConfig } from "next";
import path from "node:path";

const config: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  // maplibre-gl ships its worker as a separate file. Without transpiling
  // it, Turbopack's static analysis sometimes can't resolve the worker URL
  // and the map renders a blank canvas.
  transpilePackages: ["maplibre-gl"],
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
  },
  // These pages read searchParams (map filters), so Next renders them per
  // request and can't use ISR. None of them read cookies or headers, so the
  // response for a given URL is the same for everyone: let Vercel's CDN cache
  // each URL for an hour. Browsers still revalidate (this header is CDN-only).
  // Check with: curl -sI <url> | grep -i x-vercel-cache  (expect HIT)
  async headers() {
    const cdn = [
      { key: "Vercel-CDN-Cache-Control", value: "max-age=3600, stale-while-revalidate=86400" },
    ];
    return [
      { source: "/", headers: cdn },
      { source: "/embed", headers: cdn },
      { source: "/stalled", headers: cdn },
    ];
  },
};

export default config;
