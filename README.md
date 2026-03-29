# YouTube Transcript Table Tool (TranscriptAPI)

Prosty projekt: wklejasz link YouTube, a aplikacja pobiera transkrypt z TranscriptAPI i dopisuje rekord do tabeli.

## 1) Instalacja

```bash
npm install
cp .env.example .env
```

Uzupełnij `.env` kluczem `TRANSCRIPT_API_KEY`.

## 2) Uruchomienie

```bash
npm run dev
```

Aplikacja będzie dostępna pod `http://localhost:3000`.

## 3) Jak działa

- Frontend (`public/`): formularz + tabela.
- Backend (`src/server.js`):
  - `POST /api/transcripts` – waliduje URL YouTube, wywołuje TranscriptAPI, zapisuje status (`pending/success/error`).
  - `GET /api/transcripts` – zwraca listę rekordów do tabeli.
  - `GET /api/health` – prosty healthcheck.
- Dane trzymane są lokalnie w `data/transcripts.json`.

## 4) Uwaga o TranscriptAPI

Różne konta/plany mogą mieć inny endpoint lub format payloadu. Dlatego:
- endpoint ustawiasz przez `TRANSCRIPT_API_BASE_URL`,
- backend mapuje kilka najczęstszych pól odpowiedzi (`transcriptText`, `transcript`, `text`).

Jeśli Twoje API ma inny format, dostosuj mapowanie w `src/server.js`.
