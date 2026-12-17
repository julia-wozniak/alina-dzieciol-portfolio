import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { useServerFn } from "@tanstack/react-start";
import { notifyContact } from "@/lib/notify-contact.functions";
import { useSite, seo } from "@/lib/site";
import { SectionHead } from "@/components/site/Reveal";
import { Downloads } from "@/components/site/Downloads";

export const Route = createFileRoute("/$lang/contact")({
  head: ({ params, matches }) => seo({ params, matches }, "/contact", params.lang === "en" ? "Contact" : "Kontakt",
    params.lang === "en" ? "Contact Alina Dzięcioł: festival invitations, commissions and collaborations." : "Kontakt z Aliną Dzięcioł: zaproszenia, zamówienia kompozytorskie i współpraca."),
  component: Contact,
});

function Contact() {
  const { lang, d, c } = useSite();
  const s = c.settings;
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const send = useServerFn(notifyContact);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const schema = z.object({
    name: z.string().trim().min(1, d.invalidName).max(120, d.invalidName),
    email: z.string().trim().email(d.invalidEmail).max(255, d.invalidEmail),
    message: z.string().trim().min(10, d.invalidMessage).max(5000, d.invalidMessage),
  });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const parsed = schema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) {
      const found = Object.fromEntries(parsed.error.issues.map((i) => [i.path[0] as string, i.message]));
      setErrors(found);
      const first = (["name", "email", "message"] as const).find((f) => found[f]);
      if (first) form.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }
    setErrors({});
    setStatus("sending");
    let ok = false;
    try {
      ok = (await send({ data: { ...parsed.data, website: String(fd.get("website") ?? "") } })).ok;
    } catch {
      ok = false;
    }
    setStatus(ok ? "sent" : "error");
    if (ok) form.reset();
  }

  const socials = [["Instagram", s?.instagram], ["YouTube", s?.youtube], ["Spotify", s?.spotify], ["SoundCloud", s?.soundcloud], ["Facebook", s?.facebook]].filter(([, u]) => u) as [string, string][];

  return (
    <section className="mx-auto max-w-[1400px] px-6 pt-20 md:px-10">
      <SectionHead as="h1" title={d.nav.contact} />
      <div className="grid gap-y-10 md:grid-cols-12 md:gap-10">
        <div className="col-span-12 md:col-span-5">
          <p className="font-display text-4xl leading-tight">{d.contactLead}</p>
          <div className="mt-12 space-y-8">
            <div>
              <div className="label">{d.email}</div>
              {s?.contact_email ? <a href={`mailto:${s.contact_email}`} className="link-line mt-1 inline-flex min-h-11 items-center font-display text-3xl [--line-b:0.2rem]">{s.contact_email}</a> : <p className="mt-2 italic text-muted-foreground">{d.emailSoon}</p>}
            </div>
            {socials.length > 0 && (
              <div><div className="label">{d.links}</div><ul className="mt-1">{socials.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noreferrer" className="link-action">{n} ↗</a></li>)}</ul></div>
            )}
            <Downloads documents={c.documents} lang={lang} />
          </div>
        </div>
        <form onSubmit={submit} noValidate className="col-span-12 space-y-8 md:col-span-6 md:col-start-7">
          {(["name", "email", "message"] as const).map((f) => (
            <div key={f}>
              <label htmlFor={f} className="label">{d[f]}</label>
              {f === "message"
                ? <textarea id={f} name={f} rows={6} maxLength={5000} className="field resize-none" aria-invalid={!!errors[f]} aria-describedby={errors[f] ? `${f}-error` : undefined} />
                : <input id={f} name={f} type={f === "email" ? "email" : "text"} maxLength={f === "email" ? 255 : 120} className="field" aria-invalid={!!errors[f]} aria-describedby={errors[f] ? `${f}-error` : undefined} autoComplete={f === "name" ? "name" : "email"} />}
              {errors[f] && <p id={`${f}-error`} className="mt-2 text-sm text-destructive" role="alert">{errors[f]}</p>}
            </div>
          ))}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor="website">Website</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <button type="submit" disabled={status === "sending"} className="btn-primary">
            {status === "sending" ? d.sending : d.send}
          </button>
          <p aria-live="polite" className={status === "error" ? "text-destructive" : "text-burgundy-light"}>
            {status === "sent" && d.sent}{status === "error" && d.sendError}
          </p>
        </form>
      </div>
    </section>
  );
}
