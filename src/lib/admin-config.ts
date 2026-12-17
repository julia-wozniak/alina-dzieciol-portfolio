import { formatEventDate } from "@/lib/event-calendar";

export type FieldType = "text" | "textarea" | "number" | "bool" | "date" | "time" | "url" | "file" | "select" | "work";
export type Field = { name: string; label: string; type: FieldType; accept?: string; options?: string[]; required?: boolean; half?: boolean;
  /** Suggestions offered while typing; any other text is still allowed. */
  suggestions?: string[];
  /** Value a new row starts with. */
  initial?: string;
  /** Optional English version, shown in a collapsed section of the form. */
  english?: boolean };
export type TableKey = "works" | "awards" | "events" | "recordings" | "gallery" | "documents";

const pub: Field = { name: "published", label: "Opublikowane", type: "bool", half: true };
const sort: Field = { name: "sort", label: "Kolejność", type: "number", half: true };

export const tables: Record<TableKey, { label: string; singular: string; display: (r: Record<string, unknown>) => string; sub?: (r: Record<string, unknown>) => string; fields: Field[] }> = {
  works: {
    label: "Utwory", singular: "utwór", display: (r) => String(r["title"]), sub: (r) => String(r["year"] ?? "—"),
    fields: [
      { name: "title", label: "Tytuł", type: "text", required: true, half: true },
      { name: "slug", label: "Adres (slug, np. pitch-machine)", type: "text", required: true, half: true },
      { name: "year", label: "Rok", type: "number", half: true },
      { name: "kind", label: "Rodzaj", type: "select", options: ["solowy", "kameralny", "elektroniczny", "elektroakustyczny", "wokalny", "orkiestrowy"], half: true },
      { name: "forces_pl", label: "Obsada (PL)", type: "text", half: true },
      { name: "forces_en", label: "Obsada (EN)", type: "text", half: true },
      { name: "duration", label: "Czas trwania", type: "text", half: true },
      { name: "performers", label: "Wykonawcy", type: "text", half: true },
      { name: "description_pl", label: "Opis (PL)", type: "textarea", half: true },
      { name: "description_en", label: "Opis (EN)", type: "textarea", half: true },
      { name: "premiere_pl", label: "Prawykonanie (PL)", type: "text", half: true },
      { name: "premiere_en", label: "Prawykonanie (EN)", type: "text", half: true },
      { name: "extra_pl", label: "Dodatkowe informacje (PL)", type: "textarea", half: true },
      { name: "extra_en", label: "Dodatkowe informacje (EN)", type: "textarea", half: true },
      { name: "image_url", label: "Zdjęcie", type: "file", accept: "image/*" },
      { name: "audio_url", label: "Audio (plik lub link SoundCloud/Spotify)", type: "file", accept: "audio/*" },
      { name: "video_url", label: "Wideo (link YouTube/Vimeo)", type: "text" },
      { name: "score_url", label: "Partytura PDF", type: "file", accept: "application/pdf" },
      { name: "featured", label: "Wyróżniony na stronie głównej", type: "bool", half: true }, pub, sort,
    ],
  },
  awards: {
    label: "Nagrody", singular: "nagrodę", display: (r) => String(r["title_pl"]), sub: (r) => String(r["year"]),
    fields: [
      { name: "year", label: "Rok", type: "number", required: true, half: true },
      { name: "highlight", label: "Wyróżniona (duży format)", type: "bool", half: true },
      { name: "title_pl", label: "Nazwa (PL)", type: "text", required: true, half: true },
      { name: "title_en", label: "Nazwa (EN)", type: "text", half: true },
      { name: "description_pl", label: "Konkurs / opis (PL)", type: "textarea", half: true },
      { name: "description_en", label: "Konkurs / opis (EN)", type: "textarea", half: true }, pub, sort,
    ],
  },
  events: {
    label: "Wydarzenia", singular: "wydarzenie", display: (r) => String(r["title_pl"]),
    sub: (r) => [formatEventDate(String(r["event_date"]), r["event_time"] as string | null, "pl"), r["city"]].filter(Boolean).join(" · "),
    // `archived` stays in the database but is not edited here: past and upcoming follow the date.
    fields: [
      { name: "title_pl", label: "Tytuł (PL)", type: "text", required: true },
      { name: "event_date", label: "Data", type: "date", required: true, half: true },
      { name: "event_time", label: "Godzina", type: "time", half: true },
      { name: "venue", label: "Miejsce", type: "text", half: true },
      { name: "city", label: "Miasto", type: "text", half: true },
      { name: "country", label: "Kraj", type: "text", half: true, initial: "Polska" },
      { name: "role_pl", label: "Charakter udziału (PL)", type: "text", half: true, suggestions: ["Muzyka", "Muzyka i wykonanie na żywo", "Prawykonanie", "Wykonanie utworu"] },
      { name: "ticket_url", label: "Link do biletów", type: "url", half: true },
      { name: "link", label: "Link do organizatora", type: "url", half: true },
      { name: "poster_url", label: "Plakat / zdjęcie", type: "file", accept: "image/*" },
      { name: "description_pl", label: "Opis (PL)", type: "textarea" },
      pub,
      { name: "title_en", label: "Tytuł (EN)", type: "text", english: true },
      { name: "role_en", label: "Charakter udziału (EN)", type: "text", english: true },
      { name: "description_en", label: "Opis (EN)", type: "textarea", english: true },
    ],
  },
  recordings: {
    label: "Nagrania", singular: "nagranie", display: (r) => String(r["title"]), sub: (r) => String(r["kind"]),
    fields: [
      { name: "title", label: "Tytuł", type: "text", required: true, half: true },
      { name: "kind", label: "Typ", type: "select", options: ["audio", "video"], required: true, half: true },
      { name: "performers", label: "Wykonawcy", type: "text", half: true },
      { name: "work_id", label: "Powiązany utwór", type: "work", half: true },
      { name: "embed_url", label: "Link (YouTube, Vimeo, SoundCloud, Spotify)", type: "text" },
      { name: "file_url", label: "Plik audio", type: "file", accept: "audio/*" },
      { name: "description_pl", label: "Opis (PL)", type: "textarea", half: true },
      { name: "description_en", label: "Opis (EN)", type: "textarea", half: true },
      { name: "featured", label: "Wyróżnione na stronie głównej", type: "bool", half: true }, pub, sort,
    ],
  },
  gallery: {
    label: "Galeria", singular: "zdjęcie", display: (r) => String(r["caption_pl"] || "Zdjęcie"), sub: (r) => String(r["category"]),
    fields: [
      { name: "image_url", label: "Zdjęcie", type: "file", accept: "image/*", required: true },
      { name: "caption_pl", label: "Podpis (PL)", type: "text", half: true },
      { name: "caption_en", label: "Podpis (EN)", type: "text", half: true },
      { name: "credit", label: "Autor zdjęcia", type: "text", half: true },
      { name: "category", label: "Kategoria", type: "select", options: ["portret", "koncert", "wydarzenie"], half: true }, pub, sort,
    ],
  },
  documents: {
    label: "Dokumenty", singular: "dokument", display: (r) => String(r["title_pl"]),
    fields: [
      { name: "title_pl", label: "Nazwa (PL), np. CV", type: "text", required: true, half: true },
      { name: "title_en", label: "Nazwa (EN)", type: "text", half: true },
      { name: "file_url", label: "Plik PDF", type: "file", accept: "application/pdf", required: true }, pub,
    ],
  },
};
export const isTable = (v: string): v is TableKey => v in tables;
