import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  devIndicators: false,
  allowedDevOrigins: [
    "**.run.app",
    "*.run.app",
    "aistudio.google.com",
    "**.aistudio.google.com",
    "**.googleusercontent.com",
    "127.0.0.1",
  ],
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingIncludes: {
    "/api/download-apk": ["./public/downloads/**/*"],
  },
  outputFileTracingExcludes: {
    "/api/*": [
      "./public/projects/**/*",
      "./public/art/**/*",
      "./public/team/**/*",
      "./scratch/**/*",
    ],
  },
  images: {
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "brinta-deb-portfolio.onrender.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: ".*\\.vercel\\.app",
          },
        ],
        destination: "https://desimuchads.in/:path*",
        permanent: true,
      },
      {
        source: "/pricing",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/services/seo-sem",
        destination: "/services/meta-google-ads",
        permanent: true,
      },
      {
        source: "/services/performance-marketing",
        destination: "/services/meta-google-ads",
        permanent: true,
      },
      {
        source: "/services/lead-generation",
        destination: "/services/meta-google-ads",
        permanent: true,
      },
      {
        source: "/services/unit-economics",
        destination: "/services/ecommerce-services",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: ".*\\.vercel\\.app",
          },
        ],
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          {
            key: "X-Permitted-Cross-Domain-Policies",
            value: "none",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Link",
            value: '<https://desimuchads.in/.well-known/ard.json>; rel="ard"',
          },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
