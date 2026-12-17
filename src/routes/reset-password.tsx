import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Nowe hasło — panel" }, { name: "description", content: "Ustaw nowe hasło." }, { name: "robots", content: "noindex" }] }),
  component: Reset,
});

function Reset() {
  const nav = useNavigate();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="grid min-h-screen place-items-center px-6">
      <form className="w-full max-w-sm space-y-6" onSubmit={async (e) => {
        e.preventDefault();
        const password = String(new FormData(e.currentTarget).get("password"));
        if (password.length < 8) return setMsg("Hasło musi mieć min. 8 znaków.");
        const { error } = await supabase.auth.updateUser({ password });
        if (error) setMsg(error.message); else nav({ to: "/admin" });
      }}>
        <h1 className="font-display text-5xl">Nowe hasło</h1>
        <div><label htmlFor="password" className="label">Hasło</label><input id="password" name="password" type="password" required className="field" autoComplete="new-password" /></div>
        <button className="btn-primary w-full">Zapisz</button>
        {msg && <p className="text-sm text-burgundy-light">{msg}</p>}
      </form>
    </div>
  );
}
