import { cn } from "@/lib/utils";

/** Decorative musical glyphs drawn as inline SVG. */
export type Glyph = "eighth" | "beamed" | "quarter";

function GlyphShape({ glyph }: { glyph: Glyph }) {
  if (glyph === "eighth")
    return (
      <>
        <ellipse cx="13" cy="38" rx="7" ry="5" transform="rotate(-18 13 38)" />
        <rect x="18.5" y="7" width="2.4" height="32" />
        <path d="M20.9 7c7 2 11 7 11 14-2.5-4.5-6-7-11-8.5z" />
      </>
    );
  if (glyph === "quarter")
    return (
      <>
        <ellipse cx="15" cy="38" rx="7" ry="5" transform="rotate(-18 15 38)" />
        <rect x="20.5" y="7" width="2.4" height="32" />
      </>
    );
  return (
    <>
      <ellipse cx="10" cy="38" rx="6.5" ry="4.8" transform="rotate(-18 10 38)" />
      <ellipse cx="34" cy="34" rx="6.5" ry="4.8" transform="rotate(-18 34 34)" />
      <rect x="15" y="8" width="2.4" height="31" />
      <rect x="39" y="4" width="2.4" height="31" />
      <path d="M15 8h26.4V13H15z" transform="skewY(-8)" />
    </>
  );
}

export function Note({ glyph = "eighth", className }: { glyph?: Glyph; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden className={cn("pointer-events-none select-none", className)}>
      <GlyphShape glyph={glyph} />
    </svg>
  );
}

/** A small cluster of notes for section backgrounds. */
export function NoteCluster({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute select-none", className)}>
      <Note glyph="eighth" className="absolute h-10 w-10 text-burgundy-light/40" />
      <Note glyph="beamed" className="absolute left-14 top-10 h-8 w-8 text-foreground/20" />
      <Note glyph="quarter" className="absolute left-28 top-2 h-6 w-6 rotate-12 text-burgundy-light/25" />
    </div>
  );
}
