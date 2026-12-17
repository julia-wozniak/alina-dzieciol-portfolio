import { describe, expect, it } from "vitest";
import { buildContactEmail, DEFAULT_NOTIFY_FROM } from "@/lib/contact-email";

const msg = { name: "Jan <b>Kowalski</b>", email: "jan@example.com", message: 'Dzień dobry,\n<script>alert("x")</script> & zaproszenie' };
const cfg = { to: "owner@example.com", apiKey: "key", from: undefined, origin: "https://example.com/", date: new Date("2026-12-13T14:00:00Z") };

describe("Contact notification email", () => {
  it("escapes the sender's text in the HTML body", () => {
    const mail = buildContactEmail(msg, cfg)!;
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).not.toContain("<b>Kowalski</b>");
    expect(mail.html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; zaproszenie");
    expect(mail.text).toContain(msg.message);
  });

  it("replies to the sender and links to the inbox", () => {
    const mail = buildContactEmail(msg, cfg)!;
    expect(mail.reply_to).toBe("jan@example.com");
    expect(mail.to).toEqual(["owner@example.com"]);
    expect(mail.from).toBe(DEFAULT_NOTIFY_FROM);
    expect(mail.subject).toBe("Nowa wiadomość ze strony: Jan <b>Kowalski</b>");
    expect(mail.text).toContain("https://example.com/admin/messages");
    expect(mail.text).toContain("13 grudnia 2026");
  });

  it("uses the configured sender when one is set", () => {
    expect(buildContactEmail(msg, { ...cfg, from: "Alina <kontakt@example.org>" })!.from).toBe("Alina <kontakt@example.org>");
  });

  it("sends nothing when the recipient or the sending key is missing", () => {
    expect(buildContactEmail(msg, { ...cfg, to: "" })).toBeNull();
    expect(buildContactEmail(msg, { ...cfg, to: null })).toBeNull();
    expect(buildContactEmail(msg, { ...cfg, apiKey: undefined })).toBeNull();
  });
});
