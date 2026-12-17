import { createFileRoute } from "@tanstack/react-router";
import { baseUrlFor } from "@/lib/base-url.server";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(
          ["User-agent: *", "Allow: /", "Disallow: /admin", "Disallow: /auth", `Sitemap: ${baseUrlFor(request)}/sitemap.xml`, ""].join("\n"),
          { headers: { "Content-Type": "text/plain; charset=utf-8" } },
        ),
    },
  },
});
