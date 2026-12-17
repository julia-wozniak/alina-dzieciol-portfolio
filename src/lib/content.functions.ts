import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { getBaseUrl } from "./base-url.server";

/** Public, published-only content for the whole site (small dataset, one request). */
export const getPublicContent = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const sb = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const [settings, works, awards, events, recordings, gallery, documents] = await Promise.all([
    sb.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    sb.from("works").select("*").eq("published", true).order("sort").order("year", { ascending: false }),
    sb.from("awards").select("*").eq("published", true).order("year", { ascending: false }).order("sort"),
    sb.from("events").select("*").eq("published", true).order("event_date", { ascending: false }),
    sb.from("recordings").select("*").eq("published", true).order("sort"),
    sb.from("gallery").select("*").eq("published", true).order("sort"),
    sb.from("documents").select("*").eq("published", true).order("created_at", { ascending: false }),
  ]);
  return {
    siteUrl: getBaseUrl(),
    settings: settings.data,
    works: works.data ?? [],
    awards: awards.data ?? [],
    events: events.data ?? [],
    recordings: recordings.data ?? [],
    gallery: gallery.data ?? [],
    documents: documents.data ?? [],
  };
});
