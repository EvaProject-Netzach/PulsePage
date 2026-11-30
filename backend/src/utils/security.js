import crypto from 'node:crypto';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizeText(value, maxLength = 200) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

export function generateSteamKey() {
  const segment = () =>
    crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 4);
  return `PULSE-${segment()}-${segment()}-${segment()}`;
}

export function generateOrderId() {
  const code = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `ORD-${code}`;
}

export function generateDrmFreeToken() {
  return `drm_${crypto.randomBytes(12).toString('hex')}`;
}

export function tokenizePaymentSimulation(paymentMethod) {
  const last4 = crypto.randomInt(1000, 9999);
  const hash = crypto.randomBytes(6).toString('hex');
  return {
    tokenMasked: `tok_${paymentMethod}_${hash}_****${last4}`,
    protocol: 'TLS 1.3 / AES-256-GCM (Simulado)',
    verifiedAt: new Date().toISOString()
  };
}
