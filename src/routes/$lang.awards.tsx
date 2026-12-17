import { createFileRoute } from "@tanstack/react-router";
import { useSite, seo } from "@/lib/site";
import { tr } from "@/lib/i18n";
import { Reveal, SectionHead } from "@/components/site/Reveal";

export const Route = createFileRoute("/$lang/awards")({
  head: ({ params, matches }) => seo({ params, matches }, "/awards", params.lang === "en" ? "Awards" : "Nagrody",
    params.lang === "en" ? "Awards and distinctions of composer Alina Dzięcioł." : "Nagrody i wyróżnienia kompozytorki Aliny Dzięcioł."),
  component: Awards,
});

function Awards() {
  const { lang, d, c } = useSite();
  return (
    <section className="mx-auto max-w-[1400px] px-6 pt-20 md:px-10">
      <SectionHead as="h1" title={d.nav.awards} />
      <ol className="relative">
        <div className="absolute bottom-0 left-[4.5rem] top-0 hidden w-px bg-border md:block" aria-hidden />
        {c.awards.map((a, i) => (
          <Reveal key={a.id} delay={i * 60}>
            <li className={"grid grid-cols-12 gap-4 border-b py-10 " + (a.highlight ? "" : "opacity-90")}>
              <span className={"col-span-12 font-display md:col-span-2 " + (a.highlight ? "text-6xl text-burgundy-light" : "text-4xl text-muted-foreground")}>{a.year}</span>
              <div className="col-span-12 md:col-span-9 md:col-start-4">
                {!a.highlight && <span className="label">{d.scholarship}</span>}
                <h2 className={a.highlight ? "font-display text-4xl md:text-5xl" : "font-display text-3xl"}>{tr(a, "title", lang)}</h2>
                <p className="mt-3 max-w-2xl text-muted-foreground">{tr(a, "description", lang)}</p>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
