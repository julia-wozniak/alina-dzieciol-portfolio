import scoreL from "@/assets/score-macro-1536.webp";
import scoreS from "@/assets/score-macro-800.webp";
import studioL from "@/assets/studio-1536.webp";
import studioS from "@/assets/studio-800.webp";
import standL from "@/assets/stand-stage-1024.webp";
import standS from "@/assets/stand-stage-640.webp";

/** Decorative photographs (contemporary only: no people, no text, no handwriting or vintage props), each in two widths. */
export type Photo = { src: string; srcSet: string; width: number; height: number };
const photo = (large: string, lw: number, small: string, sw: number, height: number): Photo =>
  ({ src: large, srcSet: `${small} ${sw}w, ${large} ${lw}w`, width: lw, height });

export const scoreMacro = photo(scoreL, 1536, scoreS, 800, 1024);
export const studio = photo(studioL, 1536, studioS, 800, 1024);
export const standStage = photo(standL, 1024, standS, 640, 1536);
