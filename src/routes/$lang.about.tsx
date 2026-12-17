import { createFileRoute } from "@tanstack/react-router";
import { useSite, seo } from "@/lib/site";
import { tr } from "@/lib/i18n";
import { Reveal } from "@/components/site/Reveal";
import { Note, NoteCluster } from "@/components/site/Notes";
import { Downloads } from "@/components/site/Downloads";

export const Route = createFileRoute("/$lang/about")({
  head: ({ params, matches }) => seo({ params, matches }, "/about", params.lang === "en" ? "Biography" : "Biografia",
    params.lang === "en" ? "Biography of composer Alina Dzięcioł: education, awards, performances and teaching." : "Biografia kompozytorki Aliny Dzięcioł: wykształcenie, nagrody, wykonania i działalność pedagogiczna."),
  component: About,
});

function About() {
  const { lang, d, c } = useSite();
  const s = c.settings;
  const paras = tr(s, "bio", lang).split(/\n\s*\n/).filter(Boolean);
  const lead = tr(s, "intro", lang);
  // Without a dedicated biography photo, borrow one from the gallery: a concert photo first, else a portrait.
  const fallback = s?.bio_image_url ? undefined : c.gallery.find((g) => g.category === "koncert" && g.image_url) ?? c.gallery.find((g) => g.category === "portret" && g.image_url);
  const photo = s?.bio_image_url || fallback?.image_url;
  const dropCap = " first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-6xl first-letter:leading-none first-letter:text-foreground";
  return (
    <article className="relative mx-auto max-w-[1400px] px-6 pt-20 md:px-10">
      <div className="grid grid-cols-12 gap-6">
        <header className="col-span-12 md:col-span-7">
          <span className="label">{d.nav.about}</span>
          <h1 className="rise mt-6 font-display text-[18vw] leading-[0.85] md:text-[10vw]">
            {lang === "en" ? "Bio" : "Bio"}<span className="italic text-burgundy-light">{lang === "en" ? "graphy" : "grafia"}</span>
          </h1>
          {lead && <p className="mt-12 font-display text-3xl leading-snug md:text-4xl">{lead}</p>}
        </header>
        <NoteCluster className="right-[4%] top-10 hidden h-20 w-36 lg:block" />
        {photo && (
          <figure className="col-span-12 md:col-span-4 md:col-start-9 md:mt-32">
            <img src={photo} alt="Alina Dzięcioł" loading="lazy" className="reveal aspect-[4/5] w-full object-cover" />
            {fallback?.credit && <figcaption className="label mt-3">{lang === "pl" ? "fot." : "photo:"} {fallback.credit}</figcaption>}
          </figure>
        )}
      </div>
      <div className="mt-20 grid grid-cols-12 gap-6">
        <div className="col-span-12 space-y-8 md:col-span-6 md:col-start-4">
          {paras.map((p, i) => (
            <Reveal key={i}><p className={"text-lg leading-relaxed text-muted-foreground" + (i === 0 ? dropCap : "")}>{p}</p></Reveal>
          ))}
        </div>
      </div>
      {tr(s, "teaching", lang) && (
        <div className="mt-24 grid grid-cols-12 gap-6">
          <Reveal className="col-span-12 md:col-span-6 md:col-start-4">
            <div className="relative border p-10 md:p-14">
              <div className="staff absolute inset-x-0 top-8 opacity-50" aria-hidden />
              <Note glyph="eighth" className="absolute right-8 top-8 h-10 w-10 text-burgundy-light/30" />
              <span className="label">{d.teaching}</span>
              <p className="mt-6 font-display text-3xl leading-snug md:text-4xl">{tr(s, "teaching", lang)}</p>
            </div>
          </Reveal>
        </div>
      )}
      {c.documents.length > 0 && (
        <div className="mt-24 grid grid-cols-12 gap-6">
          <Reveal className="col-span-12 md:col-span-6 md:col-start-4"><Downloads documents={c.documents} lang={lang} /></Reveal>
        </div>
      )}
    </article>
  );
}
