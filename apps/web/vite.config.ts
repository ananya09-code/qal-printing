import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

// What Telegram, WhatsApp and others show when someone shares a link. Every page
// has the same one. They need the picture's whole address, which Vercel tells us
// when it builds the site.
const sharePicture = (): Plugin => ({
  name: "share-picture",
  transformIndexHtml() {
    const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const tags = {
      "og:type": "website",
      "og:site_name": "Qal",
      "og:title": "Qal Custom Printing",
      "og:description":
        "Oversized shirts with our prints or your own picture, made in Addis Ababa.",
      ...(host && {
        "og:image": `https://${host}/share.jpg`,
        "og:image:width": "1200",
        "og:image:height": "630",
      }),
    };
    return [
      ...Object.entries(tags).map(([property, content]) => ({
        tag: "meta",
        attrs: { property, content },
      })),
      {
        tag: "meta",
        attrs: { name: "twitter:card", content: "summary_large_image" },
      },
    ];
  },
});

export default defineConfig({
  plugins: [
    // Must come before react()
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    sharePicture(),
  ],
  server: {
    // The browser only talks to Vite, so there is no CORS to set up.
    proxy: { "/api": "http://localhost:3000" },
  },
});
