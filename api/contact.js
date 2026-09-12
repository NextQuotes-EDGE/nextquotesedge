// Vercel serverless function: contact form submission -> Resend email

import {
  validateContactPayload,
  sendContactEmail,
  checkContactRateLimit,
  getClientIp,
  isHoneypotTriggered,
} from '../shared/contact.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = getClientIp(req.headers, req.socket);
  const { ok, retryAfter } = checkContactRateLimit(ip);
  if (!ok) {
    return res.status(429).setHeader('Retry-After', String(retryAfter)).json({
      error: 'Too many messages. Please try again later.',
    });
  }

  // Respond as if the submission succeeded so bots can't learn the trap.
  if (isHoneypotTriggered(req.body)) {
    return res.status(200).json({ ok: true });
  }

  const { data, errors } = validateContactPayload(req.body);

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(' ') });
  }

  try {
    await sendContactEmail(data);
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Contact email error:', error.message);
    res.status(500).json({ error: 'Failed to send your message. Please try again later.' });
  }
}