import type { Photo } from "@/lib/photos";

/** Decorative photo layer: lazy, hidden from assistive tech, sized by its parent. */
export function Backdrop({ photo, sizes, className }: { photo: Photo; sizes: string; className?: string }) {
  return (
    <img src={photo.src} srcSet={photo.srcSet} sizes={sizes} width={photo.width} height={photo.height}
      alt="" aria-hidden loading="lazy" decoding="async" className={"h-full w-full object-cover " + (className ?? "")} />
  );
}
