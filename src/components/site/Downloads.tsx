import { tr, t, type Lang } from "@/lib/i18n";
import type { Content } from "@/lib/queries";

/** Published documents (CV, programme notes) as a short download list; renders nothing when there are none. */
export function Downloads({ documents, lang, className }: { documents: Content["documents"]; lang: Lang; className?: string }) {
  if (documents.length === 0) return null;
  return (
    <div className={className}>
      <div className="label">{t(lang).downloads}</div>
      <ul className="mt-1">
        {documents.map((doc) => <li key={doc.id}><a href={doc.file_url} target="_blank" rel="noreferrer" className="link-action">{tr(doc, "title", lang)} ↓</a></li>)}
      </ul>
    </div>
  );
}
