// Shared contact logic used by the Vercel serverless function (api/contact.js)
// and the Vite dev middleware (vite.config.ts) so behavior matches in both.

import { Resend } from 'resend';

// Honeypot field name. Real users never see or fill this; automated bots do.
const HONEYPOT_FIELD = 'company';
const MAX_NAME = 120;
const MAX_EMAIL = 320;
const MAX_SUBJECT = 160;
const MAX_MESSAGE = 5000;

const MAX_ATTEMPTS = 5; // per window, per IP
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const STORE_LIMIT = 1000; // sweep expired entries when the store grows past this

// Best-effort in-memory rate limiter, keyed by client IP. A Vercel serverless
// instance may be recycled or shared among requests, so this throttles each
// running instance rather than guaranteeing a global cap — it still stops the
// obvious abuse (unbounded spam loops) without adding an external data store.
const attemptStore = new Map(); // key -> { count, resetAt }

export function checkContactRateLimit(ip) {
  const now = Date.now();
  const key = ip || 'unknown';

  const entry = attemptStore.get(key);
  if (!entry || entry.resetAt <= now) {
    attemptStore.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, retryAfter: 0 };
  }

  if (attemptStore.size >= STORE_LIMIT) {
    for (const [k, v] of attemptStore) {
      if (v.resetAt <= now) attemptStore.delete(k);
    }
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return { ok: false, retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }

  entry.count += 1;
  return { ok: true, retryAfter: 0 };
}

export function getClientIp(headers, socket = {}) {
  const forwarded = headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return socket.remoteAddress || '';
}

export function isHoneypotTriggered(body = {}) {
  const value = typeof body[HONEYPOT_FIELD] === 'string' ? body[HONEYPOT_FIELD].trim() : '';
  return value.length > 0;
}

export function validateContactPayload(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    body = {};
  }
  const trim = (value) => (typeof value === 'string' ? value.trim() : '');

  const data = {
    name: trim(body.name),
    email: trim(body.email),
    subject: trim(body.subject),
    message: trim(body.message),
  };

  const errors = [];
  if (!data.name) errors.push('Name is required.');
  else if (data.name.length > MAX_NAME) errors.push(`Name must be at most ${MAX_NAME} characters.`);

  if (!data.email) errors.push('Email is required.');
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Please provide a valid email address.');
  } else if (data.email.length > MAX_EMAIL) {
    errors.push(`Email must be at most ${MAX_EMAIL} characters.`);
  }

  if (data.subject && data.subject.length > MAX_SUBJECT) {
    errors.push(`Subject must be at most ${MAX_SUBJECT} characters.`);
  }

  if (!data.message) errors.push('Message is required.');
  else if (data.message.length < 10) errors.push('Message must be at least 10 characters.');
  else if (data.message.length > MAX_MESSAGE) {
    errors.push(`Message must be at most ${MAX_MESSAGE} characters.`);
  }

  return { data, errors };
}

function envValue(value) {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export async function sendContactEmail({ name, email, subject, message }, env = process.env) {
  const apiKey = envValue(env.RESEND_API_KEY);
  const from = envValue(env.CONTACT_FROM_EMAIL);
  const to = envValue(env.CONTACT_TO_EMAIL);

  if (!apiKey || !from || !to) {
    throw new Error('Contact email is not configured (RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL).');
  }

  const resend = new Resend(apiKey);
  const fullSubject = `[Portfolio] ${subject || 'New inquiry'} from ${name}`;
  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Subject: ${subject || 'N/A'}`,
    '',
    message,
  ].join('\n');
  const html = `
    <h2>New portfolio inquiry</h2>
    <p><strong>Name:</strong> ${escapeHtml(name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    <p><strong>Subject:</strong> ${escapeHtml(subject || 'N/A')}</p>
    <hr />
    <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
  `;

  const { data, error } = await resend.emails.send({
    from,
    to,
    reply_to: email,
    subject: fullSubject,
    text,
    html,
  });

  if (error) {
    throw new Error(`Resend API error: ${error.message}`);
  }

  await sendConfirmationEmail(resend, { from, name, email }, env).catch((err) => {
    console.error('Failed to send confirmation email:', err);
  });

  return data;
}

async function sendConfirmationEmail(resend, { from, name, email }, env = process.env) {
  const templateId = envValue(env.CONTACT_CONFIRM_TEMPLATE_ID);
  if (!templateId) return;

  const { error } = await resend.emails.send({
    from,
    to: email,
    subject: 'We received your message',
    template: {
      id: templateId,
      variables: { NAME: name },
    },
  });

  if (error) {
    throw new Error(`Resend API error (confirmation): ${error.message}`);
  }
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
