import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { contactInput } from "./contact-email";
import { submitContactMessage } from "./contact.server";

/** notify-contact: stores a contact form message, then emails the owner (best effort). */
export const notifyContact = createServerFn({ method: "POST" })
  .inputValidator((d) => contactInput.parse(d))
  .handler(async ({ data }) => {
    // Honeypot: real visitors never see or fill this field.
    if (data.website) return { ok: true };
    const request = getRequest();
    const origin = request.headers.get("origin") ?? new URL(request.url).origin;
    return submitContactMessage({ name: data.name, email: data.email, message: data.message }, origin);
  });
