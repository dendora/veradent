import type { APIRoute } from "astro";
/** Previews stay out of search engines, the real domain is open. */
export const GET: APIRoute = ({ site }) =>
  new Response(site?.hostname === "veradent.hu" ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap-index.xml", site).href}\n` : "User-agent: *\nDisallow: /\n");
