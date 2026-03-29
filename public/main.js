const form = document.querySelector('#transcript-form');
const input = document.querySelector('#youtube-url');
const body = document.querySelector('#transcripts-body');
const message = document.querySelector('#message');

function shortText(text, limit = 280) {
  if (!text) return '—';
  return text.length > limit ? `${text.slice(0, limit)}…` : text;
}

function renderRows(items) {
  body.innerHTML = '';
  items.forEach((item) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${new Date(item.createdAt).toLocaleString('pl-PL')}</td>
      <td>${item.videoId}</td>
      <td><span class="status ${item.status}">${item.status}</span></td>
      <td>${item.language || '—'}</td>
      <td title="${(item.transcriptText || item.errorMessage || '').replaceAll('"', '&quot;')}">${shortText(item.transcriptText || item.errorMessage)}</td>
    `;
    body.appendChild(row);
  });
}

async function loadItems() {
  const res = await fetch('/api/transcripts');
  const data = await res.json();
  renderRows(data.items || []);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  message.textContent = 'Pobieram transkrypt...';

  try {
    const res = await fetch('/api/transcripts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ youtubeUrl: input.value })
    });

    const data = await res.json();

    if (!res.ok) {
      message.textContent = `Błąd: ${data.error || 'Nieznany błąd'}`;
      await loadItems();
      return;
    }

    message.textContent = 'Gotowe! Dodano transkrypt do tabeli.';
    form.reset();
    await loadItems();
  } catch {
    message.textContent = 'Błąd sieci. Spróbuj ponownie.';
  }
});

loadItems();
