import { useEffect, useState } from "react";
import { homeActs, actName } from "@/lib/home-sections";
import type { Lang } from "@/lib/i18n";

const STEP = 32;

/** Fixed right-edge index for the home page: a tiny staff per act, a notehead marks the current one. */
export function StaffIndex({ lang }: { lang: Lang }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let a = 0;
      homeActs.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= mid) a = i;
      });
      setActive(a);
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
  }, []);

  return (
    <nav aria-label={lang === "pl" ? "Sekcje strony" : "Page sections"} className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 lg:block">
      <ol className="relative">
        <li aria-hidden className="pointer-events-none absolute left-1/2 top-0 -ml-[5px] h-[7px] w-[10px] transition-transform duration-500 ease-out"
          style={{ transform: `translateY(${active * STEP + (STEP - 7) / 2}px)` }}>
          <span className="block h-full w-full -rotate-[18deg] rounded-[50%] bg-[var(--burgundy-light)]" />
        </li>
        {homeActs.map((s, i) => (
          <li key={s.id}>
            <button type="button" aria-label={`${s.tempo}: ${actName(s.id, lang)}`} aria-current={i === active ? "true" : undefined}
              onClick={() => document.getElementById(s.id)?.scrollIntoView()}
              className="group flex h-8 w-9 items-center justify-center">
              <span className="flex w-5 flex-col gap-[3px] opacity-40 group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-[current]:opacity-80">
                {[0, 1, 2, 3, 4].map((l) => <span key={l} className="block h-px bg-foreground" />)}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
