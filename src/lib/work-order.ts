export function newestWorksFirst<T extends { year: number | null }>(works: readonly T[]): T[] {
  return [...works].sort((a, b) => (b.year ?? -Infinity) - (a.year ?? -Infinity));
}