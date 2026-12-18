// POST /api/partner: Partner With Us form. Routes to partnerships@betteredsolutions.org (PARTNERS_TO). Never fakes success.
// The two permission boxes are recorded exactly as submitted. Nothing goes public without the matching permission
// plus a confirming email from us; submissions with neither box checked are accepted.
import { guard, readBody, botCheck, recaptchaOk, clean, LIMITS, isEmail, sendMail, esc, content } from './_lib.js';

const yes = (v) => v === true || v === 'on' || v === 'true';

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  const body = readBody(req);
  if (!botCheck(body, res)) return;
  if (!(await recaptchaOk(body.recaptcha, 'partner'))) return res.status(403).json({ ok: false, error: 'recaptcha' });
  const d = {
    first: clean(body.first_name, LIMITS.name), last: clean(body.last_name, LIMITS.name), role: clean(body.role, LIMITS.role),
    org: clean(body.organization, LIMITS.org), school: clean(body.school, LIMITS.school), email: clean(body.email, LIMITS.email),
    phone: clean(body.phone, LIMITS.phone), message: clean(body.message, LIMITS.message),
    category: content.partnerCategories.includes(body.category) ? body.category : '',
    newsletter: yes(body.newsletter), logo: yes(body.logo_permission), name: yes(body.name_permission),
  };
  const errors = {};
  for (const k of ['first', 'last', 'role', 'org', 'message']) if (!d[k]) errors[k] = 'required';
  if (!isEmail(d.email)) errors.email = 'invalid';
  if (!d.category) errors.category = 'required';
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, error: 'validation', fields: errors });
  const to = process.env.PARTNERS_TO || content.partnersTo;
  const yn = (b) => (b ? 'YES' : 'No');
  const html = `<h2>Partner With Us (edxponential.org)</h2>
<p><strong>Category:</strong> ${esc(d.category)}<br><strong>Name:</strong> ${esc(d.first)} ${esc(d.last)}<br><strong>Role:</strong> ${esc(d.role)}<br><strong>Organization:</strong> ${esc(d.org)}<br><strong>School:</strong> ${esc(d.school || 'n/a')}<br><strong>Email:</strong> ${esc(d.email)}<br><strong>Phone:</strong> ${esc(d.phone || 'n/a')}</p>
<p><strong>Permission to use logo and branding on the website:</strong> ${yn(d.logo)}<br><strong>Permission to name the organization publicly as a partner:</strong> ${yn(d.name)}<br><strong>Newsletter:</strong> ${yn(d.newsletter)}</p>
<p style="white-space:pre-wrap">${esc(d.message)}</p>
<p>Reminder: nothing goes public without the matching permission above plus a confirming email from us. Terms are decided person by person with Candido.</p>`;
  const sent = await sendMail({ to, subject: `[EdXponential] Partner: ${d.org} (${d.category})`, html, replyTo: d.email });
  if (sent === 'not_configured') return res.status(503).json({ ok: false, error: 'not_configured', to });
  if (sent !== 'sent') return res.status(502).json({ ok: false, error: 'delivery_failed', to });
  return res.status(200).json({ ok: true });
}
