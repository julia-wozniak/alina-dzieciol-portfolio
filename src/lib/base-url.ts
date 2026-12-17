/**
 * Public base URL of the site, without a trailing slash.
 * `SITE_URL` wins when it is a valid http(s) address; otherwise the address the visitor requested.
 */
export function resolveBaseUrl(envUrl: string | undefined | null, requestUrl: string, forwardedHost?: string | null) {
  const fromEnv = (envUrl ?? "").trim().replace(/\/+$/, "");
  if (/^https?:\/\/[^/\s]+$/i.test(fromEnv)) return fromEnv;
  const url = new URL(requestUrl);
  // The forwarded host is trusted only behind the local preview proxy; elsewhere it can be spoofed.
  const host = url.hostname === "localhost" ? forwardedHost?.trim() : null;
  return host ? `https://${host}` : url.origin;
}

/** Makes a site path or stored link absolute; returns null when it cannot be a public URL. */
export function absoluteUrl(base: string, url: string | null | undefined) {
  const v = (url ?? "").trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  if (v.startsWith("/") && !v.startsWith("//")) return `${base}${v}`;
  return null;
}
