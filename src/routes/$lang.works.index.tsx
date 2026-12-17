import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useSite, seo } from "@/lib/site";
import { tr } from "@/lib/i18n";
import { SectionHead } from "@/components/site/Reveal";
import { worksCount } from "@/lib/plural";
import { newestWorksFirst } from "@/lib/work-order";

export const Route = createFileRoute("/$lang/works/")({
  head: ({ params, matches }) => seo({ params, matches }, "/works", params.lang === "en" ? "Works" : "Utwory",
    params.lang === "en" ? "Catalogue of works by Alina Dzięcioł: chamber, solo, vocal and electronic music." : "Katalog utworów Aliny Dzięcioł: muzyka kameralna, solowa, wokalna i elektroniczna."),
  component: Works,
});

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={"label inline-flex min-h-11 shrink-0 items-center whitespace-nowrap border px-4 " + (active ? "border-foreground !text-foreground" : "hover:!text-foreground")}>{children}</button>
  );
}

function Works() {
  const { lang, d, c } = useSite();
  const [year, setYear] = useState<number | null>(null);
  const [kind, setKind] = useState<string | null>(null);
  const years = useMemo(() => [...new Set(c.works.map((w) => w.year).filter((y): y is number => !!y))].sort((a, b) => b - a), [c.works]);
  const kinds = useMemo(() => [...new Set(c.works.map((w) => w.kind))], [c.works]);
  const list = newestWorksFirst(c.works.filter((w) => (!year || w.year === year) && (!kind || w.kind === kind)));
  const clear = () => { setYear(null); setKind(null); };

  return (
    <section className="mx-auto max-w-[1400px] px-6 pt-20 md:px-10">
      <SectionHead as="h1" title={d.nav.works} kicker={worksCount(list.length, lang)} />
      <div className="mb-12 space-y-3 md:space-y-2">
        {[
          [d.year, years.map(String), year ? String(year) : null, (v: string | null) => setYear(v ? Number(v) : null), (v: string) => v],
          [d.kind, kinds, kind, setKind, (v: string) => d.kinds[v] ?? v],
        ].map(([label, opts, cur, set, fmt]) => {
          const L = label as string, O = opts as string[], C = cur as string | null, S = set as (v: string | null) => void, F = fmt as (v: string) => string;
          return (
            <div key={L} className="md:flex md:items-center md:gap-4">
              <span className="label block md:w-32 md:shrink-0">{L}</span>
              <div role="group" aria-label={L} className="-mx-6 flex gap-2 overflow-x-auto px-6 py-1.5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
                <Chip active={!C} onClick={() => S(null)}>{d.all}</Chip>
                {O.map((o) => <Chip key={o} active={C === o} onClick={() => S(C === o ? null : o)}>{F(o)}</Chip>)}
              </div>
            </div>
          );
        })}
      </div>
      {list.length === 0 ? (
        <div className="relative border border-dashed px-6 py-14 text-center" role="status">
          <p className="font-display text-2xl italic text-muted-foreground">{d.noMatch}</p>
          <button type="button" onClick={clear} className="link-action mt-3">{d.clearFilters}</button>
        </div>
      ) : (
        <ul className="border-t">
          {list.map((w) => { const desc = tr(w, "description", lang); return (
            <li key={w.id} className="border-b">
              <Link to="/$lang/works/$slug" params={{ lang, slug: w.slug }} className="group grid grid-cols-12 gap-4 py-8">
                <span className="col-span-12 font-mono text-sm text-burgundy-light md:col-span-1">{w.year ?? ""}</span>
                <div className={"col-span-12 " + (desc ? "md:col-span-6" : "md:col-span-11")}>
                  <h2 className="font-display text-4xl transition-transform duration-500 group-hover:translate-x-2 group-hover:italic md:text-5xl">{w.title}</h2>
                  <p className="label mt-2">{tr(w, "forces", lang)}</p>
                </div>
                {desc && <p className="col-span-12 text-muted-foreground md:col-span-4 md:col-start-9">{desc}</p>}
              </Link>
            </li>
          ); })}
        </ul>
      )}
    </section>
  );
}
