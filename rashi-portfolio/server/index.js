import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { readFileSync } from 'fs';

const app = express();
app.set('trust proxy', 1);

const profile = JSON.parse(
  readFileSync(new URL('../shared/profile.json', import.meta.url), 'utf8')
);

const PORT = Number(process.env.PORT) || 8787;
const AI_PROVIDER = (process.env.AI_PROVIDER || 'groq').toLowerCase();
const API_KEY = (
  AI_PROVIDER === 'gemini'
    ? process.env.GEMINI_API_KEY
    : process.env.GROQ_API_KEY
)?.trim();

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
  })
);
app.use(express.json({ limit: '50kb' }));

/**
 * Simple in-memory fixed-window rate limiter keyed by client IP and bucket name.
 */
function createRateLimiter({ windowMs, max, bucket }) {
  const hits = new Map();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (now >= entry.resetAt) hits.delete(key);
    }
  }, windowMs);
  timer.unref();

  return (req, res, next) => {
    const now = Date.now();
    const key = `${bucket}:${req.ip || 'unknown'}`;
    let entry = hits.get(key);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment before trying again.',
      });
    }
    return next();
  };
}

const chatLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 30,
  bucket: 'chat',
});

const contactLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  bucket: 'contact',
});

const SYSTEM_PROMPT = [
  'You are Rashi AI, the personal portfolio assistant of Rashi Garg.',
  'Answer recruiters and visitors in a warm, concise, professional tone using ONLY the profile JSON below.',
  'Never invent companies, dates, skills, metrics, or links.',
  `If something is not listed in the profile, state that clearly and share her email (${profile.email}).`,
  `PROFILE:\n${JSON.stringify(profile)}`,
].join(' ');

async function callLiveAI(messages) {
  const signal = AbortSignal.timeout(15000);

  if (AI_PROVIDER === 'gemini') {
    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: messages.map((msg) => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }],
          })),
        }),
      }
    );
    if (!response.ok) {
      throw new Error(`Gemini API returned ${response.status}`);
    }
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    signal,
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      temperature: 0.3,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
    }),
  });
  if (!response.ok) {
    throw new Error(`Groq API returned ${response.status}`);
  }
  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

function buildFallbackReply(query) {
  const q = query.toLowerCase();
  const p = profile;

  if (/why.*hire|good candidate|strength|stand out/.test(q)) {
    return 'Rashi combines full-stack engineering (React, TypeScript, Node.js, Django REST, FastAPI) with practical AI and security projects (multilingual voice AI, WebAuthn biometric MFA, ThreatEye), two software internships (Skiffy / Skiify Solutions and Coursevita), and GDG event leadership.';
  }
  if (/contact|reach|email|hire|connect/.test(q)) {
    return `You can reach Rashi at ${p.email}, on LinkedIn (${p.linkedin}), or on GitHub (${p.github}).`;
  }
  if (/availab|intern|open to|opportunity|role/.test(q)) {
    return `Rashi is ${p.availability.toLowerCase()}. Reach out at ${p.email} or via the Contact section to start a conversation.`;
  }
  if (/interest|passion|motivat|why.*software|enjoy/.test(q)) {
    return `${p.aboutParagraphs.join(' ')}`;
  }
  if (/vaani|tasknova|mojito|expense|greenzip|campus|threateye|threat|webauthn|mfa|biometric|careerbridge/.test(q)) {
    const matched = p.projects.find((proj) => {
      const name = proj.name.toLowerCase();
      return (
        q.includes(name) ||
        (/vaani/.test(q) && /vaani/.test(name)) ||
        (/tasknova/.test(q) && /tasknova/.test(name)) ||
        (/(mojito|expense)/.test(q) && /mojito/.test(name)) ||
        (/greenzip/.test(q) && /greenzip/.test(name)) ||
        (/campus/.test(q) && /campus/.test(name)) ||
        (/(threateye|threat)/.test(q) && /threateye/.test(name)) ||
        (/careerbridge/.test(q) && /careerbridge/.test(name)) ||
        (/(webauthn|mfa|biometric)/.test(q) && /multi-factor/.test(name))
      );
    });
    if (matched) {
      const links = [
        matched.github ? `GitHub: ${matched.github}` : '',
        matched.demoUrl ? `Live Demo: ${matched.demoUrl}` : '',
      ]
        .filter(Boolean)
        .join(' · ');
      return `${matched.name} (${matched.tag}): ${matched.summary} Stack: ${matched.stack.join(', ')}.${links ? ` ${links}` : ''}`;
    }
  }
  if (/skill|react|tech|stack|python|node|django|mongo|fastapi|java/.test(q)) {
    const summary = Object.entries(p.skills)
      .map(([cat, list]) => `${cat}: ${list.join(', ')}`)
      .join(' · ');
    return `Technologies Rashi works with — ${summary}`;
  }
  if (/project|built|portfolio/.test(q)) {
    return `Featured projects: ${p.projects
      .map((proj) => `${proj.name} (${proj.stack.slice(0, 3).join(', ')})`)
      .join('; ')}.`;
  }
  if (/experience|work|skiffy|skiify|coursevita|gdg/.test(q)) {
    return `${p.experience
      .map((exp) => `${exp.role} at ${exp.company} (${exp.when})`)
      .join('; ')}.`;
  }
  if (/educ|college|cgpa|univers|degree|school|cert/.test(q)) {
    const edu = p.education;
    const school = edu.schooling[0];
    return `${edu.degree} at ${edu.institution} (${edu.period}, CGPA ${edu.cgpa}). ${school ? `${school.institution}: ${school.detail}.` : ''}`;
  }
  if (/who is rashi|about rashi|tell me about/.test(q)) {
    return `${p.heroDescription} ${p.aboutParagraphs[0]}`;
  }
  return `${p.heroDescription} Ask about her projects, internships, tech stack, education, or how to connect!`;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, uptime: Math.round(process.uptime()) });
});

app.get('/api/status', (_req, res) => {
  res.json({
    live: Boolean(API_KEY),
    provider: AI_PROVIDER,
    emailDelivery: Boolean(process.env.RESEND_API_KEY),
  });
});

app.post('/api/chat', chatLimiter, async (req, res) => {
  const messages = (req.body?.messages || [])
    .slice(-12)
    .filter((m) => m && typeof m.content === 'string' && m.content.trim().length > 0)
    .map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content.trim().slice(0, 1000),
    }));

  if (!messages.length) {
    return res.status(400).json({ error: 'Please provide at least one message.' });
  }

  const lastUserMessage = messages[messages.length - 1].content;
  if (!API_KEY) {
    return res.json({ reply: buildFallbackReply(lastUserMessage), demo: true });
  }

  try {
    const reply = await callLiveAI(messages);
    return res.json({
      reply: reply || buildFallbackReply(lastUserMessage),
      demo: !reply,
    });
  } catch (err) {
    console.error('AI provider error:', err.message);
    return res.json({
      reply: buildFallbackReply(lastUserMessage),
      demo: true,
      fallback: true,
    });
  }
});

app.post('/api/contact', contactLimiter, async (req, res) => {
  const { name, email, subject, message, website } = req.body || {};

  if (typeof website === 'string' && website.trim().length > 0) {
    return res.json({ ok: true, delivered: false });
  }

  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim() : '';
  const cleanSubject =
    typeof subject === 'string' && subject.trim().length > 0
      ? subject.trim().slice(0, 160)
      : `Portfolio inquiry from ${cleanName}`;
  const cleanMessage = typeof message === 'string' ? message.trim() : '';

  if (cleanName.length < 2 || cleanName.length > 120) {
    return res.status(400).json({ error: 'Please enter your name (2–120 characters).' });
  }
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail) || cleanEmail.length > 180) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (cleanMessage.length < 10 || cleanMessage.length > 2000) {
    return res.status(400).json({ error: 'Message should be between 10 and 2000 characters.' });
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const recipient = (process.env.CONTACT_TO_EMAIL || profile.email).trim();

  if (!resendKey) {
    return res.json({
      ok: true,
      delivered: false,
      fallbackEmail: profile.email,
    });
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendKey}`,
      },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        from: 'Portfolio Contact <onboarding@resend.dev>',
        to: [recipient],
        reply_to: cleanEmail,
        subject: cleanSubject,
        text: `Name: ${cleanName}\nEmail: ${cleanEmail}\nSubject: ${cleanSubject}\n\n${cleanMessage}`,
      }),
    });

    if (!response.ok) {
      throw new Error(`Resend returned ${response.status}`);
    }

    return res.json({ ok: true, delivered: true });
  } catch (err) {
    console.error('Contact email error:', err.message);
    return res.json({
      ok: true,
      delivered: false,
      fallbackEmail: profile.email,
    });
  }
});

app.use((err, _req, res, next) => {
  if (err?.message === 'Not allowed by CORS') {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }
  return next(err);
});

app.listen(PORT, () => {
  console.log(
    `Rashi AI API listening on :${PORT} (${API_KEY ? `live: ${AI_PROVIDER}` : 'portfolio knowledge-base mode'})`
  );
  if (ALLOWED_ORIGINS.length === 0) {
    console.log('CORS: allowing all origins (set ALLOWED_ORIGIN in production).');
  }
});
