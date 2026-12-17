import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { useSite, seo } from "@/lib/site";
import { tr } from "@/lib/i18n";
import { SectionHead, Empty } from "@/components/site/Reveal";
import { Embed, AudioPlayer } from "@/components/site/Players";

export const Route = createFileRoute("/$lang/media")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/$lang", params: { lang: params.lang } });
  },
  head: ({ params, matches }) => seo({ params, matches }, "/media", "Media",
    params.lang === "en" ? "Audio, video and photographs of composer Alina Dzięcioł." : "Nagrania audio, wideo i fotografie kompozytorki Aliny Dzięcioł."),
  component: Media,
});

function Media() {
  const { lang, d, c } = useSite();
  const audio = c.recordings.filter((r) => r.kind === "audio");
  const video = c.recordings.filter((r) => r.kind === "video");
  const [cat, setCat] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const cats = [...new Set(c.gallery.map((g) => g.category))];
  const photos = c.gallery.filter((g) => !cat || g.category === cat);

  useEffect(() => {
    if (open === null) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i! + 1) % photos.length);
      if (e.key === "ArrowLeft") setOpen((i) => (i! - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, photos.length]);

  return (
    <div className="mx-auto max-w-[1400px] px-6 pt-20 md:px-10">
      <section>
        <SectionHead title={d.audio} />
        {audio.length === 0 ? <Empty text={d.noRecordings} /> : (
          <div className="space-y-8">
            {audio.map((r) => (
              <div key={r.id}>
                {r.file_url ? <AudioPlayer src={r.file_url} title={r.title} performers={r.performers} /> : (
                  <><div className="mb-3 flex items-baseline justify-between"><span className="font-display text-2xl">{r.title}</span><span className="label">{r.performers}</span></div><Embed url={r.embed_url} title={r.title} /></>
                )}
                {tr(r, "description", lang) && <p className="mt-3 text-sm text-muted-foreground">{tr(r, "description", lang)}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-28">
        <SectionHead title={d.video} />
        {video.length === 0 ? <Empty text={d.noRecordings} /> : (
          <div className="grid gap-12 md:grid-cols-2">
            {video.map((r, i) => (
              <figure key={r.id} className={i % 3 === 0 ? "md:col-span-2" : ""}>
                <Embed url={r.embed_url} title={r.title} />
                <figcaption className="mt-4 flex items-baseline justify-between gap-4"><span className="font-display text-2xl">{r.title}</span><span className="label">{r.performers}</span></figcaption>
              </figure>
            ))}
          </div>
        )}
        {c.settings?.youtube && <a href={c.settings.youtube} target="_blank" rel="noreferrer" className="label link-line mt-8 inline-block !text-foreground">YouTube ↗</a>}
      </section>

      <section className="mt-28">
        <SectionHead title={d.gallery} />
        {cats.length > 1 && (
          <div className="mb-8 flex flex-wrap gap-2">
            <button onClick={() => setCat(null)} className={"label border px-3 py-1.5 " + (!cat ? "border-foreground !text-foreground" : "")}>{d.all}</button>
            {cats.map((k) => <button key={k} onClick={() => setCat(k)} className={"label border px-3 py-1.5 " + (cat === k ? "border-foreground !text-foreground" : "")}>{d.categories[k] ?? k}</button>)}
          </div>
        )}
        {photos.length === 0 ? <Empty text="·" /> : (
          <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
            {photos.map((g, i) => (
              <button key={g.id} onClick={() => setOpen(i)} className="group mb-6 block w-full overflow-hidden text-left">
                <img src={g.image_url} alt={tr(g, "caption", lang)} loading="lazy" className="w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                <div className="label mt-2 flex justify-between"><span>{tr(g, "caption", lang)}</span>{g.credit && <span>fot. {g.credit}</span>}</div>
              </button>
            ))}
          </div>
        )}
      </section>

      {open !== null && photos[open] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-6 animate-in fade-in" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <button className="absolute right-6 top-6" aria-label="Close"><X className="h-7 w-7" /></button>
          <button className="absolute left-4 top-1/2" aria-label="Previous" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + photos.length) % photos.length); }}><ChevronLeft className="h-8 w-8" /></button>
          <button className="absolute right-4 top-1/2" aria-label="Next" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % photos.length); }}><ChevronRight className="h-8 w-8" /></button>
          <figure onClick={(e) => e.stopPropagation()} className="max-h-full">
            <img src={photos[open].image_url} alt={tr(photos[open], "caption", lang)} className="max-h-[82vh] w-auto object-contain" />
            <figcaption className="label mt-3 text-center">{tr(photos[open], "caption", lang)}{photos[open].credit && ` · fot. ${photos[open].credit}`}</figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
