import { defineConfig } from "vite";

// SITE_URL (for example https://example.org, no trailing slash) makes the link preview image absolute: WhatsApp and
// most chat apps ignore a relative og:image. Without it the image path stays relative.
const siteUrl = (process.env.SITE_URL ?? "").replace(/\/$/, "");

export default defineConfig({
  plugins: [
    {
      name: "site-url",
      transformIndexHtml: (html) => html.replaceAll("__SITE_URL__", siteUrl),
    },
  ],
  build: {
    target: "es2022",
    sourcemap: process.env.SOURCEMAP === "1",
    assetsInlineLimit: 0,
  },
});
