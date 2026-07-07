const API_BASE = '/api';
const DEFAULT_TIMEOUT_MS = 30_000;

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWithRetry(url, options, retries = 2, backoffMs = 400, timeoutMs = DEFAULT_TIMEOUT_MS) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetchWithTimeout(url, options, timeoutMs);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      lastErr = err;
      const isNetworkError = err.name === 'AbortError'
        || err.message === 'Failed to fetch'
        || /ECONNRESET|network|fetch|abort/i.test(err.message);
      if (attempt < retries && isNetworkError) {
        await new Promise(r => setTimeout(r, backoffMs * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

export class AIService {
  static async chat({ characterId, history, playerMessage, context }) {
    try {
      return await fetchWithRetry(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ characterId, history, playerMessage, context }),
      });
    } catch (err) {
      console.warn('[AIService] chat failed:', err.message);
      return {
        characterId,
        text: 'Sorry, ich kann dir gerade nicht antworten. (Backend nicht erreichbar)',
        questComplete: false,
        error: err.message,
      };
    }
  }

  static async scoreText({ text, context }) {
    try {
      return await fetchWithRetry(`${API_BASE}/score-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, context }),
      });
    } catch (err) {
      console.warn('[AIService] score-text failed:', err.message);
      return { score: 0, reasoning: 'Backend nicht erreichbar', error: err.message };
    }
  }

  static async generateLine({ characterId, prompt, context }) {
    try {
      return await fetchWithRetry(`${API_BASE}/generate-line`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ characterId, prompt, context }),
      });
    } catch (err) {
      console.warn('[AIService] generate-line failed:', err.message);
      return { characterId, text: '...' };
    }
  }

  static async healthCheck() {
    try {
      const res = await fetch(`${API_BASE}/health`);
      if (!res.ok) return { ok: false };
      return await res.json();
    } catch {
      return { ok: false };
    }
  }
}
