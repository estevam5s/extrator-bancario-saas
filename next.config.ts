import type { NextConfig } from "next";

// Cabeçalhos de segurança (defesa em profundidade). CSP permissiva p/ Next + Supabase + Stripe.
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' https://sistemas.estevamsouza.com.br 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://challenges.cloudflare.com",
  "connect-src 'self' https://sistemas.estevamsouza.com.br https://*.supabase.co wss://*.supabase.co https://api.stripe.com https://challenges.cloudflare.com https://dois-fatores.77-216-203-35.sslip.io",
  "frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://challenges.cloudflare.com",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // pacotes usados só no server (rotas de API): WASM/pesados ficam externos ao bundle
  serverExternalPackages: ["mupdf", "unpdf", "pdfjs-dist"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
