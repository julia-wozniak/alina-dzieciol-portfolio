/** Preserve CMS order and featured selection while showing up to three recordings. */
export function homeRecordings<T extends { featured: boolean }>(recordings: readonly T[]): T[] {
  const featured = recordings.filter((r) => r.featured);
  return (featured.length ? featured : recordings).slice(0, 3);
}