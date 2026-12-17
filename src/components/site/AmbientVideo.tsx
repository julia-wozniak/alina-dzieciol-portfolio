import { useEffect, useRef, useState } from "react";
import { AMBIENT_VIDEO } from "@/lib/media-config";
import { cn } from "@/lib/utils";

const SEAM = 1.25; // seconds before the end at which the 0.9 s fade to the poster starts (timeupdate can lag ~0.35 s)

/**
 * Decorative ambient loop. The poster (the first frame) always sits underneath; the video is
 * mounted only on wide screens without reduced motion, plays only while in view, and fades to
 * the poster around the loop point so the seam never shows.
 */
export function AmbientVideo({ className }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [veiled, setVeiled] = useState(true);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setActive(wide.matches && !calm.matches);
    update();
    wide.addEventListener("change", update);
    calm.addEventListener("change", update);
    return () => { wide.removeEventListener("change", update); calm.removeEventListener("change", update); };
  }, []);

  useEffect(() => {
    const v = ref.current;
    const el = box.current;
    if (!active || !v || !el) return;
    const onTime = () => {
      const d = v.duration;
      setVeiled(!Number.isFinite(d) || v.currentTime <= 0 || v.currentTime > d - SEAM);
    };
    v.addEventListener("timeupdate", onTime);
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.15 });
    io.observe(el);
    return () => { io.disconnect(); v.removeEventListener("timeupdate", onTime); v.pause(); setVeiled(true); };
  }, [active]);

  return (
    <div ref={box} aria-hidden className={cn("relative h-full w-full overflow-hidden", className)}>
      <img src={AMBIENT_VIDEO.poster} width={AMBIENT_VIDEO.width} height={AMBIENT_VIDEO.height} alt="" loading="lazy" decoding="async"
        className="absolute inset-0 h-full w-full object-cover" />
      {active && (
        <video ref={ref} muted playsInline loop preload="none" poster={AMBIENT_VIDEO.poster} tabIndex={-1}
          disablePictureInPicture data-ambient-video
          className={cn("absolute inset-0 h-full w-full object-cover transition-opacity ease-linear", veiled ? "opacity-0 duration-[900ms]" : "opacity-100 duration-[500ms]")}>
          <source src={AMBIENT_VIDEO.src} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
