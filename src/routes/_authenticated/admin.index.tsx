import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { tables, type TableKey } from "@/lib/admin-config";
import { unreadMessagesQuery } from "@/lib/admin-queries";

export const Route = createFileRoute("/_authenticated/admin/")({ component: Dashboard });

function Dashboard() {
  const keys = Object.keys(tables) as TableKey[];
  const stats = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const counts = await Promise.all(keys.map((k) => supabase.from(k).select("*", { count: "exact", head: true })));
      const recent = await Promise.all(keys.map((k) => supabase.from(k).select("*").order("updated_at", { ascending: false }).limit(3)));
      const changes = recent.flatMap((r, i) => (r.data ?? []).map((row) => ({ table: keys[i]!, row: row as Record<string, unknown> })))
        .sort((a, b) => String(b.row["updated_at"]).localeCompare(String(a.row["updated_at"]))).slice(0, 8);
      return { counts: counts.map((c) => c.count ?? 0), changes };
    },
  });
  const unread = useQuery(unreadMessagesQuery);
  return (
    <div>
      <h1 className="font-display text-5xl">Pulpit</h1>
      <div className="mt-10 grid grid-cols-2 gap-px bg-border md:grid-cols-4">
        {keys.map((k, i) => (
          <Link key={k} to="/admin/$table" params={{ table: k }} className="bg-background p-6 hover:bg-card">
            <div className="font-display text-5xl">{stats.data?.counts[i] ?? "…"}</div>
            <div className="label mt-2">{tables[k].label}</div>
          </Link>
        ))}
        <Link to="/admin/messages" className="bg-background p-6 hover:bg-card">
          <div className="font-display text-5xl text-burgundy-light">{unread.data ?? "…"}</div>
          <div className="label mt-2">Nowe wiadomości</div>
        </Link>
      </div>
      <h2 className="label mt-14">Szybkie dodawanie</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {keys.map((k) => <Link key={k} to="/admin/$table" params={{ table: k }} search={{ new: true }} className="label border px-3 py-2 hover:!text-foreground">+ {tables[k].singular}</Link>)}
      </div>
      <h2 className="label mt-14">Ostatnie zmiany</h2>
      <ul className="mt-4 border-t">
        {stats.data?.changes.map(({ table, row }) => (
          <li key={String(row["id"])} className="flex justify-between gap-4 border-b py-3 text-sm">
            <span>{tables[table].display(row)}</span>
            <span className="label">{tables[table].label} · {new Date(String(row["updated_at"])).toLocaleString("pl-PL")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
