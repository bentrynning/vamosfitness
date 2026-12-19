import type { NextConfig } from "next";
import { localeCookie } from "./lib/i18n";

const nextConfig: NextConfig = {
  headers() {
    return ["/", "/instagram"].flatMap(source => [
      {
        source,
        headers: [{ key: "Netlify-Vary", value: `cookie=${localeCookie}` }],
      },
      {
        source,
        missing: [
          { type: "header" as const, key: "rsc" },
          { type: "header" as const, key: "next-action" },
        ],
        headers: [
          { key: "Netlify-CDN-Cache-Control", value: "public, s-maxage=60, stale-while-revalidate=300, durable" },
        ],
      },
    ]);
  },
};

export default nextConfig;
