import { absoluteUrl } from "./base-url";

export const SITE_NAME = "Alina Dzięcioł";

export type HeadInput = {
  lang: string;
  /** Part after /{lang}, e.g. "/works". */
  path: string;
  title: string;
  description: string;
  /** Absolute base URL without trailing slash; empty keeps URLs relative. */
  base: string;
  image?: string | null;
  imageAlt?: string;
};

/** Per-page head tags: canonical, hreflang alternates, Open Graph and share image. */
export function buildHead({ lang, path, title, description, base, image, imageAlt = SITE_NAME }: HeadInput) {
  const l = lang === "en" ? "en" : "pl";
  const full = `${title} | ${SITE_NAME}`;
  const url = (code: string) => `${base}/${code}${path}`;
  const img = absoluteUrl(base, image);
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:url", content: url(l) },
      { property: "og:locale", content: l === "en" ? "en_GB" : "pl_PL" },
      { name: "twitter:card", content: img ? "summary_large_image" : "summary" },
      ...(img
        ? [
            { property: "og:image", content: img },
            { property: "og:image:alt", content: imageAlt },
            { name: "twitter:image", content: img },
            { name: "twitter:image:alt", content: imageAlt },
          ]
        : []),
    ],
    links: [
      { rel: "canonical", href: url(l) },
      { rel: "alternate", hrefLang: "pl", href: url("pl") },
      { rel: "alternate", hrefLang: "en", href: url("en") },
      { rel: "alternate", hrefLang: "x-default", href: url("pl") },
    ],
  };
}
