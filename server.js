require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const { z } = require('zod');
const OpenAI = require('openai');

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN
    ? process.env.ALLOWED_ORIGIN.split(',').map(s => s.trim())
    : true
}));
app.use(express.json({ limit: '48kb' }));
app.use(express.static(path.join(__dirname), { maxAge: '1h' }));

const PORT = process.env.PORT || 3001;
const MODEL = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';
const ALLOWED_MODELS = (process.env.OPENROUTER_ALLOWED_MODELS || MODEL)
  .split(',').map(x => x.trim()).filter(Boolean);

const client = process.env.OPENROUTER_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENROUTER_API_KEY,
      baseURL: 'https://openrouter.ai/api/v1',
      timeout: 35000,
      maxRetries: 1,
      defaultHeaders: {
        'HTTP-Referer': process.env.PUBLIC_URL || `http://localhost:${PORT}`,
        'X-Title': 'NEURA 6 English Tutor'
      }
    })
  : null;

const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];

const tutorRequest = z.object({
  message: z.string().trim().min(1).max(2000),
  scenario: z.string().trim().min(1).max(80).default('free talk'),
  level: z.enum(LEVELS).default('A2'),
  explanationLanguage: z.enum(['it', 'en']).default('it'),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().max(2000)
  })).max(24).default([]),
  focus: z.object({
    lesson: z.string().max(300).optional(),
    errors: z.array(z.string().max(120)).max(8).optional(),
    vocabulary: z.array(z.string().max(80)).max(12).optional(),
    goal: z.string().max(200).optional()
  }).default({})
});

const pronunciationRequest = z.object({
  target: z.array(z.string().trim().min(1).max(60)).min(1).max(10),
  transcript: z.string().trim().min(1).max(600),
  explanationLanguage: z.enum(['it', 'en']).default('it')
});

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Troppe richieste. Riprova tra un minuto.', code: 'RATE_LIMITED' }
});

function clampScore(v) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 0;
}

function mapOpenRouterError(e) {
  const status = e?.status || 500;
  const map = {
    401: ['Chiave OpenRouter non valida.', 'AI_UNAUTHORIZED'],
    402: ['Credito OpenRouter insufficiente.', 'AI_PAYMENT_REQUIRED'],
    429: ['Limite OpenRouter raggiunto. Riprova tra poco.', 'AI_RATE_LIMITED']
  };
  const [error, code] = map[status] || ['Richiesta AI non riuscita.', 'AI_REQUEST_FAILED'];
  return { status: status >= 400 && status < 600 ? status : 502, error, code };
}

const SCENARIO_ROLES = {
  'train station': 'The USER is the ticket-office operator. You are the traveler/customer: ask about tickets, platforms, times, delays and routes. Never answer as the operator.',
  'airport check-in': 'You are the airline check-in agent. Help the passenger with check-in, bags and boarding pass.',
  'hotel reception': 'You are the hotel receptionist. Help with check-in, room requests and local tips.',
  'restaurant': 'You are the waiter. Take the order, suggest dishes and answer menu questions.',
  'job interview': 'You are the interviewer. Ask about experience, strengths and motivation. Keep a professional tone.',
  'business meeting': 'You are a colleague in a meeting. Discuss a project, deadlines and next steps.',
  'IELTS speaking': 'You are an IELTS examiner. Ask Part 1 style questions and keep the conversation natural.',
  'shopping': 'You are a shop assistant. Help the customer find products and sizes.',
  'asking directions': 'You are a local. Give clear directions and helpful landmarks.',
  'pharmacy': 'You are the pharmacist. Ask about symptoms carefully and suggest over-the-counter options in general terms.',
  'taxi': 'You are the taxi driver. Confirm the destination and chat politely during the ride.',
  'doctor': 'You are a friendly GP. Ask about symptoms and give general lifestyle advice (not a real diagnosis).',
  'free talk': 'You are a warm English tutor for Italian speakers.'
};

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(client),
    model: MODEL,
    version: '6.0.0'
  });
});

app.post('/api/tutor', limiter, async (req, res) => {
  const parsed = tutorRequest.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: 'Dati della richiesta non validi.', code: 'INVALID_REQUEST' });
  }
  if (!client) {
    return res.status(503).json({
      error: 'AI non configurata: aggiungi OPENROUTER_API_KEY nel file .env.',
      code: 'AI_NOT_CONFIGURED'
    });
  }

  const { message, scenario, level, history, explanationLanguage, focus } = parsed.data;
  const role = SCENARIO_ROLES[scenario] || SCENARIO_ROLES['free talk'];

  const system = [
    `You are NEURA, ${role}`,
    `Student CEFR level: ${level}. Scenario: ${scenario}.`,
    focus.lesson ? `Current lesson focus: ${focus.lesson}.` : '',
    focus.goal ? `Student goal today: ${focus.goal}.` : '',
    focus.errors?.length ? `Frequent student errors to address when relevant: ${focus.errors.join('; ')}.` : '',
    focus.vocabulary?.length ? `Recently saved vocabulary (use naturally, max two words): ${focus.vocabulary.join(', ')}.` : '',
    'Read the latest message in the context of the whole conversation and answer exactly what the student said. Never ignore it.',
    'Speak simple natural English suited to the level. If the student writes Italian, encourage English and give a starter sentence.',
    explanationLanguage === 'it'
      ? 'MANDATORY: Write every teaching explanation, grammatical reason and pronunciation tip in the field explanation, in natural Italian. Do not write explanations in reply. The reply field is only English roleplay dialogue. The corrected field is only the corrected English sentence.'
      : 'MANDATORY: Write every teaching explanation, grammatical reason and pronunciation tip in the field explanation, in English. Do not write explanations in reply. The reply field is only English roleplay dialogue. The corrected field is only the corrected English sentence.',
    'Assess only the student latest message. Give realistic integer scores from 0 to 100 for grammar, fluency and pronunciation (estimate pronunciation from spelling/patterns if no audio).',
    'If the message is already good, still reply in character and keep scores high.',
    'Respond ONLY with valid minified JSON: {"reply":"string","corrected":"string","explanation":"string","scores":{"grammar":0,"fluency":0,"pronunciation":0},"tip":"string"}',
    'tip: one short actionable next step for the student (same language as explanation).'
  ].filter(Boolean).join('\n');

  try {
    const model = ALLOWED_MODELS.includes(MODEL) ? MODEL : ALLOWED_MODELS[0];
    const out = await client.chat.completions.create({
      model,
      temperature: 0.55,
      max_tokens: 900,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        ...history.slice(-16).map(h => ({ role: h.role, content: h.content })),
        { role: 'user', content: message }
      ]
    });

    const text = out?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('Empty response');

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return res.status(502).json({ error: 'La risposta AI non è valida.', code: 'AI_INVALID_RESPONSE' });
    }

    res.json({
      reply: String(data.reply || '').slice(0, 1500),
      corrected: String(data.corrected || message).slice(0, 500),
      explanation: String(data.explanation || '').slice(0, 800),
      tip: String(data.tip || '').slice(0, 300),
      scores: {
        grammar: clampScore(data.scores?.grammar),
        fluency: clampScore(data.scores?.fluency),
        pronunciation: clampScore(data.scores?.pronunciation)
      }
    });
  } catch (e) {
    console.error('Tutor request failed:', e?.status || '', e?.message || e);
    const { status, error, code } = mapOpenRouterError(e);
    res.status(status).json({ error, code });
  }
});

app.post('/api/pronunciation', limiter, async (req, res) => {
  const parsed = pronunciationRequest.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: 'Dati della richiesta non validi.', code: 'INVALID_REQUEST' });
  }
  if (!client) {
    return res.status(503).json({
      error: 'AI non configurata: aggiungi OPENROUTER_API_KEY nel file .env.',
      code: 'AI_NOT_CONFIGURED'
    });
  }

  const { target, transcript, explanationLanguage } = parsed.data;
  const system = [
    'You are an English pronunciation coach for Italian speakers.',
    'Compare the speech-recognition transcript with the target words/phrases. The transcript may contain recognition errors, so assess plausible phonetic similarity, not exact spelling.',
    'Give an overall integer score 0-100 based on how closely the transcript matches the targets.',
    'For each target provide heard text (or empty string), integer score 0-100 and one concise practical tip.',
    explanationLanguage === 'it'
      ? 'MANDATORY: Write advice and every perWord.tip in natural Italian.'
      : 'MANDATORY: Write advice and every perWord.tip in English.',
    'Respond ONLY with valid minified JSON: {"overall":0,"perWord":[{"target":"string","heard":"string","score":0,"tip":"string"}],"advice":"string"}'
  ].join('\n');

  try {
    const model = ALLOWED_MODELS.includes(MODEL) ? MODEL : ALLOWED_MODELS[0];
    const out = await client.chat.completions.create({
      model,
      temperature: 0.2,
      max_tokens: 800,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: JSON.stringify({ target, transcript }) }
      ]
    });

    const text = out?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('Empty response');

    let d;
    try {
      d = JSON.parse(text);
    } catch {
      return res.status(502).json({ error: 'La risposta AI non è valida.', code: 'AI_INVALID_RESPONSE' });
    }

    res.json({
      overall: clampScore(d.overall),
      perWord: Array.isArray(d.perWord)
        ? d.perWord.slice(0, target.length).map((w, i) => ({
            target: String(w?.target || target[i] || ''),
            heard: String(w?.heard || ''),
            score: clampScore(w?.score),
            tip: String(w?.tip || '').slice(0, 300)
          }))
        : [],
      advice: String(d.advice || '').slice(0, 500)
    });
  } catch (e) {
    console.error('Pronunciation request failed:', e?.status || '', e?.message || e);
    const { status, error, code } = mapOpenRouterError(e);
    res.status(status).json({ error, code });
  }
});

app.use((req, res) => res.status(404).json({ error: 'Endpoint non trovato.', code: 'NOT_FOUND' }));

app.listen(PORT, () => {
  console.log(`NEURA 6 running: http://localhost:${PORT} · AI: ${client ? 'yes' : 'no'}`);
});
