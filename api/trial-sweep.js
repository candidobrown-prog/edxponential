// GET /api/trial-sweep: run by Vercel Cron (see vercel.json). Releases or refunds trial verifications.
// Each payment carries its own hold_mode, so switching TRIAL_HOLD_MODE later never strands an earlier hold.
//   release_24h:        cancels every uncaptured trial hold, so each is released within 24 hours of the card check.
//   refund_after_trial: refunds each captured trial verification once its 7 days have passed.
// Needs CRON_SECRET (Vercel sends it as a Bearer token) and TRIAL_STRIPE_SECRET_KEY.
const API = 'https://api.stripe.com/v1';
const auth = () => ({ Authorization: `Bearer ${process.env.TRIAL_STRIPE_SECRET_KEY}` });
async function search(query) {
  const out = []; let page = '';
  for (let i = 0; i < 20; i++) {
    const u = new URL(`${API}/payment_intents/search`); u.searchParams.set('query', query); u.searchParams.set('limit', '100'); if (page) u.searchParams.set('page', page);
    const r = await fetch(u, { headers: auth() }); const d = await r.json();
    if (!r.ok) throw new Error('stripe_search'); out.push(...d.data);
    if (!d.has_more) break; page = d.next_page;
  }
  return out;
}
const post = (path, params) => fetch(`${API}${path}`, { method: 'POST', headers: { ...auth(), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(params) });

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).json({ ok: false });
  if (!process.env.TRIAL_STRIPE_SECRET_KEY) return res.status(200).json({ ok: true, skipped: 'trial_key_not_set' });
  const done = { released: 0, refunded: 0, errors: 0 };
  try {
    for (const pi of await search(`metadata['edx_trial']:'1' AND metadata['hold_mode']:'release_24h' AND status:'requires_capture'`)) {
      const r = await post(`/payment_intents/${pi.id}/cancel`, { cancellation_reason: 'requested_by_customer' });
      r.ok ? done.released++ : done.errors++;
    }
    const cutoff = Math.floor(Date.now() / 1000) - 7 * 24 * 3600;
    for (const pi of await search(`metadata['edx_trial']:'1' AND metadata['hold_mode']:'refund_after_trial' AND status:'succeeded' AND -metadata['refunded']:'1' AND created<${cutoff}`)) {
      const r = await post('/refunds', { payment_intent: pi.id, reason: 'requested_by_customer' });
      if (r.ok) { done.refunded++; await post(`/payment_intents/${pi.id}`, { 'metadata[refunded]': '1' }); } else done.errors++;
    }
  } catch { return res.status(502).json({ ok: false, ...done, error: 'stripe_error' }); }
  return res.status(200).json({ ok: true, ...done });
}
