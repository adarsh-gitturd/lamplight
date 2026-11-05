// The owner's analytics, for the admin page. adminStats checks that the token is ADMIN_EMAIL's.
import { adminStats } from '../_lib/analytics.mjs';
import { allowed, json } from '../_lib/cors.mjs';

export { onRequestOptions } from '../_lib/cors.mjs';

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin');
  if (!allowed(request)) return json({ code: 'forbidden' }, origin, 403);
  const [status, out] = await adminStats(await request.json().catch(() => null), env);
  return json(out, origin, status, { 'cache-control': 'no-store' });
}
