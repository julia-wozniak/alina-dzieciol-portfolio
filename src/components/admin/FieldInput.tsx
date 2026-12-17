import { useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import type { Field } from "@/lib/admin-config";
import { uploadMedia } from "@/lib/upload";

type Val = string | number | boolean | null;

export function FieldInput({ f, value, onChange, folder, works }: { f: Field; value: Val; onChange: (v: Val) => void; folder: string; works?: { id: string; title: string }[] | undefined }) {
  const [busy, setBusy] = useState(false);
  const id = `f-${f.name}`;
  const label = <label htmlFor={id} className="label mb-1 block">{f.label}{f.required && " *"}</label>;

  if (f.type === "bool")
    return (
      <label className="flex min-h-11 cursor-pointer items-center gap-3 py-3">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[var(--burgundy-light)]" />
        <span className="text-sm">{f.label}</span>
      </label>
    );
  if (f.type === "textarea") return <div>{label}<textarea id={id} rows={4} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className="field min-h-11 resize-y" /></div>;
  if (f.type === "select" || f.type === "work")
    return (
      <div>{label}
        <select id={id} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || null)} className="field min-h-11 bg-background">
          <option value="">—</option>
          {f.type === "select" ? f.options!.map((o) => <option key={o} value={o}>{o}</option>) : works?.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
        </select>
      </div>
    );
  if (f.type === "file")
    return (
      <div>{label}
        <div className="flex items-center gap-3">
          <input id={id} type="text" placeholder="https://…" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || null)} className="field min-h-11 min-w-0 flex-1" />
          <label className="label flex min-h-11 shrink-0 cursor-pointer items-center gap-2 border px-3 py-2 hover:!text-foreground">
            <Upload className="h-3.5 w-3.5" />{busy ? "…" : "Prześlij"}
            <input type="file" accept={f.accept} className="sr-only" disabled={busy}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setBusy(true);
                try { onChange(await uploadMedia(file, folder)); toast.success("Plik przesłany"); }
                catch (err) { toast.error((err as Error).message); }
                finally { setBusy(false); e.target.value = ""; }
              }} />
          </label>
        </div>
        {typeof value === "string" && value && f.accept?.startsWith("image") && <img src={value} alt="" className="mt-3 h-24 w-auto object-cover" />}
      </div>
    );
  return (
    <div>{label}
      <input id={id} type={f.type === "number" || f.type === "date" || f.type === "time" || f.type === "url" ? f.type : "text"} value={value === null || value === undefined ? "" : String(value)}
        {...(f.type === "url" ? { placeholder: "https://…", inputMode: "url" as const } : {})}
        {...(f.suggestions ? { list: `${id}-list` } : {})}
        onChange={(e) => onChange(f.type === "number" ? (e.target.value === "" ? null : Number(e.target.value)) : e.target.value)} className="field min-h-11" />
      {f.suggestions && <datalist id={`${id}-list`}>{f.suggestions.map((o) => <option key={o} value={o} />)}</datalist>}
    </div>
  );
}
