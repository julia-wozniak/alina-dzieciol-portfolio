import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Copy, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { tables, isTable, type Field, type TableKey } from "@/lib/admin-config";
import { httpUrl, isPastEvent, todayKey } from "@/lib/event-calendar";
import { FieldInput } from "@/components/admin/FieldInput";

type Row = Record<string, string | number | boolean | null>;

export const Route = createFileRoute("/_authenticated/admin/$table")({
  validateSearch: (s: Record<string, unknown>): { new?: boolean } => (s["new"] ? { new: true } : {}),
  beforeLoad: ({ params }) => { if (!isTable(params.table)) throw notFound(); },
  component: TableAdmin,
});

function TableAdmin() {
  const { table } = Route.useParams() as { table: TableKey };
  const search = Route.useSearch();
  const cfg = tables[table];
  const qc = useQueryClient();
  const nav = useNavigate();
  const [edit, setEdit] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);

  const rows = useQuery({
    queryKey: ["admin", table],
    queryFn: async () => {
      const q = supabase.from(table).select("*");
      const { data, error } = await (table === "events" ? q.order("event_date", { ascending: false }) : q.order("created_at", { ascending: true }));
      if (error) throw error;
      return data as unknown as Row[];
    },
  });
  const works = useQuery({
    queryKey: ["admin", "works-list"], enabled: table === "recordings",
    queryFn: async () => (await supabase.from("works").select("id,title").order("title")).data ?? [],
  });

  const blank = () => Object.fromEntries(cfg.fields.map((f) => [f.name, f.type === "bool" ? f.name === "published" : f.name === "kind" && f.options ? f.options[0] : f.type === "number" ? (f.name === "sort" ? 0 : null) : f.initial ?? null])) as Row;
  /** Copy of an event without its id and date, so a series of performances only needs new dates. */
  const duplicate = (r: Row) => ({ ...Object.fromEntries(cfg.fields.map((f) => [f.name, r[f.name] ?? null])), event_date: null }) as Row;
  useEffect(() => { if (search.new) setEdit(blank()); else setEdit(null); }, [table, search.new]); // eslint-disable-line react-hooks/exhaustive-deps

  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin"] }); qc.invalidateQueries({ queryKey: ["public-content"] }); qc.invalidateQueries({ queryKey: ["admin-stats"] }); };

  async function save(): Promise<void> {
    if (!edit) return;
    const missing = cfg.fields.filter((f) => f.required && (edit[f.name] === null || edit[f.name] === ""));
    if (missing.length) { toast.error(`Uzupełnij: ${missing.map((m) => m.label).join(", ")}`); return; }
    if (table === "works" && !/^[a-z0-9-]+$/.test(String(edit["slug"]))) { toast.error("Slug: tylko małe litery, cyfry i myślniki."); return; }
    for (const f of cfg.fields) {
      const v = edit[f.name];
      if (f.type === "url" && typeof v === "string" && v.trim() && !httpUrl(v)) { toast.error(`${f.label}: podaj pełny adres zaczynający się od https://`); return; }
    }
    setSaving(true);
    const payload: Row = {};
    for (const f of cfg.fields) {
      const v = edit[f.name] ?? null;
      payload[f.name] = typeof v === "string" ? (v.trim() === "" && f.type !== "textarea" && f.type !== "text" && f.type !== "time" ? null : v.trim()) : v;
      if (payload[f.name] === null && f.type === "time") payload[f.name] = "";
      if (payload[f.name] === null && (f.type === "text" || f.type === "textarea") && !["slug", "duration", "link", "embed_url", "video_url"].includes(f.name)) payload[f.name] = "";
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const t = supabase.from(table) as any;
    const { error } = edit["id"] ? await t.update(payload).eq("id", edit["id"]) : await t.insert(payload);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    if (table === "events") toast.success("Zapisano", { action: { label: "Zobacz na stronie", onClick: () => nav({ to: "/$lang/events", params: { lang: "pl" } }) } });
    else toast.success("Zapisano");
    setEdit(null); refresh();
  }

  async function remove(r: Row): Promise<void> {
    if (!confirm(`Usunąć „${cfg.display(r)}”?`)) return;
    const { error } = await supabase.from(table).delete().eq("id", String(r["id"]));
    if (error) { toast.error(error.message); return; }
    toast.success("Usunięto"); refresh();
  }
  async function togglePub(r: Row) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from(table) as any).update({ published: !r["published"] }).eq("id", r["id"]);
    if (error) toast.error(error.message); else refresh();
  }

  const field = (f: Field) => (
    <div key={f.name} className={f.half ? "" : "md:col-span-2"}>
      <FieldInput f={f} value={edit?.[f.name] ?? null} folder={table} works={works.data}
        onChange={(v) => setEdit((e) => ({ ...e!, [f.name]: v }))} />
    </div>
  );
  const english = cfg.fields.filter((f) => f.english);
  const icon = "grid h-11 w-11 shrink-0 place-items-center";
  const item = (r: Row) => (
    <li key={String(r["id"])} className={"flex flex-wrap items-center gap-x-2 gap-y-1 border-b py-3 " + (r["published"] ? "" : "opacity-50")}>
      <div className="min-w-0 flex-1 basis-48">
        <div className="[overflow-wrap:anywhere]">{cfg.display(r)}</div>
        {cfg.sub && <div className="label mt-1">{cfg.sub(r)}{!r["published"] && " · ukryte"}</div>}
      </div>
      <div className="flex items-center">
        <button onClick={() => togglePub(r)} className={icon} aria-label={r["published"] ? "Ukryj" : "Opublikuj"} title={r["published"] ? "Ukryj" : "Opublikuj"}>{r["published"] ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</button>
        {table === "events" && <button onClick={() => setEdit(duplicate(r))} className={icon} aria-label="Duplikuj" title="Duplikuj"><Copy className="h-4 w-4" /></button>}
        <button onClick={() => setEdit({ ...r })} className={icon} aria-label="Edytuj" title="Edytuj"><Pencil className="h-4 w-4" /></button>
        <button onClick={() => remove(r)} className={icon + " text-destructive"} aria-label="Usuń" title="Usuń"><Trash2 className="h-4 w-4" /></button>
      </div>
    </li>
  );
  const today = todayKey();
  const all = rows.data ?? [];
  const upcoming = all.filter((r) => !isPastEvent({ event_date: String(r["event_date"]) }, today)).reverse();
  const past = all.filter((r) => isPastEvent({ event_date: String(r["event_date"]) }, today));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-5xl">{cfg.label}</h1>
        {!edit && <button onClick={() => setEdit(blank())} className="label min-h-11 bg-burgundy px-5 py-3 !text-foreground hover:bg-foreground hover:!text-background">+ Dodaj {cfg.singular}</button>}
      </div>
      {table === "events" && <p className="mt-4 max-w-2xl text-sm text-muted-foreground">Wydarzenie pojawi się na stronie od razu po zapisaniu. Minione wydarzenia przechodzą do archiwum automatycznie.</p>}

      {edit ? (
        <div className="mt-10 max-w-4xl">
          <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
            {cfg.fields.filter((f) => !f.english).map(field)}
          </div>
          {english.length > 0 && (
            <details className="mt-10 border-t pt-2">
              <summary className="label flex min-h-11 cursor-pointer items-center hover:!text-foreground">Wersja angielska (opcjonalnie)</summary>
              <p className="mt-2 text-sm text-muted-foreground">Jeśli zostawisz te pola puste, na angielskiej stronie pokaże się tekst polski.</p>
              <div className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-2">{english.map(field)}</div>
            </details>
          )}
          <div className="mt-10 flex flex-wrap gap-4">
            <button onClick={save} disabled={saving} className="label min-h-11 bg-burgundy px-6 py-3 !text-foreground disabled:opacity-50">{saving ? "Zapisywanie…" : "Zapisz"}</button>
            <button onClick={() => setEdit(null)} className="label min-h-11 px-6 py-3 hover:!text-foreground">Anuluj</button>
          </div>
        </div>
      ) : table === "events" ? (
        <>
          {rows.isLoading && <p className="label mt-10 py-6">Ładowanie…</p>}
          <h2 className="label mt-10">Nadchodzące</h2>
          {upcoming.length ? <ul className="mt-3 border-t">{upcoming.map(item)}</ul> : <p className="mt-3 border-t py-6 italic text-muted-foreground">Brak nadchodzących wydarzeń.</p>}
          <h2 className="label mt-12">Minione</h2>
          {past.length ? <ul className="mt-3 border-t">{past.map(item)}</ul> : <p className="mt-3 border-t py-6 italic text-muted-foreground">Brak minionych wydarzeń.</p>}
        </>
      ) : (
        <ul className="mt-10 border-t">
          {rows.isLoading && <li className="label py-6">Ładowanie…</li>}
          {rows.data?.length === 0 && <li className="py-10 italic text-muted-foreground">Brak pozycji. Dodaj pierwszą.</li>}
          {all.map(item)}
        </ul>
      )}
    </div>
  );
}
