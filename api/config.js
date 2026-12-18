// GET /api/config: what the browser needs to know, nothing secret.
import { recaptchaOn, paymentsLive } from './_lib.js';
import { trialLive, holdMode } from './trial-start.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    recaptchaSiteKey: recaptchaOn() ? process.env.RECAPTCHA_SITE_KEY : '',
    paymentsLive: paymentsLive(),
    studentPrivacyPledgeSigned: process.env.STUDENT_PRIVACY_PLEDGE_SIGNED === 'true',
    trialLive: trialLive(),
    trialHoldMode: holdMode(),
  });
}
