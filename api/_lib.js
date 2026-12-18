// Shared helpers for the support, partner and checkout endpoints.
// Files that start with an underscore are not routes on Vercel.
import content from './_content.js';

export const LIMITS = { name: 80, email: 200, note: 2000, role: 120, org: 200, school: 200, phone: 40, message: 4000 };
const hits = new Map(); // per instance; pair with Vercel Firewall rate limiting in production

export function clean(v, max) {
  return typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max) : '';
}
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);

export function readBody(req) {
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  return body || {};
}

export function guard(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); res.status(405).json({ ok: false, error: 'method_not_allowed' }); return false; }
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 6) { res.status(429).json({ ok: false, error: 'rate_limited' }); return false; }
  hits.set(ip, [...recent, now]);
  return true;
}

// Honeypot and minimum fill time. A generic error, never a fake success.
export function botCheck(body, res) {
  if (clean(body.website, 200)) { res.status(400).json({ ok: false, error: 'rejected' }); return false; }
  const started = Number(body.started_at);
  if (started && Date.now() - started < 2500) { res.status(400).json({ ok: false, error: 'too_fast' }); return false; }
  return true;
}

// reCAPTCHA v3. Active only when BOTH keys are set; otherwise nothing is checked and the site shows no notice.
export const recaptchaOn = () => !!(process.env.RECAPTCHA_SITE_KEY && process.env.RECAPTCHA_SECRET_KEY);
export async function recaptchaOk(token, action) {
  if (!recaptchaOn()) return true;
  if (!token) return false;
  try {
    const r = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: process.env.RECAPTCHA_SECRET_KEY, response: token }),
    });
    const d = await r.json();
    return !!d.success && d.action === action && (typeof d.score !== 'number' || d.score >= 0.5);
  } catch { return false; }
}

// Payments switch on only when PAYMENTS_LIVE is "true" AND the Foundation's own live Stripe secret key is set.
export const paymentsLive = () => process.env.PAYMENTS_LIVE === 'true' && /^sk_live_/.test(process.env.STRIPE_SECRET_KEY || '');

// Email delivery through Resend. Returns true only when the provider accepted the message.
export async function sendMail({ to, subject, html, replyTo }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return 'not_configured';
  const from = process.env.MAIL_FROM || 'EdXponential <website@betteredsolutions.org>';
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: replyTo, subject, html }),
    });
    return r.ok ? 'sent' : 'failed';
  } catch { return 'failed'; }
}

export function parseAmount(body) {
  const tierAmounts = content.tiers.map((t) => t.amount);
  const n = Math.round(Number(String(body.amount ?? '').replace(/[^0-9.]/g, '')));
  if (!Number.isFinite(n) || n < 1 || n > 100000000) return null;
  return { amount: n, isTier: tierAmounts.includes(n) };
}
export const usd = (n) => '$' + n.toLocaleString('en-US');
export { content };
