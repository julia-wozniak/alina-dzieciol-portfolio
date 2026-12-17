export type Lang = "pl" | "en";
export const langs: Lang[] = ["pl", "en"];
export const isLang = (v: string): v is Lang => v === "pl" || v === "en";

/** Picks `${field}_${lang}` from a row, falling back to the other language. */
export function tr(row: Record<string, unknown> | null | undefined, field: string, lang: Lang): string {
  if (!row) return "";
  const v = row[`${field}_${lang}`] as string | undefined;
  if (v) return v;
  return (row[`${field}_${lang === "pl" ? "en" : "pl"}`] as string | undefined) ?? "";
}

const dict = {
  pl: {
    nav: { home: "Start", about: "O artystce", works: "Utwory", awards: "Nagrody", events: "Wydarzenia", media: "Media", contact: "Kontakt" },
    role: "Kompozytorka", roleLong: "Kompozytorka · muzyka współczesna i elektronika", hasRecording: "▶ nagranie",
    teaching: "Pedagogika",
    menu: "Menu", close: "Zamknij", skip: "Przejdź do treści",
    noMatch: "Brak utworów dla wybranych filtrów", clearFilters: "Wyczyść filtry",
    lost: "Tej strony nie ma w partyturze.", backHome: "Wróć na stronę główną", failed: "Coś poszło nie tak.", retry: "Spróbuj ponownie",
    eventsAct: "Wydarzenia", comingUp: "Najbliższe", recently: "Ostatnio", allEvents: "Wszystkie wydarzenia", upcomingShort: "Nadchodzące",
    seeWorks: "Katalog utworów", listen: "Posłuchaj nagrań",
    intro: "Wprowadzenie", selectedWorks: "Wybrane kompozycje", achievements: "Najważniejsze osiągnięcia",
    recordings: "Wybrane nagrania", upcoming: "Nadchodzące wydarzenia", archive: "Archiwum",
    noEvents: "Informacje o kolejnych koncertach pojawią się wkrótce.",
    noArchive: "Archiwum wydarzeń jest w przygotowaniu.",
    noRecordings: "Nagrania zostaną dodane wkrótce.",
    all: "Wszystkie", year: "Rok", forces: "Obsada", kind: "Rodzaj", duration: "Czas trwania",
    premiere: "Prawykonanie", performers: "Wykonawcy", score: "Partytura (PDF)", back: "Wróć do katalogu",
    audio: "Audio", video: "Wideo", gallery: "Galeria", viewAll: "Zobacz wszystko",
    contactLead: "Zaproszenia na festiwale, zamówienia kompozytorskie i współpraca wykonawcza.",
    name: "Imię i nazwisko", email: "E-mail", message: "Wiadomość", send: "Wyślij", sending: "Wysyłanie…",
    sent: "Dziękuję, wiadomość została wysłana.", sendError: "Nie udało się wysłać wiadomości. Spróbuj ponownie.",
    invalidName: "Podaj imię i nazwisko.", invalidEmail: "Podaj poprawny adres e-mail.", invalidMessage: "Wiadomość musi mieć od 10 do 5000 znaków.",
    downloads: "Do pobrania", links: "Profile", emailSoon: "Adres e-mail zostanie wkrótce uzupełniony.",
    scholarship: "Stypendia", rights: "Wszelkie prawa zastrzeżone",
    cta: "Napisz do mnie", scoreAct: "Partytura", scoreCaption: "Notacja, instrumenty akustyczne i elektronika",
    scoreAlt: "Dekoracyjna partytura graficzna: nuty na pięciolinii stopniowo przechodzą w elektroniczny przebieg fali dźwiękowej.",
    kinds: { solowy: "Solowy", kameralny: "Kameralny", "elektroniczny": "Elektroniczny", "elektroakustyczny": "Elektroakustyczny", wokalny: "Wokalny", orkiestrowy: "Orkiestrowy" } as Record<string, string>,
    categories: { portret: "Portret", koncert: "Koncert", wydarzenie: "Wydarzenie" } as Record<string, string>,
    notFound: "Nie znaleziono utworu.",
  },
  en: {
    nav: { home: "Home", about: "About", works: "Works", awards: "Awards", events: "Events", media: "Media", contact: "Contact" },
    role: "Composer", roleLong: "Composer · contemporary and electronic music", hasRecording: "▶ recording",
    teaching: "Teaching",
    menu: "Menu", close: "Close", skip: "Skip to content",
    noMatch: "No works match these filters", clearFilters: "Clear filters",
    lost: "This page is not in the score.", backHome: "Back to the home page", failed: "Something went wrong.", retry: "Try again",
    eventsAct: "Events", comingUp: "Coming up", recently: "Recently", allEvents: "All events", upcomingShort: "Upcoming",
    seeWorks: "Catalogue of works", listen: "Listen",
    intro: "Introduction", selectedWorks: "Selected works", achievements: "Key achievements",
    recordings: "Selected recordings", upcoming: "Upcoming events", archive: "Archive",
    noEvents: "Details of upcoming concerts will be announced soon.",
    noArchive: "The events archive is being prepared.",
    noRecordings: "Recordings will be added soon.",
    all: "All", year: "Year", forces: "Instrumentation", kind: "Type", duration: "Duration",
    premiere: "Premiere", performers: "Performers", score: "Score (PDF)", back: "Back to catalogue",
    audio: "Audio", video: "Video", gallery: "Gallery", viewAll: "View all",
    contactLead: "Festival invitations, commissions and performance collaborations.",
    name: "Full name", email: "Email", message: "Message", send: "Send", sending: "Sending…",
    sent: "Thank you, your message has been sent.", sendError: "The message could not be sent. Please try again.",
    invalidName: "Please enter your name.", invalidEmail: "Please enter a valid email address.", invalidMessage: "Message must be 10 to 5000 characters.",
    downloads: "Downloads", links: "Profiles", emailSoon: "Email address coming soon.",
    scholarship: "Scholarships", rights: "All rights reserved",
    cta: "Get in touch", scoreAct: "Score", scoreCaption: "Notation, acoustic instruments and electronics",
    scoreAlt: "Decorative graphic score: notes on a staff gradually turn into an electronic sound waveform.",
    kinds: { solowy: "Solo", kameralny: "Chamber", "elektroniczny": "Electronic", "elektroakustyczny": "Electroacoustic", wokalny: "Vocal", orkiestrowy: "Orchestral" } as Record<string, string>,
    categories: { portret: "Portrait", koncert: "Concert", wydarzenie: "Event" } as Record<string, string>,
    notFound: "Work not found.",
  },
};
export const t = (lang: Lang) => dict[lang];
