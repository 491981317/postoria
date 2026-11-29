import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Wallet pass images are read from disk at runtime; include them in serverless bundles.
  outputFileTracingIncludes: {
    "/c/[id]/pass": ["./lib/pass-assets/**/*"],
  },
  // Supabase Storage images (card photos/logos).
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  async rewrites() {
    return [
      { source: "/.well-known/apple-app-site-association", destination: "/api/aasa" },
      { source: "/apple-app-site-association", destination: "/api/aasa" },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;
