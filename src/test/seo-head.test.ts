import { describe, expect, it } from "vitest";
import { absoluteUrl, resolveBaseUrl } from "@/lib/base-url";
import { buildHead } from "@/lib/seo-head";

describe("resolveBaseUrl", () => {
  it("prefers a valid SITE_URL and drops its trailing slash", () => {
    expect(resolveBaseUrl("https://alinadzieciol.pl/", "http://localhost:8080/pl")).toBe("https://alinadzieciol.pl");
  });
  it("falls back to the request origin when SITE_URL is empty or invalid", () => {
    expect(resolveBaseUrl("", "https://example.org/en/works?x=1")).toBe("https://example.org");
    expect(resolveBaseUrl("alinadzieciol.pl", "https://example.org/pl")).toBe("https://example.org");
  });
  it("trusts the forwarded host only on localhost", () => {
    expect(resolveBaseUrl(undefined, "http://localhost:8080/pl", "preview.example.app")).toBe("https://preview.example.app");
    expect(resolveBaseUrl(undefined, "https://example.org/pl", "evil.test")).toBe("https://example.org");
  });
});

describe("absoluteUrl", () => {
  it("keeps absolute links, prefixes site paths, rejects the rest", () => {
    expect(absoluteUrl("https://a.pl", "https://cdn.test/x.jpg")).toBe("https://cdn.test/x.jpg");
    expect(absoluteUrl("https://a.pl", "/img/x.jpg")).toBe("https://a.pl/img/x.jpg");
    expect(absoluteUrl("https://a.pl", "")).toBeNull();
    expect(absoluteUrl("https://a.pl", "//evil.test/x.jpg")).toBeNull();
    expect(absoluteUrl("https://a.pl", "javascript:alert(1)")).toBeNull();
  });
});

describe("buildHead", () => {
  const head = buildHead({ lang: "en", path: "/works", title: "Works", description: "Catalogue", base: "https://a.pl", image: "/portrait.jpg" });
  const meta = (key: string) => head.meta.find((m) => ("property" in m && m.property === key) || ("name" in m && m.name === key));
  const link = (lang: string) => head.links.find((l) => "hrefLang" in l && l.hrefLang === lang)?.href;

  it("sets canonical and og:url to the current language URL", () => {
    expect(head.links.find((l) => l.rel === "canonical")?.href).toBe("https://a.pl/en/works");
    expect(meta("og:url")).toMatchObject({ content: "https://a.pl/en/works" });
  });
  it("lists absolute alternates for pl, en and x-default", () => {
    expect(link("pl")).toBe("https://a.pl/pl/works");
    expect(link("en")).toBe("https://a.pl/en/works");
    expect(link("x-default")).toBe("https://a.pl/pl/works");
  });
  it("makes the share image absolute and names the artist in its alt", () => {
    expect(meta("og:image")).toMatchObject({ content: "https://a.pl/portrait.jpg" });
    expect(meta("twitter:image")).toMatchObject({ content: "https://a.pl/portrait.jpg" });
    expect(meta("og:image:alt")).toMatchObject({ content: "Alina Dzięcioł" });
  });
  it("omits image tags when there is no usable image", () => {
    const plain = buildHead({ lang: "pl", path: "", title: "Kompozytorka", description: "Opis", base: "https://a.pl", image: null });
    expect(plain.meta.some((m) => "property" in m && m.property === "og:image")).toBe(false);
    expect(plain.links.find((l) => l.rel === "canonical")?.href).toBe("https://a.pl/pl");
  });
});
