import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "rise" | "fade" | "stamp" | "wipe" | "drop";

/** Reveals content once when it scrolls into view (opacity, transform or clip-path only). */
export function Reveal({ children, className, delay = 0, variant = "rise" }: { children: ReactNode; className?: string; delay?: number; variant?: Variant }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setShown(true); io.disconnect(); } }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ "--rv-delay": `${delay}ms` } as CSSProperties} className={cn("rv", `rv-${variant}`, shown && "is-in", className)}>
      {children}
    </div>
  );
}

export function SectionHead({ label, title, kicker, id, as: Tag = "h2" }: { label?: string; title: string; kicker?: string; id?: string; as?: "h1" | "h2" }) {
  return (
    <div className="mb-12 md:mb-16">
      <div className="ticks mb-5" aria-hidden />
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
        {label && <span className="label text-burgundy-light">{label}</span>}
        <Tag id={id} className="font-display text-5xl leading-none md:text-7xl">{title}</Tag>
        {kicker && <span className="label md:ml-auto">{kicker}</span>}
      </div>
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <div className="relative border border-dashed py-16 text-center">
      <div className="staff absolute inset-x-8 top-1/2 -translate-y-1/2 opacity-60" aria-hidden />
      <p className="relative mx-auto max-w-md bg-background px-6 font-display text-2xl italic text-muted-foreground">{text}</p>
    </div>
  );
}
