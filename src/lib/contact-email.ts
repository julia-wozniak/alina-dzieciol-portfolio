import { z } from "zod";

/** Server-side shape of a contact form submission; `website` is the honeypot. */
export const contactInput = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(500).optional(),
});

export type ContactMessage = { name: string; email: string; message: string };
export type ContactEmail = { from: string; to: string[]; reply_to: string; subject: string; text: string; html: string };

export const DEFAULT_NOTIFY_FROM = "Alina Dzięcioł <onboarding@resend.dev>";

export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const oneLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

/** Builds the notification email, or null when there is no recipient or no sending key (nothing to send). */
export function buildContactEmail(
  msg: ContactMessage,
  cfg: { to: string | null | undefined; apiKey: string | null | undefined; from: string | null | undefined; origin: string; date: Date },
): ContactEmail | null {
  const to = (cfg.to ?? "").trim();
  if (!to || !(cfg.apiKey ?? "").trim()) return null;
  const name = oneLine(msg.name);
  const email = oneLine(msg.email);
  const when = cfg.date.toLocaleString("pl-PL", { timeZone: "Europe/Warsaw", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const link = `${cfg.origin.replace(/\/+$/, "")}/admin/messages`;
  const text = [`Imię i nazwisko: ${name}`, `E-mail: ${email}`, `Data: ${when}`, "", msg.message, "", `Wszystkie wiadomości: ${link}`].join("\n");
  const html = [
    `<p><strong>Imię i nazwisko:</strong> ${escapeHtml(name)}<br>`,
    `<strong>E-mail:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a><br>`,
    `<strong>Data:</strong> ${escapeHtml(when)}</p>`,
    `<p style="white-space:pre-line">${escapeHtml(msg.message)}</p>`,
    `<p><a href="${escapeHtml(link)}">Wszystkie wiadomości w panelu</a></p>`,
  ].join("\n");
  return { from: (cfg.from ?? "").trim() || DEFAULT_NOTIFY_FROM, to: [to], reply_to: email, subject: `Nowa wiadomość ze strony: ${name}`, text, html };
}
