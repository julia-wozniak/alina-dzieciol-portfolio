import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/messages")({ component: Messages });

function Messages() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin", "messages"], queryFn: async () => (await supabase.from("contact_messages").select("*").order("created_at", { ascending: false })).data ?? [] });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin"] });
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-5xl">Wiadomości</h1>
      {q.data?.length === 0 && <p className="mt-10 italic text-muted-foreground">Brak wiadomości.</p>}
      <ul className="mt-10 space-y-6">
        {q.data?.map((m) => (
          <li key={m.id} className={"border p-6 " + (m.read ? "opacity-60" : "border-burgundy")}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div><span className="font-display text-2xl">{m.name}</span> <a href={`mailto:${m.email}`} className="label link-line ml-2">{m.email}</a></div>
              <span className="label">{new Date(m.created_at).toLocaleString("pl-PL")}</span>
            </div>
            <p className="mt-4 whitespace-pre-line text-muted-foreground">{m.message}</p>
            <div className="mt-4 flex gap-4">
              {!m.read && <button className="label hover:!text-foreground" onClick={async () => { await supabase.from("contact_messages").update({ read: true }).eq("id", m.id); refresh(); }}>Oznacz jako przeczytane</button>}
              <button aria-label="Usuń" className="text-destructive" onClick={async () => { if (confirm("Usunąć?")) { await supabase.from("contact_messages").delete().eq("id", m.id); refresh(); } }}><Trash2 className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
