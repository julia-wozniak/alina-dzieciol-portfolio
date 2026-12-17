import type { Lang } from "./i18n";

/** "1 utwór", "3 utwory", "11 utworów" / "1 work", "11 works". */
export function worksCount(n: number, lang: Lang): string {
  if (lang === "en") return `${n} ${n === 1 ? "work" : "works"}`;
  const few = n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14);
  return `${n} ${n === 1 ? "utwór" : few ? "utwory" : "utworów"}`;
}
