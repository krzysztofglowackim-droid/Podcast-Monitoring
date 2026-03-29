import fs from 'node:fs';
import path from 'node:path';

const DB_PATH = path.resolve('data', 'transcripts.json');

function ensureDbFile() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, '[]', 'utf8');
  }
}

function readAll() {
  ensureDbFile();
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeAll(items) {
  fs.writeFileSync(DB_PATH, JSON.stringify(items, null, 2), 'utf8');
}

export function listTranscripts() {
  return readAll().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function addTranscript(item) {
  const existing = readAll();
  existing.push(item);
  writeAll(existing);
}

export function updateTranscript(id, patch) {
  const existing = readAll();
  const next = existing.map((item) => (item.id === id ? { ...item, ...patch } : item));
  writeAll(next);
}
