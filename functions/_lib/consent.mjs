// A parent confirms a child's or teen's account. The parent signed in through the email link
// that was sent to the address on the child's profile, which proves the address is theirs.
// Runs on Cloudflare Pages Functions and in src/serve.js. Resolves to [status, body].
import { verifyToken, getDoc, setFields } from './firebase.mjs';

export async function confirmConsent(body, env) {
  const child = typeof body?.child === 'string' && /^[A-Za-z0-9]{1,128}$/.test(body.child) ? body.child : '';
  if (!child) return [400, { code: 'invalid_request' }];
  const parent = await verifyToken(body.token, env);
  if (!parent?.email || !parent.email_verified) return [401, { code: 'sign_in' }];
  try {
    const p = await getDoc(env, `users/${child}`);
    if (!p || p.consent === 'none') return [404, { code: 'not_found' }];
    if ((p.parentEmail || '').toLowerCase() !== parent.email.toLowerCase()) return [403, { code: 'not_parent' }];
    if (p.consent !== 'ok') await setFields(env, `users/${child}`, { consent: 'ok', consentAt: new Date(), consentBy: parent.email });
    return [200, { ok: true, name: (p.name || '').split(' ')[0] }];
  } catch (e) {
    console.error(`Consent: ${e.message}`);
    return [503, { code: 'unavailable' }];
  }
}
