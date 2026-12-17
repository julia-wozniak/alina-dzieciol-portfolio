import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { toEmbed, youTubeId } from "@/lib/embed";
import type { Lang } from "@/lib/i18n";

/** YouTube thumbnail with a play button; the player itself loads only after the visitor asks for it. */
export function YouTubeFacade({ id, title, lang = "pl" }: { id: string; title: string; lang?: Lang }) {
  const [play, setPlay] = useState(false);
  if (play)
    return (
      <div className="aspect-video w-full bg-card">
        <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={title} className="h-full w-full"
          allow="autoplay; encrypted-media; picture-in-picture; clipboard-write" allowFullScreen />
      </div>
    );
  return (
    <button type="button" onClick={() => setPlay(true)} aria-label={`${lang === "pl" ? "Odtwórz" : "Play"}: ${title}`}
      className="group relative block aspect-video w-full overflow-hidden bg-card">
      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt={title} loading="lazy" width={480} height={360} className="aspect-video h-full w-full object-cover" />
      <span aria-hidden className="absolute inset-0 bg-background/25" />
      <span aria-hidden className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center border border-foreground/60 bg-background/70 group-hover:bg-burgundy group-focus-visible:bg-burgundy">
        <Play className="h-5 w-5" />
      </span>
    </button>
  );
}

export function Embed({ url, title, lang = "pl" }: { url: string | null; title: string; lang?: Lang }) {
  const yt = youTubeId(url);
  if (yt) return <YouTubeFacade id={yt} title={title} lang={lang} />;
  const e = toEmbed(url);
  if (!e) return null;
  return (
    <div className={e.kind === "video" ? "aspect-video w-full bg-card" : "w-full bg-card"}>
      <iframe src={e.src} title={title} loading="lazy" className={e.kind === "video" ? "h-full w-full" : "h-[166px] w-full"}
        allow="autoplay; encrypted-media; picture-in-picture; clipboard-write" allowFullScreen />
    </div>
  );
}

function fmt(s: number) {
  if (!isFinite(s)) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

/** Minimal audio player for uploaded files. */
export function AudioPlayer({ src, title, performers }: { src: string; title: string; performers?: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  return (
    <div className="flex items-center gap-5 border-y py-5">
      <button type="button" onClick={() => (playing ? ref.current?.pause() : ref.current?.play())}
        aria-label={playing ? "Pause" : "Play"}
        className="grid h-12 w-12 shrink-0 place-items-center border border-foreground/40 hover:bg-burgundy">
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-4">
          <span className="truncate font-display text-2xl">{title}</span>
          <span className="label shrink-0">{fmt(time)} / {fmt(dur)}</span>
        </div>
        {performers && <div className="label mt-1 truncate">{performers}</div>}
        <input type="range" min={0} max={dur || 0} step={0.1} value={time} aria-label="Seek"
          onChange={(e) => { if (ref.current) ref.current.currentTime = Number(e.target.value); }}
          className="mt-3 w-full accent-[var(--burgundy-light)]" />
      </div>
      <audio ref={ref} src={src} preload="metadata"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} />
    </div>
  );
}
