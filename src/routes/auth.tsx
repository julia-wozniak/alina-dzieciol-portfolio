import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Logowanie — panel Aliny Dzięcioł" }, { name: "description", content: "Logowanie do panelu administracyjnego." }, { name: "robots", content: "noindex" }] }),
  component: Auth,
});

function Auth() {
  const nav = useNavigate();
  const [mode, setMode] = useState<"in" | "reset">("in");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email")).trim();
    const password = String(fd.get("password") ?? "");
    setBusy(true); setMsg(null);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg("Nieprawidłowy e-mail lub hasło."); else nav({ to: "/admin" });
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      setMsg(error ? error.message : "Wysłano link do zmiany hasła.");
    }
    setBusy(false);
  }

  return (
    <div className="grid min-h-screen place-items-center px-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-6">
        <div>
          <div className="label">Panel administracyjny</div>
          <h1 className="mt-3 font-display text-5xl">{mode === "in" ? "Logowanie" : "Reset hasła"}</h1>
        </div>
        <div><label htmlFor="email" className="label">E-mail</label><input id="email" name="email" type="email" required autoComplete="email" className="field" /></div>
        {mode !== "reset" && <div><label htmlFor="password" className="label">Hasło</label><input id="password" name="password" type="password" required autoComplete="current-password" className="field" /></div>}
        <button disabled={busy} className="btn-primary w-full">{busy ? "…" : mode === "in" ? "Zaloguj" : "Wyślij link"}</button>
        {msg && <p className="text-sm text-burgundy-light" role="status">{msg}</p>}
        <div className="flex justify-between">
          {mode !== "in" && <button type="button" onClick={() => setMode("in")} className="link-action">Logowanie</button>}
          {mode !== "reset" && <button type="button" onClick={() => setMode("reset")} className="link-action">Nie pamiętam hasła</button>}
        </div>
      </form>
    </div>
  );
}
