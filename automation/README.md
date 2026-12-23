# Automatyzacje strony (n8n)

Alina aktualizuje stronę i przygotowuje posty na Instagram przez formularz n8n (login i hasło). Instrukcja dla niej jest w Google Docs („Panel strony – instrukcja dla Aliny”).

## Co tu jest

| Plik | Co robi |
|---|---|
| `n8n/panel-strony.json` | Formularz → gpt-5.1 zamienia opis na wpis PL/EN → podgląd → commit `data/content.json` do `main` → Vercel przebudowuje stronę. Opcja „Przygotować post na Instagram”: post po polsku, grafika z szablonu, pliki na Dysk i mailem. |
| `n8n/nocny-rebuild.json` | Codziennie o 03:00 wywołuje Vercel Deploy Hook, żeby minione wydarzenia przechodziły do Archiwum. |
| `ig-templates/post.html` | Szablon grafiki (post 1080×1350, relacja 1080×1920), renderowany przez Gotenberg. n8n pobiera go z `main`, więc zmiana tutaj od razu zmienia nowe posty. |

Eksporty są oczyszczone: `<N8N_HOST>`, `<EMAIL>`, `<VERCEL_DEPLOY_HOOK>`, `<DRIVE_FOLDER_ID>`, `<DATA_TABLE_ID>` i `<CREDENTIAL_ID>` trzeba uzupełnić po imporcie. Adres deploy hooka jest sekretem i nie trafia do repo.

## Ważne

- **Źródłem prawdy jest GitHub.** n8n commituje `data/content.json`, więc przed ręczną zmianą zrób `git pull`.
- **Cofnięcie zmiany Aliny:** link do commita jest w mailu z potwierdzeniem i w tabeli n8n `alina_changes`. Wystarczy `git revert <sha>` albo Revert w GitHubie.
- **Testy** rób na gałęzi `n8n-test`: w węźle Settings ustaw `branch` = `n8n-test` i `notify_to` na swój adres.
- **Gotenberg** działa na Railway (`gotenberg/gotenberg:8`, tylko sieć prywatna, usypia się bez ruchu). n8n woła `http://gotenberg.railway.internal:3000/forms/chromium/screenshot/html`.
- **Formularze n8n** usuwają z opisów style inline i większość tagów (zostają m.in. `div`, `p`, `h3`, `table`, `em`, `i`) oraz obrazki `data:`. Dlatego podglądy są stylowane przez custom CSS, a grafika w podglądzie jest tłem w CSS.
