// Paid plans endpoint on Cloudflare Pages. The product ids and links are set under the
// project's Settings > Variables and Secrets; .env.example lists them.
import { quizPass } from '../_lib/pass.mjs';
import { allowed, json } from '../_lib/cors.mjs';

export { onRequestOptions } from '../_lib/cors.mjs';

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin');
  if (!allowed(request)) return json({ code: 'forbidden' }, origin, 403);
  const body = await request.json().catch(() => null);
  // the test key is for localhost only
  const [status, out] = await quizPass(body, { ...env, QUIZ_TEST_KEY: '' });
  return json(out, origin, status, { 'cache-control': 'no-store' });
}
