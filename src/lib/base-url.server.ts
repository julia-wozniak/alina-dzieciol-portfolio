import { getRequest } from "@tanstack/react-start/server";
import { resolveBaseUrl } from "./base-url";

export function baseUrlFor(request: Request) {
  return resolveBaseUrl(process.env["SITE_URL"], request.url, request.headers.get("x-forwarded-host"));
}

export function getBaseUrl() {
  return baseUrlFor(getRequest());
}
