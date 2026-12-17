import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

/**
 * Tout vient du serveur lui-meme. 'unsafe-inline' reste pour les scripts que Next met dans la page
 * (une page statique n'a pas de nonce) et pour les styles en ligne de React Flow ; blob: sert aux
 * images des documents. Pas d'upgrade-insecure-requests : en local, sans https, tout casserait.
 */
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const config: NextConfig = {
  // Un dossier autonome pour l'image Docker : server.js et ce dont il a besoin, rien d'autre.
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: CSP },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default config;
