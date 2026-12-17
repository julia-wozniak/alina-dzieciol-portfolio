import { useParams } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { contentQuery, type Content } from "./queries";
import { isLang, t, type Lang } from "./i18n";
import { buildHead } from "./seo-head";

export function useSite() {
  const p = useParams({ strict: false }) as { lang?: string };
  const lang: Lang = p.lang && isLang(p.lang) ? p.lang : "pl";
  const { data } = useSuspenseQuery(contentQuery);
  return { lang, d: t(lang), c: data };
}

type HeadCtx = { params: { lang: string }; matches: ReadonlyArray<{ routeId: string; loaderData?: unknown }> };

/** Base URL and settings loaded by the language layout, for use inside head(). */
export function siteInfo(matches: HeadCtx["matches"]) {
  const c = matches.find((m) => m.routeId === "/$lang")?.loaderData as Content | undefined;
  return { base: c?.siteUrl ?? "", settings: c?.settings ?? null };
}

/**
 * Per-page head tags incl. canonical and hreflang alternates. `path` is the part after /{lang}.
 * The share image is the hero portrait unless the page passes its own.
 */
export function seo(ctx: HeadCtx, path: string, title: string, description: string, opts?: { image?: string | null; imageAlt?: string }) {
  const { base, settings } = siteInfo(ctx.matches);
  const own = opts?.image || null;
  return buildHead({
    lang: ctx.params.lang, path, title, description, base,
    image: own ?? settings?.hero_image_url ?? null,
    ...(own && opts?.imageAlt ? { imageAlt: opts.imageAlt } : {}),
  });
}
