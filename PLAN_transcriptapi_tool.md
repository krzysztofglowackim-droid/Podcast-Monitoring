# Plan wdrożenia: narzędzie do pobierania transkryptów z YouTube przez TranscriptAPI

## Cel
Zbudować prostą aplikację, w której:
1. Użytkownik wkleja link do filmu YouTube.
2. Aplikacja pobiera transkrypt przez `transcriptapi.com`.
3. Wynik pojawia się jako nowy wiersz w tabeli.
4. Kolejne linki dodają kolejne wpisy, bez nadpisywania poprzednich.

## Krok po kroku

### 1) Ustalenie zakresu MVP
- Pola i kolumny minimum:
  - `YouTube URL`
  - `Video ID`
  - `Status` (np. pending/success/error)
  - `Language`
  - `Transcript` (lub skrót + podgląd)
  - `Added at`
- Ograniczenia:
  - Maksymalna długość URL,
  - Obsługa duplikatów (ten sam film drugi raz: blokować albo pozwolić),
  - Limit długości tekstu w tabeli (pełny tekst w modalu/szczegółach).

### 2) Wybór architektury
- **Frontend + Backend** (zalecane):
  - Frontend: formularz + tabela.
  - Backend: pośrednik do TranscriptAPI.
- Dlaczego backend:
  - Klucz API zostaje po stronie serwera (bezpiecznie),
  - Łatwiejsza kontrola błędów i limitów,
  - Możliwość logowania i cache.

### 3) Konfiguracja TranscriptAPI
- Załóż zmienną środowiskową, np. `TRANSCRIPT_API_KEY`.
- Sprawdź endpoint i format odpowiedzi na koncie TranscriptAPI.
- Ustal:
  - Jak przekazywany jest URL/ID filmu,
  - Jak wybierany jest język,
  - Jak wygląda payload transkryptu,
  - Jakie są kody błędów i limity.

### 4) Model danych
- Minimalny model rekordu transkryptu:
  - `id` (UUID)
  - `youtube_url`
  - `video_id`
  - `language`
  - `transcript_text`
  - `status`
  - `error_message`
  - `created_at`
- Na start możesz użyć pamięci (`in-memory`) lub SQLite.
- Produkcyjnie: PostgreSQL + indeks po `video_id`.

### 5) Endpoint backendowy
- Stwórz endpoint, np. `POST /api/transcripts`.
- Wejście: `{ youtubeUrl: string }`.
- Walidacja:
  - poprawny URL YouTube,
  - ekstrakcja `video_id`.
- Logika:
  1. ustaw status `pending`,
  2. wywołaj TranscriptAPI,
  3. zapisz `success` + transkrypt albo `error` + opis,
  4. zwróć gotowy rekord do frontu.

### 6) Endpoint listowania
- `GET /api/transcripts` zwraca tabelę (najnowsze pierwsze).
- Opcjonalnie paginacja i filtrowanie po statusie.

### 7) Interfejs użytkownika
- Formularz:
  - jedno pole na URL,
  - przycisk „Pobierz transkrypt”.
- Tabela:
  - kolumny z modelu,
  - długi tekst skracać (np. 200–300 znaków) + „Pokaż więcej”.
- UX:
  - loader podczas pobierania,
  - komunikaty błędów przy niepoprawnym URL/API fail.

### 8) Obsługa błędów i przypadków brzegowych
- Brak transkryptu dla filmu (np. film bez napisów).
- Film prywatny/ograniczony regionalnie.
- Przekroczony limit API.
- Timeout API.
- Zduplikowane żądanie tego samego linku.

### 9) Bezpieczeństwo
- Klucz API tylko po stronie serwera (`.env`).
- Rate limiting na endpoint `POST /api/transcripts`.
- Podstawowa ochrona przed spamem (np. prosty limit IP).
- Sanitizacja i walidacja wejścia.

### 10) Testy
- Unit testy:
  - parser URL YouTube → `video_id`,
  - mapowanie odpowiedzi TranscriptAPI.
- Integracyjne:
  - `POST /api/transcripts` sukces i błędy.
- E2E:
  - wpisanie linku i pojawienie się nowego wiersza w tabeli.

### 11) Monitoring i logi
- Loguj:
  - czas odpowiedzi API,
  - liczbę błędów,
  - statusy requestów.
- Dodaj prosty healthcheck (`GET /api/health`).

### 12) Rozszerzenia po MVP
- Eksport do TXT/CSV.
- Wybór języka transkryptu.
- Wyszukiwanie po treści transkryptów.
- Kolejka zadań (asynchroniczne pobieranie przy większym ruchu).

## Proponowany harmonogram (realny)
- Dzień 1: backend + integracja z TranscriptAPI + walidacje.
- Dzień 2: frontend formularz/tabela + obsługa błędów.
- Dzień 3: testy, dopracowanie UX, deploy i monitoring.

## Definicja ukończenia MVP (DoD)
- Można wkleić URL YouTube i dostać transkrypt w nowym wierszu tabeli.
- Kolejne URL-e dodają kolejne rekordy.
- Błędy są czytelnie pokazywane.
- Klucz API nie jest widoczny w frontendzie.
- Przechodzą testy podstawowe (unit + 1 scenariusz E2E).
