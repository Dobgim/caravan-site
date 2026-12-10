import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Link previews (WhatsApp, Facebook...) need full https:// addresses.
 * On Vercel the live domain is provided automatically at build time
 * (VERCEL_PROJECT_PRODUCTION_URL = your custom domain once connected).
 * Set SITE_URL in Vercel to force a specific address.
 */
function siteUrl(): Plugin {
  const raw = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || "";
  const url = raw ? (raw.startsWith("http") ? raw : `https://${raw}`).replace(/\/$/, "") : "";
  return {
    name: "site-url",
    transformIndexHtml: (html) => html.split("__SITE_URL__").join(url),
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), siteUrl()],
  server: { port: 5380 },
});
