import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { tables } from "@/lib/admin-config";
import { unreadMessagesQuery } from "@/lib/admin-queries";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Panel — Alina Dzięcioł" }, { name: "description", content: "Panel administracyjny." }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const nav = useNavigate();
  const role = useQuery({
    queryKey: ["is-admin", user.id],
    queryFn: async () => (await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" })).data ?? false,
  });

  const unread = useQuery({ ...unreadMessagesQuery, enabled: role.data === true });

  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    nav({ to: "/auth", replace: true });
  }

  if (role.isLoading) return <div className="p-10 label">Ładowanie…</div>;
  if (!role.data)
    return (
      <div className="grid min-h-screen place-items-center px-6 text-center">
        <div><h1 className="font-display text-4xl">Brak uprawnień</h1><p className="mt-3 text-muted-foreground">To konto ({user.email}) nie jest administratorem.</p>
          <button onClick={signOut} className="label mt-6 hover:!text-foreground">Wyloguj</button></div>
      </div>
    );

  const links: [string, string][] = [["/admin", "Pulpit"], ...Object.entries(tables).map(([k, v]): [string, string] => [`/admin/${k}`, v.label]), ["/admin/settings", "Strona i ustawienia"], ["/admin/messages", "Wiadomości"]];
  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="min-w-0 border-b bg-card p-4 md:min-h-screen md:border-b-0 md:border-r md:p-6">
        <Link to="/admin" className="font-display text-2xl">Alina Dzięcioł</Link>
        <div className="label mt-1">Panel</div>
        <nav className="mt-4 flex flex-wrap gap-x-5 md:mt-8 md:flex-col md:gap-y-2">
          {links.map(([to, l]) => (
            <a key={to} href={to} onClick={(e) => { e.preventDefault(); nav({ to }); }} className="flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground md:min-h-0">
              {l}
              {to === "/admin/messages" && (unread.data ?? 0) > 0 && <span className="ml-2 bg-burgundy px-1.5 py-0.5 font-mono text-xs text-foreground" aria-label={`Nieprzeczytane: ${unread.data}`}>{unread.data}</span>}
            </a>
          ))}
        </nav>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 md:mt-10 md:flex-col">
          <Link to="/$lang" params={{ lang: "pl" }} className="label hover:!text-foreground">Zobacz stronę ↗</Link>
          <button onClick={signOut} className="label text-left hover:!text-foreground">Wyloguj</button>
        </div>
      </aside>
      <main className="min-w-0 p-4 md:p-10"><Outlet /></main>
    </div>
  );
}
