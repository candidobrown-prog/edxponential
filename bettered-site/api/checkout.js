// POST /api/checkout: Stripe hosted Checkout for a contribution to the BetterEd Foundation.
// SWITCHED OFF until PAYMENTS_LIVE=true and the Foundation's own live Stripe key (sk_live_...) are both set.
// Card data never touches our servers. Payment methods (cards, Klarna, Afterpay, Apple Pay, Google Pay, Link,
// Cash App Pay) come from the Stripe Dashboard's payment method settings, so no list is hard-coded here.
import { guard, readBody, botCheck, recaptchaOk, clean, LIMITS, isEmail, parseAmount, paymentsLive, content } from './_lib.js';

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  if (!paymentsLive()) return res.status(503).json({ ok: false, error: 'payments_off' });
  const body = readBody(req);
  if (!botCheck(body, res)) return;
  if (!(await recaptchaOk(body.recaptcha, 'support'))) return res.status(403).json({ ok: false, error: 'recaptcha' });
  const amt = parseAmount(body);
  const email = clean(body.email, LIMITS.email);
  const first = clean(body.first_name, LIMITS.name), last = clean(body.last_name, LIMITS.name);
  if (!amt || !isEmail(email) || !first || !last) return res.status(422).json({ ok: false, error: 'validation' });
  // Larger amounts than Stripe Checkout accepts go through a conversation, not a card.
  if (amt.amount > content.checkoutMax) return res.status(409).json({ ok: false, error: 'too_large_for_checkout' });
  const monthly = body.frequency === 'monthly';
  const origin = process.env.SITE_URL || 'https://edxponential.org';
  const page = body.page === 'invest' ? 'invest' : 'donate';
  const p = new URLSearchParams();
  p.set('mode', monthly ? 'subscription' : 'payment');
  p.set('customer_email', email);
  p.set('success_url', `${origin}/${page}?thanks=1`);
  p.set('cancel_url', `${origin}/${page}?cancelled=1`);
  p.set('line_items[0][quantity]', '1');
  p.set('line_items[0][price_data][currency]', 'usd');
  p.set('line_items[0][price_data][unit_amount]', String(amt.amount * 100));
  p.set('line_items[0][price_data][product_data][name]', 'Contribution to the BetterEd Foundation');
  p.set('line_items[0][price_data][product_data][description]', 'Supports the production of EdXponential. Not a purchase, an investment or a security.');
  if (monthly) p.set('line_items[0][price_data][recurring][interval]', 'month');
  p.set('metadata[first_name]', first); p.set('metadata[last_name]', last);
  p.set('metadata[note]', clean(body.note, 450)); p.set('metadata[wall]', String(body.wall === true || body.wall === 'on'));
  p.set('metadata[page]', page);
  try {
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: p,
    });
    const d = await r.json();
    if (!r.ok || !d.url) return res.status(502).json({ ok: false, error: 'stripe_error' });
    return res.status(200).json({ ok: true, url: d.url });
  } catch { return res.status(502).json({ ok: false, error: 'stripe_error' }); }
}
