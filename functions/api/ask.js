// Help endpoint on Cloudflare Pages. The AI binding comes from wrangler.toml.
import { askFree, validPrompt } from '../_lib/llm.mjs';
import { allowed, json } from '../_lib/cors.mjs';

export { onRequestOptions } from '../_lib/cors.mjs';

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin');
  if (!allowed(request)) return json({ code: 'forbidden' }, origin, 403);
  const body = await request.json().catch(() => null);
  if (!validPrompt(body?.prompt)) return json({ code: 'invalid_request' }, origin, 400);
  const answer = await askFree(body.prompt, env);
  return answer ? json(answer, origin) : json({ code: 'unavailable' }, origin, 503);
}
