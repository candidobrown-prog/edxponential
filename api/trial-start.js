// POST /api/trial-start: 7-day school trial. Card required; a $10 card verification.
// SWITCHED OFF until TRIAL_LIVE=true and BetterEd Solutions' own live Stripe key (TRIAL_STRIPE_SECRET_KEY, sk_live_...)
// are set. This is NOT the Foundation's donation key. While off, the request is emailed so the school can be contacted.
// TRIAL_HOLD_MODE decides the $10 (Candido is still deciding):
//   release_24h        (default) authorization hold only, never captured, cancelled by /api/trial-sweep within 24 hours
//   refund_after_trial charged, then refunded by /api/trial-sweep when the 7-day trial ends
import { guard, readBody, botCheck, recaptchaOk, clean, LIMITS, isEmail, sendMail, esc, content } from './_lib.js';

export const trialLive = () => process.env.TRIAL_LIVE === 'true' && /^sk_live_/.test(process.env.TRIAL_STRIPE_SECRET_KEY || '');
export const holdMode = () => (process.env.TRIAL_HOLD_MODE === 'refund_after_trial' ? 'refund_after_trial' : 'release_24h');

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  const b = readBody(req);
  if (!botCheck(b, res)) return;
  if (!(await recaptchaOk(b.recaptcha, 'trial'))) return res.status(403).json({ ok: false, error: 'recaptcha' });
  const d = { first: clean(b.first_name, LIMITS.name), last: clean(b.last_name, LIMITS.name), role: clean(b.role, LIMITS.role), school: clean(b.school, LIMITS.org), email: clean(b.email, LIMITS.email) };
  if (!d.first || !d.last || !d.role || !d.school || !isEmail(d.email) || !(b.agree === true || b.agree === 'on')) return res.status(422).json({ ok: false, error: 'validation' });
  const to = process.env.TRIAL_TO || content.partnersTo;
  const summary = `<p>${esc(d.first)} ${esc(d.last)}, ${esc(d.role)}<br>${esc(d.school)}<br>${esc(d.email)}</p>`;

  if (!trialLive()) {
    const sent = await sendMail({ to, subject: `School trial request: ${d.school}`, html: summary + '<p>Trials are not open yet. Reply to this person when they open.</p>', replyTo: d.email });
    if (sent !== 'sent') return res.status(503).json({ ok: false, error: 'not_configured', to });
    return res.status(200).json({ ok: true, queued: true });
  }

  const mode = holdMode();
  const origin = process.env.SITE_URL || 'https://edxponential.org';
  const p = new URLSearchParams();
  p.set('mode', 'payment');
  p.set('customer_creation', 'always');
  p.set('customer_email', d.email);
  p.set('success_url', `${origin}/trial-started`);
  p.set('cancel_url', `${origin}/trial?cancelled=1`);
  p.set('payment_method_types[0]', 'card');
  p.set('line_items[0][quantity]', '1');
  p.set('line_items[0][price_data][currency]', 'usd');
  p.set('line_items[0][price_data][unit_amount]', '1000');
  p.set('line_items[0][price_data][product_data][name]', 'Card verification for your 7-day EdXponential trial');
  p.set('line_items[0][price_data][product_data][description]', mode === 'release_24h' ? 'A $10 hold, not a charge. Released within 24 hours.' : 'Refunded in full when your 7-day trial ends.');
  p.set('payment_intent_data[capture_method]', mode === 'release_24h' ? 'manual' : 'automatic');
  p.set('payment_intent_data[setup_future_usage]', 'off_session');
  p.set('payment_intent_data[description]', `EdXponential school trial verification: ${d.school}`);
  for (const [k, v] of Object.entries({ edx_trial: '1', hold_mode: mode, school: d.school, first_name: d.first, last_name: d.last, role: d.role })) p.set(`payment_intent_data[metadata][${k}]`, v);
  try {
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { Authorization: `Bearer ${process.env.TRIAL_STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: p });
    const s = await r.json();
    if (!r.ok || !s.url) return res.status(502).json({ ok: false, error: 'stripe_error' });
    await sendMail({ to, subject: `School trial started checkout: ${d.school}`, html: summary + `<p>Verification mode: ${mode}</p>`, replyTo: d.email });
    return res.status(200).json({ ok: true, url: s.url });
  } catch { return res.status(502).json({ ok: false, error: 'stripe_error' }); }
}
