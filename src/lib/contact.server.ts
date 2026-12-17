import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { buildContactEmail, type ContactMessage } from "./contact-email";

/** Stores the message as a visitor would (the insert is the source of truth). */
async function storeMessage(msg: ContactMessage): Promise<boolean> {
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
  const { error } = await sb.from("contact_messages").insert(msg);
  if (error) console.error("[notify-contact] insert failed:", error.message);
  return !error;
}

/** Emails the owner about a new message. Never throws; skips quietly when not configured. */
async function notifyOwner(msg: ContactMessage, origin: string): Promise<void> {
  try {
    const apiKey = process.env["RESEND_API_KEY"];
    if (!apiKey) { console.log("[notify-contact] skipped: no RESEND_API_KEY"); return; }
    const cfg = await supabaseAdmin.from("app_config").select("value").eq("key", "notify_email").maybeSingle();
    let to = cfg.data?.value?.trim() ?? "";
    if (!to) {
      const s = await supabaseAdmin.from("site_settings").select("contact_email").eq("id", 1).maybeSingle();
      to = s.data?.contact_email?.trim() ?? "";
    }
    const mail = buildContactEmail(msg, { to, apiKey, from: process.env["NOTIFY_FROM"], origin, date: new Date() });
    if (!mail) { console.log("[notify-contact] skipped: no recipient configured"); return; }

    // A key issued by Resend itself (re_...) talks to Resend directly; a connector key goes through the Lovable gateway.
    const direct = apiKey.startsWith("re_");
    const lovableKey = process.env["LOVABLE_API_KEY"];
    if (!direct && !lovableKey) { console.log("[notify-contact] skipped: no LOVABLE_API_KEY for the Resend connector"); return; }
    const res = await fetch(direct ? "https://api.resend.com/emails" : "https://connector-gateway.lovable.dev/resend/emails", {
      method: "POST",
      headers: direct
        ? { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` }
        : { "Content-Type": "application/json", Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": apiKey },
      body: JSON.stringify(mail),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[notify-contact] send failed [${res.status}]: ${await res.text()}`);
  } catch (error) {
    console.error("[notify-contact] send failed:", error instanceof Error ? error.message : error);
  }
}

export async function submitContactMessage(msg: ContactMessage, origin: string): Promise<{ ok: boolean }> {
  if (!(await storeMessage(msg))) return { ok: false };
  await notifyOwner(msg, origin);
  return { ok: true };
}
