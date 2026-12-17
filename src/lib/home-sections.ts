import type { Lang } from "./i18n";
import { t } from "./i18n";

/** Acts of the home page, in scroll order. Ids are the section element ids. */
export const homeActs = [
  { id: "preludio", tempo: "Preludio" },
  { id: "andante", tempo: "Andante" },
  { id: "con-moto", tempo: "Con moto" },
  { id: "cantabile", tempo: "Cantabile" },
  { id: "notturno", tempo: "Notturno" },
  { id: "maestoso", tempo: "Maestoso" },
  { id: "allegretto", tempo: "Allegretto" },
  { id: "coda", tempo: "Coda" },
] as const;

export type ActId = (typeof homeActs)[number]["id"];

export function actName(id: ActId, lang: Lang): string {
  const d = t(lang);
  const names: Record<ActId, string> = {
    preludio: d.nav.home, andante: d.intro, "con-moto": d.scoreAct, cantabile: d.selectedWorks,
    maestoso: d.achievements, notturno: d.recordings, allegretto: d.eventsAct, coda: d.nav.contact,
  };
  return names[id];
}
