import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { FieldInput } from "@/components/admin/FieldInput";
import type { Field } from "@/lib/admin-config";

export const Route = createFileRoute("/_authenticated/admin/settings")({ component: Settings });

// Private address: stored outside the public settings row and read or saved only through admin-only calls.
const NOTIFY = "notify_email";
const emailOk = (x: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x);

const groups: [string, Field[]][] = [
  ["Strona główna", [
    { name: "hero_image_url", label: "Zdjęcie główne", type: "file", accept: "image/*" },
    { name: "hero_text_pl", label: "Tekst pod nazwiskiem (PL)", type: "textarea", half: true },
    { name: "hero_text_en", label: "Tekst pod nazwiskiem (EN)", type: "textarea", half: true },
    { name: "intro_pl", label: "Wprowadzenie artystyczne (PL)", type: "textarea", half: true },
    { name: "intro_en", label: "Wprowadzenie artystyczne (EN)", type: "textarea", half: true },
  ]],
  ["Biografia", [
    { name: "bio_image_url", label: "Zdjęcie do biografii", type: "file", accept: "image/*" },
    { name: "bio_pl", label: "Biografia (PL) — akapity oddziel pustą linią", type: "textarea", half: true },
    { name: "bio_en", label: "Biografia (EN)", type: "textarea", half: true },
    { name: "teaching_pl", label: "Pedagogika (PL) — czego uczy", type: "textarea", half: true },
    { name: "teaching_en", label: "Pedagogika (EN)", type: "textarea", half: true },
  ]],
  ["Kontakt i profile", [
    { name: "contact_email", label: "Adres e-mail", type: "text", half: true },
    { name: NOTIFY, label: "E-mail do powiadomień (prywatny, np. Gmail)", type: "text", half: true },
    { name: "instagram", label: "Instagram (link)", type: "text", half: true },
    { name: "youtube", label: "YouTube (link)", type: "text", half: true },
    { name: "spotify", label: "Spotify (link)", type: "text", half: true },
    { name: "soundcloud", label: "SoundCloud (link)", type: "text", half: true },
    { name: "facebook", label: "Facebook (link)", type: "text", half: true },
  ]],
  ["SEO", [
    { name: "seo_description_pl", label: "Opis strony (PL)", type: "textarea", half: true },
    { name: "seo_description_en", label: "Opis strony (EN)", type: "textarea", half: true },
  ]],
];

function Settings() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin", "settings"], queryFn: async () => (await supabase.from("site_settings").select("*").eq("id", 1).single()).data });
  const [v, setV] = useState<Record<string, string | null>>({});
  useEffect(() => { if (q.data) setV(q.data as unknown as Record<string, string | null>); }, [q.data]);
  const nq = useQuery({ queryKey: ["admin", "notify-email"], queryFn: async () => (await supabase.rpc("get_notify_email")).data ?? "" });
  const [notify, setNotify] = useState("");
  useEffect(() => { if (nq.data !== undefined) setNotify(nq.data); }, [nq.data]);

  async function save(): Promise<void> {
    if (v["contact_email"] && !emailOk(v["contact_email"])) { toast.error("Niepoprawny adres e-mail"); return; }
    if (notify.trim() && !emailOk(notify.trim())) { toast.error("Niepoprawny adres e-mail do powiadomień"); return; }
    const saved = await supabase.rpc("set_notify_email", { _email: notify.trim() });
    if (saved.error) { toast.error("Nie udało się zapisać adresu do powiadomień"); return; }
    qc.invalidateQueries({ queryKey: ["admin", "notify-email"] });
    const { id, updated_at, ...rest } = v; void id; void updated_at;
    const { error } = await supabase.from("site_settings").update(rest as never).eq("id", 1);
    if (error) { toast.error(error.message); return; }
    toast.success("Zapisano"); qc.invalidateQueries({ queryKey: ["public-content"] });
  }

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-5xl">Strona i ustawienia</h1>
      <p className="mt-3 text-sm text-muted-foreground">Wyróżnione utwory i nagrania na stronie głównej wybierasz zaznaczając „Wyróżniony” przy danej pozycji.</p>
      {groups.map(([title, fields]) => (
        <section key={title} className="mt-12">
          <h2 className="label border-b pb-3">{title}</h2>
          <div className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-2">
            {fields.map((f) => (
              <div key={f.name} className={f.half ? "" : "md:col-span-2"}>
                {f.name === NOTIFY ? (
                  <>
                    <FieldInput f={f} value={notify} folder="site" onChange={(x) => setNotify(String(x ?? ""))} />
                    <p className="mt-2 text-sm text-muted-foreground">Na ten adres przychodzą wiadomości z formularza. Nie jest widoczny na stronie.</p>
                  </>
                ) : (
                  <FieldInput f={f} value={v[f.name] ?? null} folder="site" onChange={(x) => setV((s) => ({ ...s, [f.name]: x as string | null }))} />
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
      <button onClick={save} className="label mt-12 bg-burgundy px-6 py-3 !text-foreground">Zapisz zmiany</button>
    </div>
  );
}
