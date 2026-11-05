// Records a visit or a sign-in for the admin page, with the place Cloudflare reads from the connection.
import { recordEvent } from '../_lib/analytics.mjs';
import { allowed, json } from '../_lib/cors.mjs';

export { onRequestOptions } from '../_lib/cors.mjs';

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin');
  if (!allowed(request)) return json({ code: 'forbidden' }, origin, 403);
  const cf = request.cf || {};
  const [status, out] = await recordEvent(await request.json().catch(() => null), env, { country: cf.country, region: cf.region, city: cf.city });
  return json(out, origin, status, { 'cache-control': 'no-store' });
}
