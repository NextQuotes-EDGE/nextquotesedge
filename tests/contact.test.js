import { describe, it, expect } from 'vitest';
import {
  validateContactPayload,
  isHoneypotTriggered,
  checkContactRateLimit,
  getClientIp,
} from '../shared/contact.js';

describe('validateContactPayload', () => {
  it('rejects empty payloads', () => {
    expect(validateContactPayload({}).errors.length).toBeGreaterThan(0);
  });

  it('rejects malformed email', () => {
    const { errors } = validateContactPayload({ name: 'A', email: 'nope', message: 'long enough text' });
    expect(errors.some((e) => e.includes('valid email'))).toBe(true);
  });

  it('accepts a valid payload', () => {
    const { data, errors } = validateContactPayload({ name: 'A', email: 'a@b.co', message: 'long enough text' });
    expect(errors).toEqual([]);
    expect(data).toMatchObject({ name: 'A', email: 'a@b.co' });
  });

  it('caps name, subject, and message length', () => {
    const base = { email: 'a@b.co', message: 'long enough text' };
    expect(validateContactPayload({ ...base, name: 'x'.repeat(121) }).errors).toContain('Name must be at most 120 characters.');
    expect(validateContactPayload({ ...base, subject: 'x'.repeat(161) }).errors).toContain('Subject must be at most 160 characters.');
    expect(validateContactPayload({ ...base, message: 'x'.repeat(5001) }).errors).toContain('Message must be at most 5000 characters.');
  });

  it('tolerates non-object bodies', () => {
    expect(validateContactPayload(null).errors.length).toBeGreaterThan(0);
    expect(() => validateContactPayload('garbage')).not.toThrow();
  });
});

describe('isHoneypotTriggered', () => {
  it('only triggers when company has a value', () => {
    expect(isHoneypotTriggered({ company: 'spam' })).toBe(true);
    expect(isHoneypotTriggered({ company: '' })).toBe(false);
    expect(isHoneypotTriggered({})).toBe(false);
  });
});

describe('checkContactRateLimit', () => {
  it('blocks after 5 attempts per window and lets other IPs through', () => {
    for (let i = 0; i < 5; i += 1) {
      expect(checkContactRateLimit('9.9.9.9').ok).toBe(true);
    }
    const blocked = checkContactRateLimit('9.9.9.9');
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfter).toBeGreaterThan(0);
    expect(checkContactRateLimit('8.8.8.8').ok).toBe(true);
  });
});

describe('getClientIp', () => {
  it('uses the first x-forwarded-for address', () => {
    expect(getClientIp({ 'x-forwarded-for': '1.2.3.4, 5.6.7.8' })).toBe('1.2.3.4');
  });
  it('falls back to the socket address', () => {
    expect(getClientIp({}, { remoteAddress: '10.0.0.1' })).toBe('10.0.0.1');
  });
  it('returns empty string when neither is available', () => {
    expect(getClientIp({}, {})).toBe('');
  });
});