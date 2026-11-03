// Links and prices for the Support page, from the project's Variables and Secrets.
import { shopInfo } from '../_lib/pass.mjs';
import { json } from '../_lib/cors.mjs';

export { onRequestOptions } from '../_lib/cors.mjs';

export function onRequestGet({ request, env }) {
  return json(shopInfo(env), request.headers.get('origin'), 200, { 'cache-control': 'public, max-age=300' });
}
