import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import { PERSONAS, buildSystemPrompt } from './personas.js';

const app = express();
const PORT = process.env.PORT || 3001;
const MODEL = process.env.MODEL || 'gpt-4o-mini';

if (!process.env.OPENAI_API_KEY) {
  console.error('[server] Missing OPENAI_API_KEY in .env — set it and restart.');
  process.exit(1);
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(cors());
app.use(express.json({ limit: '256kb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, model: MODEL });
});

app.post('/api/chat', async (req, res) => {
  try {
    const {
      characterId,
      history = [],
      playerMessage,
      context = {},
    } = req.body || {};

    if (!characterId || !PERSONAS[characterId]) {
      return res.status(400).json({ error: `Unknown characterId: ${characterId}` });
    }
    if (typeof playerMessage !== 'string' || !playerMessage.trim()) {
      return res.status(400).json({ error: 'playerMessage required' });
    }

    const systemPrompt = buildSystemPrompt(characterId, context);

    const cleanHistory = Array.isArray(history)
      ? history.slice(-20).map(m => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: String(m.content ?? '').slice(0, 2000),
        }))
      : [];

    const messages = [
      { role: 'system', content: systemPrompt },
      ...cleanHistory,
      { role: 'user', content: playerMessage.slice(0, 2000) },
    ];

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages,
      temperature: 0.9,
      max_tokens: 300,
      response_format: { type: 'json_object' },
    });

    const raw = completion.choices?.[0]?.message?.content?.trim() || '{}';
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = { text: raw, vibeScore: 0, vibeReason: 'parse_error', conversationDone: false };
    }

    const text = typeof parsed.text === 'string' ? parsed.text.trim() : '';
    const vibeScore = clampInt(parsed.vibeScore, -20, 20);
    const vibeReason = typeof parsed.vibeReason === 'string' ? parsed.vibeReason.slice(0, 200) : '';
    const conversationDone = !!parsed.conversationDone;

    res.json({
      characterId,
      text,
      vibeScore,
      vibeReason,
      conversationDone,
      // Legacy alias — older client code reads questComplete
      questComplete: conversationDone,
      usage: completion.usage,
    });
  } catch (err) {
    console.error('[server] /api/chat error:', err.message);
    res.status(500).json({ error: 'AI-Service nicht erreichbar', detail: err.message });
  }
});

function clampInt(n, lo, hi) {
  const v = parseInt(n, 10);
  if (Number.isNaN(v)) return 0;
  return Math.max(lo, Math.min(hi, v));
}

app.post('/api/score-text', async (req, res) => {
  try {
    const { text, context = {} } = req.body || {};
    if (typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'text required' });
    }

    const {
      taskType = 'ticket_reply',
      ticketContext = '',
      reporterName = 'Kunde',
      playerName = 'Lehrling',
      rubric = 'Bewerte Höflichkeit, Professionalität, Klarheit, und ob das Problem tatsächlich adressiert wird.',
      maxScore = 20,
    } = context;

    const systemPrompt = `Du bist ein IT-Team-Lead bei der Aargauischen Kantonalbank (AKB) und bewertest Support-Antworten die ein Informatik-Lehrling geschrieben hat.

BEWERTUNGS-KONTEXT:
- Lehrling: ${playerName}
- Reporter (Empfänger der Antwort): ${reporterName}
- Ursprüngliches Ticket / Problem: ${ticketContext}
- Aufgaben-Typ: ${taskType}

BEWERTUNGS-KRITERIEN:
${rubric}

Zusätzlich immer bewerten:
- Anrede korrekt (Hallo/Guten Tag ${reporterName})
- Grussformel am Ende (Freundliche Grüsse ${playerName} o.ä.)
- Ton: professionell, freundlich, angemessen für Bankumfeld
- Verständlichkeit
- Rechtschreibung/Grammatik (leichte Fehler ok, viele Fehler ziehen ab)
- Bei Beleidigungen oder komplettem Blödsinn: harte Minus-Bewertung

Punkte-Skala: -${maxScore} bis +${maxScore}
- +${maxScore}: exzellent, hätte man selbst nicht besser schreiben können
- +${Math.floor(maxScore * 0.6)} bis +${maxScore - 3}: gut, professionell, adressiert das Problem
- 0 bis +${Math.floor(maxScore * 0.5)}: okay, verbesserungsfähig
- -3 bis -${Math.floor(maxScore * 0.5)}: mangelhaft (unhöflich, unklar, oder Problem nicht adressiert)
- -${Math.floor(maxScore * 0.6)} bis -${maxScore}: sehr schlecht, unprofessionell, beleidigend oder komplett falsch

WICHTIG: Sei ehrlich und streng, aber fair. Wenn der Lehrling sich Mühe gegeben hat, würdige das. Wenn er faul war, sag es.

ANTWORTE IMMER ALS VALIDES JSON, NICHTS ANDERES:
{
  "score": ganze Zahl von -${maxScore} bis +${maxScore},
  "reasoning": "kurze deutsche Begründung (max 25 Wörter) — was war gut/schlecht"
}`;

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Die Antwort des Lehrlings lautet:\n\n"""\n${text.slice(0, 3000)}\n"""` },
      ],
      temperature: 0.4,
      max_tokens: 250,
      response_format: { type: 'json_object' },
    });

    const raw = completion.choices?.[0]?.message?.content?.trim() || '{}';
    let parsed;
    try { parsed = JSON.parse(raw); } catch { parsed = { score: 0, reasoning: 'parse_error' }; }
    const score = clampInt(parsed.score, -maxScore, maxScore);
    const reasoning = typeof parsed.reasoning === 'string' ? parsed.reasoning.slice(0, 300) : '';

    res.json({ score, reasoning, usage: completion.usage });
  } catch (err) {
    console.error('[server] /api/score-text error:', err.message);
    res.status(500).json({ error: 'AI-Service nicht erreichbar', detail: err.message });
  }
});

app.post('/api/generate-line', async (req, res) => {
  try {
    const { characterId, prompt, context = {} } = req.body || {};
    if (!characterId || !PERSONAS[characterId]) {
      return res.status(400).json({ error: `Unknown characterId: ${characterId}` });
    }

    const systemPrompt = buildSystemPrompt(characterId, context);
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Generiere eine kurze, natürliche Chat-Nachricht: ${prompt || 'sag hallo'}` },
    ];

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages,
      temperature: 0.9,
      max_tokens: 120,
    });

    const text = completion.choices?.[0]?.message?.content?.trim() || '...';
    res.json({ characterId, text });
  } catch (err) {
    console.error('[server] /api/generate-line error:', err.message);
    res.status(500).json({ error: 'AI-Service nicht erreichbar' });
  }
});

app.listen(PORT, () => {
  console.log(`[server] AKB game backend on http://localhost:${PORT} using ${MODEL}`);
});
