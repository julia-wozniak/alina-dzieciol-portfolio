import { useEffect, type RefObject } from "react";

type Options = {
  /** Viewport fraction where the element's top sits when progress is 0 (1 = bottom edge). */
  start?: number;
  /** Viewport fraction where the element's bottom sits when progress is 1 (0 = top edge). */
  end?: number;
  /** Static value used when the visitor prefers reduced motion. */
  reduced?: number;
  /** Receives the same numeric value, for consumers outside CSS (e.g. a WebGL scene). */
  value?: { current: number };
};

/** Writes scroll progress through an element as the CSS variable `--p` (0..1). */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, { start = 1, end = 0, reduced = 1, value }: Options = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let last = -1;
    const set = (p: number) => {
      if (Math.abs(p - last) < 0.0004) return;
      last = p;
      if (value) value.current = p;
      el.style.setProperty("--p", p.toFixed(4));
    };
    const measure = () => {
      raf = 0;
      if (mq.matches) return set(reduced);
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = r.height + (start - end) * vh;
      set(total <= 0 ? 1 : Math.min(1, Math.max(0, (start * vh - r.top) / total)));
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request, { passive: true });
    mq.addEventListener("change", request);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      mq.removeEventListener("change", request);
    };
  }, [ref, start, end, reduced, value]);
}
