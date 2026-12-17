import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { t, langs, type Lang } from "@/lib/i18n";
import type { Content } from "@/lib/queries";
import { Note } from "@/components/site/Notes";
import { StaffIndex } from "@/components/site/StaffIndex";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const items = [
  ["home", "/$lang"], ["about", "/$lang/about"], ["works", "/$lang/works"], ["awards", "/$lang/awards"],
  ["events", "/$lang/events"], ["contact", "/$lang/contact"],
] as const;

export function SiteShell({ lang, settings, children }: { lang: Lang; settings: Content["settings"]; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const d = t(lang);
  const isHome = useRouterState({ select: (st) => /^\/(pl|en)\/?$/.test(st.location.pathname) });
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    if (!isHome) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const hero = document.getElementById("preludio");
      setPastHero(!hero || hero.getBoundingClientRect().bottom <= 66);
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [isHome]);
  // The menu is a phone and tablet control: close it if the window grows to the desktop layout.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => { if (wide.matches) setOpen(false); };
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);
  const barSolid = !isHome || pastHero;
  const hit = "-my-1.5 -mr-2.5 grid h-11 w-11 place-items-center lg:hidden";
  const socials = [["Instagram", settings?.instagram], ["YouTube", settings?.youtube], ["Spotify", settings?.spotify], ["SoundCloud", settings?.soundcloud], ["Facebook", settings?.facebook]].filter(([, u]) => u) as [string, string][];

  const LangSwitch = (
    <div className="-mx-[13px] flex" role="group" aria-label="Language">
      {langs.map((l) => (
        <Link key={l} to="." params={(p: Record<string, string>) => ({ ...p, lang: l })} hrefLang={l}
          className={"label inline-flex h-11 w-11 items-center justify-center " + (l === lang ? "!text-foreground" : "hover:text-foreground")} aria-current={l === lang ? "true" : undefined}>
          {l}
        </Link>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen" lang={lang} inert={open}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-burgundy focus:px-4 focus:py-2">{d.skip}</a>
      <header className="fixed inset-x-0 top-0 z-40">
        <div aria-hidden className={"absolute inset-0 -z-10 border-b bg-background/80 backdrop-blur-md transition-opacity duration-500 " + (barSolid ? "opacity-100" : "opacity-0")} />
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-4 md:px-10">
          <Link to="/$lang" params={{ lang }} className="-my-1.5 inline-flex min-h-11 items-center font-display text-2xl tracking-tight">Alina Dzięcioł</Link>
          <nav className="-my-1.5 hidden items-center gap-7 lg:flex" aria-label="Main">
            {items.slice(1).map(([k, to]) => (
              <Link key={k} to={to} params={{ lang }} className="label link-line inline-flex min-h-11 items-center [--line-b:0.7rem] hover:text-foreground" activeProps={{ className: "!text-foreground" }}>
                {d.nav[k]}
              </Link>
            ))}
            <span className="h-4 w-px bg-border" aria-hidden />
            {LangSwitch}
          </nav>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button type="button" className={hit} aria-label={d.menu}><Menu className="h-6 w-6" /></button>
            </SheetTrigger>
            <SheetContent side="full" hideClose overlayClassName="bg-background lg:hidden" aria-describedby={undefined} lang={lang}
              className="flex flex-col gap-0 px-6 py-5 shadow-none transition-none data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 lg:hidden">
              <SheetTitle className="sr-only">{d.menu}</SheetTitle>
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl">Alina Dzięcioł</span>
                <SheetClose asChild>
                  <button type="button" className={hit} aria-label={d.close}><X className="h-6 w-6" /></button>
                </SheetClose>
              </div>
              <nav className="mt-12 flex flex-col gap-3" aria-label={d.menu}>
                {items.map(([k, to]) => (
                  <Link key={k} to={to} params={{ lang }} onClick={() => setOpen(false)} className="font-display text-5xl"
                    activeOptions={{ exact: k === "home" }} activeProps={{ "aria-current": "page" }}>
                    {d.nav[k]}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto" onClick={() => setOpen(false)}>{LangSwitch}</div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {isHome && <StaffIndex lang={lang} />}

      <main id="main" className="pt-[65px]">{children}</main>

      <footer className="relative mt-24 border-t">
        <div className="staff opacity-40" aria-hidden />
        <Note glyph="eighth" className="absolute right-8 top-6 h-8 w-8 text-burgundy-light/30 md:right-16" />
        <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-14 md:grid-cols-3 md:px-10">
          <div>
            <div className="font-display text-4xl">Alina Dzięcioł</div>
            <div className="label mt-2">{d.roleLong}</div>
          </div>
          <nav className="flex flex-wrap content-start gap-x-6" aria-label="Footer">
            {items.map(([k, to]) => (<Link key={k} to={to} params={{ lang }} className="label inline-flex min-h-11 items-center hover:text-foreground">{d.nav[k]}</Link>))}
          </nav>
          <div className="flex flex-col md:items-end">
            {socials.map(([n, u]) => (<a key={n} href={u} target="_blank" rel="noreferrer" className="label inline-flex min-h-11 items-center hover:text-foreground">{n} ↗</a>))}
            <span className="label mt-4">© {new Date().getFullYear()} Alina Dzięcioł · {d.rights}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
