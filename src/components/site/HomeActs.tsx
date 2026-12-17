import { Link } from "@tanstack/react-router";
import { Component, lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { tr, t, type Lang } from "@/lib/i18n";
import type { Content } from "@/lib/queries";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { Backdrop } from "@/components/site/Backdrop";
import { scoreMacro } from "@/lib/photos";
import { ScoreDesktop, ScoreMobile } from "@/components/site/Score";

type Props = { lang: Lang; settings: Content["settings"] };
const wrap = "mx-auto w-full max-w-[1400px] px-6 md:px-10";
const five = [0, 1, 2, 3, 4];

const Notation3D = lazy(() => import("@/components/site/Notation3D"));
type NumRef = { current: number };
type PointRef = { current: { x: number; y: number } };

/** If the 3D scene fails, the hero simply stays as it is without it. */
class Silent extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? null : this.props.children; }
}

/** Decorative 3D engraved score plane between the portrait and the name. Desktop with motion allowed only:
 * the chunk is requested once the page has loaded and the browser is idle, so it never competes with the portrait. */
function HeroNotation({ progress, pointer }: { progress: NumRef; pointer: PointRef }) {
  const [ready, setReady] = useState(false);
  const [tris, setTris] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let idle = 0, timer = 0, live = true;
    const mount = () => {
      if (!live) return;
      try {
        const c = document.createElement("canvas");
        const gl = c.getContext("webgl2") ?? c.getContext("webgl");
        if (!gl) return;
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      } catch { return; }
      setReady(true);
    };
    const schedule = () => {
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(mount, { timeout: 3000 });
      else timer = window.setTimeout(mount, 300);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      live = false;
      window.removeEventListener("load", schedule);
      if (idle) window.cancelIdleCallback(idle);
      if (timer) window.clearTimeout(timer);
    };
  }, []);
  return (
    <div aria-hidden className="hero-3d pointer-events-none absolute inset-x-0 top-[calc(60svh-34vw)] h-[96vw] md:inset-y-0 md:right-auto md:top-0 md:h-auto md:w-[72vw]">
      <div className={"h-full w-full transition-opacity duration-1000 " + (tris ? "opacity-100" : "opacity-0")}
        data-scene-ready={tris ? "" : undefined} data-triangles={tris || undefined}>
        {ready && (
          <Silent>
            <Suspense fallback={null}>
              <Notation3D progress={progress} pointer={pointer} mobile={false} reduced={false} onReady={setTris} />
            </Suspense>
          </Silent>
        )}
      </div>
    </div>
  );
}

/** Act label: tempo marking in the mono label style. */
export function Tempo({ children, className }: { children: string; className?: string }) {
  return <span className={"label text-burgundy-light " + (className ?? "")}>{children}</span>;
}

/* ---------- 1. Preludio ---------- */
export function Prelude({ lang, settings: s }: Props) {
  const d = t(lang);
  const ref = useRef<HTMLElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  useScrollProgress(ref, { start: 0, end: 0, reduced: 0, value: progress });

  // Soft light that trails the pointer (desktop, motion allowed).
  useEffect(() => {
    const sec = ref.current, el = light.current;
    if (!sec || !el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let tx = sec.clientWidth * 0.62, ty = sec.clientHeight * 0.38, x = tx, y = ty;
    const tick = () => {
      x += (tx - x) * 0.07; y += (ty - y) * 0.07;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      raf = Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = sec.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      pointer.current = { x: (tx / r.width) * 2 - 1, y: (ty / r.height) * 2 - 1 };
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    sec.addEventListener("pointermove", move, { passive: true });
    return () => { sec.removeEventListener("pointermove", move); if (raf) cancelAnimationFrame(raf); };
  }, []);

  const hasPhoto = Boolean(s?.hero_image_url);

  return (
    <section id="preludio" ref={ref} aria-labelledby="hero-name"
      className="scrub scrub-hero relative -mt-[65px] overflow-hidden [--fs:21vw] md:min-h-[clamp(520px,88svh,960px)] md:[--fs:12vw]">
      {s?.hero_image_url && (
        <div className="relative h-[60svh] overflow-hidden md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[58%]">
          <div className="hero-photo h-full w-full">
            <img src={s.hero_image_url} alt="Alina Dzięcioł" fetchPriority="high" decoding="async" width={1298} height={1920} sizes="(min-width: 768px) 58vw, 100vw"
              className="stage-light h-full w-full object-cover object-[50%_30%] grayscale-[30%]" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/25 to-background/30 md:bg-gradient-to-r md:via-transparent md:to-transparent" aria-hidden />
          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-background/85 to-transparent" aria-hidden />
        </div>
      )}
      <div ref={light} aria-hidden className="hero-light pointer-events-none absolute left-0 top-0 hidden h-[80vmin] w-[80vmin] lg:block" />
      <HeroNotation progress={progress} pointer={pointer} />

      <div className={"relative z-10 flex flex-col pb-10 md:mt-0 md:min-h-[clamp(520px,88svh,960px)] md:justify-end md:pb-12 " + (hasPhoto ? "-mt-[calc(var(--fs)+3rem)]" : "pt-24")}>
        <div className={wrap}>
          <p className="rise flex flex-wrap items-baseline gap-x-4 gap-y-1" style={{ animationDelay: "300ms" }}>
            <Tempo>Preludio</Tempo><span className="label !text-sm !text-foreground/90 md:!text-base">{d.roleLong}</span>
          </p>
        </div>

        <div className="relative mt-4">
          <div aria-hidden className="hero-staff absolute inset-x-0" style={{ top: "calc(var(--fs) * 0.07)", height: "calc(var(--fs) * 0.68)" }}>
            <div className="wipe-x relative flex h-full flex-col justify-between">
              {five.map((l) => <span key={l} className="block h-px bg-border" />)}
            </div>
          </div>
          <div className="hero-name">
            <h1 id="hero-name" className={wrap + " font-display uppercase leading-[0.82] tracking-tight"} style={{ fontSize: "var(--fs)" }}>
              <span className="rise block" style={{ animationDelay: "450ms" }}>Alina</span>
              <span className="rise block pl-[10vw] italic normal-case text-burgundy-light" style={{ animationDelay: "650ms" }}>Dzięcioł</span>
            </h1>
          </div>
        </div>

        <div className={wrap}>
          <div className="rise mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between" style={{ animationDelay: "900ms" }}>
            <p className="max-w-sm text-lg text-foreground/80">{tr(s, "hero_text", lang)}</p>
            <Link to="/$lang/works" params={{ lang }} className="link-action self-start md:self-auto">{d.seeWorks} →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 2. Andante ---------- */
export function Intro({ lang, settings: s }: Props) {
  const d = t(lang);
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, { start: 0.85, end: 0.55 });
  const words = tr(s, "intro", lang).split(/\s+/).filter(Boolean);
  return (
    <section id="andante" ref={ref} aria-labelledby="andante-h" className="scrub relative isolate overflow-hidden" style={{ "--n": words.length } as CSSProperties}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="intro-plane absolute inset-x-0 -inset-y-[7vh] opacity-[0.22]">
          <Backdrop photo={scoreMacro} sizes="100vw" />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,var(--background)_92%)]" />
        <div className="absolute inset-0 bg-linear-to-b from-background via-transparent to-background" />
      </div>
      <div className={wrap + " grid grid-cols-12 gap-6 py-16 md:py-24"}>
        <h2 id="andante-h" className="col-span-12 flex gap-4 md:col-span-3 md:flex-col md:gap-2">
          <Tempo>Andante</Tempo><span className="label">{d.intro}</span>
        </h2>
        <p className="col-span-12 font-display text-[2rem] leading-[1.15] md:col-span-9 md:text-6xl">
          {words.map((w, i) => <span key={i} className="word" style={{ "--i": i } as CSSProperties}>{w} </span>)}
        </p>
        <div className="col-span-12 md:col-span-9 md:col-start-4">
          <Link to="/$lang/about" params={{ lang }} className="link-action mt-3">{d.nav.about} →</Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- 4. Con moto: the score plays ---------- */
export function ScorePeak({ lang }: { lang: Lang }) {
  const d = t(lang);
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, { start: 0.6, end: 1 });
  return (
    <section id="con-moto" ref={ref} aria-labelledby="con-moto-h" className="scrub peak relative h-[150svh] md:h-[170svh]">
      <div className="peak-stage sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-[65px]">
        <div className={wrap}>
          <h2 id="con-moto-h"><Tempo>Con moto</Tempo></h2>
          <p className="sr-only">{d.scoreAlt}</p>
        </div>
        <div className="score-wide mt-6 hidden md:block"><ScoreDesktop /></div>
        <ScoreMobile className="mx-auto mt-4 h-auto max-h-[64svh] w-full md:hidden" />
        <div className={wrap}>
          <p className="peak-caption mt-6 font-display text-2xl italic text-foreground/90 md:mt-4 md:text-4xl">{d.scoreCaption}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 9. Coda ---------- */
export function Coda({ lang, settings }: Props) {
  const d = t(lang);
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, { start: 0.9, end: 1 });
  const lines = five.map((l) => <span key={l} className="block h-px bg-foreground/25" />);
  return (
    <section id="coda" ref={ref} aria-labelledby="coda-h" className="scrub relative overflow-hidden pb-16 pt-16 md:pb-20 md:pt-20">
      <div className="relative">
        <div className={wrap + " relative z-10 md:py-6 md:pr-[30%]"}>
          <Tempo>Coda</Tempo>
          <h2 id="coda-h" className="mt-8 max-w-3xl font-display text-4xl leading-tight md:text-6xl">{d.contactLead}</h2>
          <Link to="/$lang/contact" params={{ lang }} className="btn-primary mt-10">{d.cta}</Link>
          {settings?.contact_email && (
            <div className="mt-3"><a href={`mailto:${settings.contact_email}`} className="link-action">{settings.contact_email}</a></div>
          )}
        </div>
        <div aria-hidden className="relative mt-16 h-28 md:absolute md:inset-0 md:mt-0 md:h-auto">
          <div className="coda-left absolute inset-y-0 left-0 right-[39px] flex flex-col justify-between md:right-[calc(18%+15px)]">{lines}</div>
          <div className="coda-right absolute inset-y-0 right-0 flex w-6 flex-col justify-between md:w-[18%]">{lines}</div>
          <div className="absolute inset-y-0 right-6 flex gap-[5px] md:right-[18%]">
            <span className="coda-thin block h-full w-[2px] bg-foreground" />
            <span className="coda-thick block h-full w-[8px] bg-foreground" />
          </div>
        </div>
      </div>
    </section>
  );
}
