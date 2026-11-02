// Help endpoint on Cloudflare Pages. The AI binding comes from wrangler.toml.
import { askFree, validPrompt } from '../_lib/llm.mjs';

const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json' } });

export async function onRequestPost({ request, env }) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({ code: 'forbidden' }, 403);
  const body = await request.json().catch(() => null);
  if (!validPrompt(body?.prompt)) return json({ code: 'invalid_request' }, 400);
  const answer = await askFree(body.prompt, env);
  return answer ? json(answer) : json({ code: 'unavailable' }, 503);
}
