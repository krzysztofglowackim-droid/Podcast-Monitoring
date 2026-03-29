import express from 'express';
import crypto from 'node:crypto';
import { addTranscript, listTranscripts, updateTranscript } from './store.js';
import { extractVideoId } from './youtube.js';

const app = express();
const PORT = process.env.PORT || 3000;
const TRANSCRIPT_API_KEY = process.env.TRANSCRIPT_API_KEY;
const TRANSCRIPT_API_BASE_URL =
  process.env.TRANSCRIPT_API_BASE_URL || 'https://api.transcriptapi.com/v1/transcripts';

app.use(express.json());
app.use(express.static('public'));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'podcast-monitoring', now: new Date().toISOString() });
});

app.get('/api/transcripts', (_req, res) => {
  res.json({ items: listTranscripts() });
});

app.post('/api/transcripts', async (req, res) => {
  const youtubeUrl = req.body?.youtubeUrl?.trim();

  if (!youtubeUrl) {
    return res.status(400).json({ error: 'youtubeUrl is required.' });
  }

  const videoId = extractVideoId(youtubeUrl);
  if (!videoId) {
    return res.status(400).json({ error: 'Invalid YouTube URL. Provide a valid watch, short, or youtu.be link.' });
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  addTranscript({
    id,
    youtubeUrl,
    videoId,
    status: 'pending',
    language: null,
    transcriptText: null,
    errorMessage: null,
    createdAt
  });

  if (!TRANSCRIPT_API_KEY) {
    const errorMessage = 'TRANSCRIPT_API_KEY missing on server.';
    updateTranscript(id, { status: 'error', errorMessage });
    return res.status(500).json({ error: errorMessage });
  }

  try {
    const apiResponse = await fetch(TRANSCRIPT_API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${TRANSCRIPT_API_KEY}`
      },
      body: JSON.stringify({ youtubeUrl, videoId })
    });

    const payload = await apiResponse.json().catch(() => ({}));

    if (!apiResponse.ok) {
      const errorMessage = payload?.error || `Transcript API error: HTTP ${apiResponse.status}`;
      updateTranscript(id, { status: 'error', errorMessage });
      return res.status(502).json({ error: errorMessage });
    }

    const transcriptText =
      payload?.transcriptText || payload?.transcript || payload?.text || JSON.stringify(payload);
    const language = payload?.language || payload?.lang || 'unknown';

    updateTranscript(id, {
      status: 'success',
      transcriptText,
      language,
      errorMessage: null
    });

    const current = listTranscripts().find((item) => item.id === id);
    return res.status(201).json({ item: current });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error while fetching transcript.';
    updateTranscript(id, { status: 'error', errorMessage });
    return res.status(502).json({ error: errorMessage });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
