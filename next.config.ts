import type { NextConfig } from "next";
import createMDX from "@next/mdx";

/* ── Security headers ──
   Everything loads from this site; the only outside content is the two
   players that essays and the homepage embed. Inline scripts are allowed
   because pages are prerendered and Next puts their data inline: a nonce
   would force every page to render per request. The site takes no input,
   has no accounts and sets no cookies, so there is nothing for one to
   inject or steal. Guide: node_modules/next/dist/docs/app/guides/
   content-security-policy.md. */
const dev = process.env.NODE_ENV === "development";
const policy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "frame-src https://open.spotify.com https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: policy },
  // One year of HTTPS only. Subdomains are left out on purpose, so a future
  // one without a certificate still works.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" }, // for browsers without frame-ancestors
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/(.*)", headers: securityHeaders }],
  // md/mdx must be registered here even though no route is written in MDX:
  // Next only applies its server-component React aliases to page extensions,
  // and without them an imported .mdx file binds to the wrong React copy
  // ("Cannot read properties of undefined (reading 'recentlyCreatedOwnerStacks')").
  // Essays live in content/essays/, outside app/, so this creates no routes.
  pageExtensions: ["ts", "tsx", "js", "jsx", "md", "mdx"],
  images: {
    qualities: [72, 75, 90],
  },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
