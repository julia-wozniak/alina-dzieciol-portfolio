import { createFileRoute } from "@tanstack/react-router";
import { getPublicContent } from "@/lib/content.functions";
import { baseUrlFor } from "@/lib/base-url.server";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = baseUrlFor(request);
        const c = await getPublicContent();
        const paths = ["", "/about", "/works", "/awards", "/events", "/contact", ...c.works.map((w) => `/works/${w.slug}`)];
        const urls = paths.map((p) => `<url><loc>${origin}/pl${p}</loc><xhtml:link rel="alternate" hreflang="pl" href="${origin}/pl${p}"/><xhtml:link rel="alternate" hreflang="en" href="${origin}/en${p}"/></url>\n<url><loc>${origin}/en${p}</loc><xhtml:link rel="alternate" hreflang="pl" href="${origin}/pl${p}"/><xhtml:link rel="alternate" hreflang="en" href="${origin}/en${p}"/></url>`).join("\n");
        return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>`, { headers: { "Content-Type": "application/xml" } });
      },
    },
  },
});
