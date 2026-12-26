import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

const site = process.env.SITE_URL ?? "https://veradent.hu";

export default defineConfig({
  site,
  trailingSlash: "never",
  // Component styles weigh nothing extra, so a page can override them.
  scopedStyleStrategy: "where",
  build: { format: "file" },
  devToolbar: { enabled: false },
  integrations: [sitemap({ filter: (page) => !/nyilatkozat|adatvedelem|impresszum|cookie|\/fogak|\/rendelo|\/beszelgetes|\/nyar-utca/.test(page) })],
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  // Names the preview is opened under on the dev machine, comma separated.
  server: { allowedHosts: (process.env.DEV_HOSTS ?? "").split(",").filter(Boolean) },
  vite: { plugins: [tailwindcss()], worker: { format: "es" } },
});
