import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHosts = supabaseUrl ? [supabaseUrl, supabaseUrl.replace(/^http/, "ws")] : [];

// Next.js injects inline scripts for hydration and the theme bootstrap in layout.tsx is
// inline too, so script-src needs 'unsafe-inline' (a nonce would force every page dynamic).
// The rest is locked down: no framing, no plugins, no foreign form targets, and network
// access only to ourselves, Supabase and Cloudflare Turnstile.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval' " : ""}https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${supabaseHosts.join(" ")}`.trim(),
  "frame-src https://challenges.cloudflare.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    // The old dashboard is kept as a legacy platform: still reachable by direct link for
    // existing accounts, but no longer linked from the site and kept out of search results.
    // The lab now uses admin.auselia.com (github.com/auselia/irrigation).
    const legacy = ["/dashboard/:path*", "/demo", "/login", "/signup", "/forgot-password/:path*", "/reset-password", "/accept-invite"];
    return [
      { source: "/:path*", headers: securityHeaders },
      ...legacy.map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] })),
    ];
  },
};

export default nextConfig;
