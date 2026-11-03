// Parent consent for a child's or teen's account, on Cloudflare Pages.
import { confirmConsent } from '../_lib/consent.mjs';
import { allowed, json } from '../_lib/cors.mjs';

export { onRequestOptions } from '../_lib/cors.mjs';

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin');
  if (!allowed(request)) return json({ code: 'forbidden' }, origin, 403);
  const [status, out] = await confirmConsent(await request.json().catch(() => null), env);
  return json(out, origin, status, { 'cache-control': 'no-store' });
}
