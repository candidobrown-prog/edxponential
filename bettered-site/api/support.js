// POST /api/support: an expression of support (intended contribution) while payments are switched off,
// and for amounts too large for card checkout. Emailed to SUPPORT_TO. Never fakes success.
import { guard, readBody, botCheck, recaptchaOk, clean, LIMITS, isEmail, parseAmount, sendMail, esc, usd, content } from './_lib.js';

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  const body = readBody(req);
  if (!botCheck(body, res)) return;
  if (!(await recaptchaOk(body.recaptcha, 'support'))) return res.status(403).json({ ok: false, error: 'recaptcha' });
  const data = {
    first: clean(body.first_name, LIMITS.name), last: clean(body.last_name, LIMITS.name),
    email: clean(body.email, LIMITS.email), note: clean(body.note, LIMITS.note),
    frequency: body.frequency === 'monthly' ? 'monthly' : 'one time',
    page: body.page === 'invest' ? 'Invest' : 'Donate',
    wall: body.wall === true || body.wall === 'on' || body.wall === 'true',
  };
  const amt = parseAmount(body);
  const errors = {};
  if (!data.first) errors.first_name = 'required';
  if (!data.last) errors.last_name = 'required';
  if (!isEmail(data.email)) errors.email = 'invalid';
  if (!amt) errors.amount = 'invalid';
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, error: 'validation', fields: errors });
  const to = process.env.SUPPORT_TO || content.partnersTo;
  const html = `<h2>Expression of support (${esc(data.page)} page, EdXponential)</h2>
<p><strong>Intended contribution:</strong> ${usd(amt.amount)} ${esc(data.frequency)}<br><strong>Name:</strong> ${esc(data.first)} ${esc(data.last)}<br><strong>Email:</strong> ${esc(data.email)}<br><strong>Supporters wall:</strong> ${data.wall ? 'Yes, show the name as entered' : 'No'}</p>
<p style="white-space:pre-wrap">${esc(data.note || '(no note)')}</p>
<p>No payment was taken. Contributions go to the BetterEd Foundation.</p>`;
  const sent = await sendMail({ to, subject: `[EdXponential] Support: ${usd(amt.amount)} ${data.frequency} from ${data.first} ${data.last}`, html, replyTo: data.email });
  if (sent === 'not_configured') return res.status(503).json({ ok: false, error: 'not_configured', to });
  if (sent !== 'sent') return res.status(502).json({ ok: false, error: 'delivery_failed', to });
  return res.status(200).json({ ok: true });
}
