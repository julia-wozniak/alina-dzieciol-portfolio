import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { contentQuery } from "@/lib/queries";
import { useSite, seo } from "@/lib/site";
import { tr } from "@/lib/i18n";
import { Embed, AudioPlayer } from "@/components/site/Players";

export const Route = createFileRoute("/$lang/works/$slug")({
  loader: async ({ context, params }) => {
    const c = await context.queryClient.ensureQueryData(contentQuery);
    const w = c.works.find((x) => x.slug === params.slug);
    if (!w) throw notFound();
    return { title: w.title, desc: (params.lang === "en" ? w.description_en : w.description_pl) || w.title, image: w.image_url };
  },
  head: ({ params, matches, loaderData }) => loaderData
    ? {
        ...seo({ params, matches }, `/works/${params.slug}`, loaderData.title, loaderData.desc, { image: loaderData.image, imageAlt: loaderData.title }),
        scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "MusicComposition", name: loaderData.title, composer: { "@type": "Person", name: "Alina Dzięcioł" } }) }],
      }
    : { meta: [{ title: "Alina Dzięcioł" }, { name: "robots", content: "noindex" }] },
  component: WorkPage,
});

function Row({ k, v }: { k: string; v?: string | number | null }) {
  if (!v) return null;
  return (<div className="grid grid-cols-3 gap-4 border-b py-4"><dt className="label">{k}</dt><dd className="col-span-2">{v}</dd></div>);
}

function WorkPage() {
  const { slug } = Route.useParams();
  const { lang, d, c } = useSite();
  const w = c.works.find((x) => x.slug === slug)!;
  const recs = c.recordings.filter((r) => r.work_id === w.id);
  const forces = tr(w, "forces", lang);
  // With nothing to show on the left, the facts move there instead of sitting beside an empty column.
  const hasMain = Boolean(w.image_url || tr(w, "description", lang) || tr(w, "extra", lang) || w.audio_url || w.video_url || recs.length);
  return (
    <article className="mx-auto max-w-[1400px] px-6 pt-16 md:px-10">
      <Link to="/$lang/works" params={{ lang }} className="link-action">← {d.back}</Link>
      <header className="mt-8 grid grid-cols-12 gap-6">
        <span className="col-span-12 font-mono text-burgundy-light md:col-span-2">{w.year ?? ""}</span>
        <h1 className="rise col-span-12 font-display text-6xl leading-[0.9] md:col-span-10 md:text-9xl">{w.title}</h1>
        {forces && <p className="label col-span-12 md:col-span-10 md:col-start-3">{forces}</p>}
      </header>
      <div className="mt-16 grid gap-y-10 md:grid-cols-12 md:gap-10">
        {hasMain && <div className="col-span-12 space-y-10 md:col-span-7">
          {w.image_url && <img src={w.image_url} alt={w.title} loading="lazy" className="w-full object-cover" />}
          {tr(w, "description", lang) && <p className="font-display text-3xl leading-snug">{tr(w, "description", lang)}</p>}
          {tr(w, "extra", lang) && <p className="whitespace-pre-line text-muted-foreground">{tr(w, "extra", lang)}</p>}
          {w.audio_url && (/\.(mp3|wav|ogg|m4a|flac)(\?|$)/i.test(w.audio_url) ? <AudioPlayer src={w.audio_url} title={w.title} performers={w.performers} /> : <Embed url={w.audio_url} title={w.title} lang={lang} />)}
          {w.video_url && <Embed url={w.video_url} title={w.title} lang={lang} />}
          {recs.map((r) => r.file_url ? <AudioPlayer key={r.id} src={r.file_url} title={r.title} performers={r.performers} /> : <Embed key={r.id} url={r.embed_url} title={r.title} lang={lang} />)}
        </div>}
        <dl className={"col-span-12 self-start border-t " + (hasMain ? "md:col-span-4 md:col-start-9" : "md:col-span-7 md:col-start-3")}>
          <Row k={d.year} v={w.year} />
          <Row k={d.kind} v={d.kinds[w.kind] ?? w.kind} />
          <Row k={d.duration} v={w.duration} />
          <Row k={d.premiere} v={tr(w, "premiere", lang)} />
          <Row k={d.performers} v={w.performers} />
          {w.score_url && (
            <div className="py-3"><a href={w.score_url} target="_blank" rel="noreferrer" className="link-action">{d.score} ↓</a></div>
          )}
        </dl>
      </div>
    </article>
  );
}
