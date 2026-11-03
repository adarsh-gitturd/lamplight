// Paid plans. Each is a Gumroad product that emails the buyer a license key:
// the Quiz Pass (one payment), the supporter plan (monthly) and the church
// licence (yearly). In the Android app the Quiz Pass is bought through Google Play.
// Runs on Cloudflare Pages Functions and in src/serve.js.
import { PREMIUM_QUIZ } from './quiz-premium.mjs';
import { SUPPORTER_QUIZ } from './supporter.mjs';
import { checkPlay } from './play.mjs';

const MAX_KEY = 100, MAX_TOKEN = 600;
// most to least, so a key is matched to the plan that gives the most
const PRODUCTS = [['church', 'GUMROAD_CHURCH_ID'], ['supporter', 'GUMROAD_SUPPORTER_ID'], ['pass', 'GUMROAD_PRODUCT_ID']];

// Resolves to 'ok', 'bad' (wrong, refunded, disputed or a lapsed membership) or 'down'.
async function gumroad(productId, key) {
  try {
    const r = await fetch('https://api.gumroad.com/v2/licenses/verify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      // checking a key is not a new use of it
      body: new URLSearchParams({ product_id: productId, license_key: key, increment_uses_count: 'false' }),
    });
    if (r.status >= 500) return 'down';
    const d = await r.json();
    const p = d.purchase;
    if (!d.success || !p || p.refunded || p.chargebacked || p.disputed) return 'bad';
    // a cancelled membership keeps working until the paid period ends
    return p.subscription_ended_at || p.subscription_failed_at ? 'bad' : 'ok';
  } catch (e) {
    console.error(`Gumroad: ${e.message}`);
    return 'down';
  }
}

// Resolves to [plan, 'ok'] or [null, 'bad' | 'down'].
async function checkKey(key, env) {
  // the test key unlocks everything, so every paid feature can be tried on localhost
  if (env.QUIZ_TEST_KEY && key === env.QUIZ_TEST_KEY) return ['church', 'ok'];
  let down = false;
  for (const [plan, name] of PRODUCTS) {
    if (!env[name]) continue;
    const r = await gumroad(env[name], key);
    if (r === 'ok') return [plan, 'ok'];
    down ||= r === 'down';
  }
  return [null, down ? 'down' : 'bad'];
}

const unlocked = plan => ({ plan, quiz: PREMIUM_QUIZ, ...(plan === 'pass' ? {} : { extra: SUPPORTER_QUIZ }) });

// No key: where to buy. A key or a Play purchase token: what it unlocks, or why not. Resolves to [status, body].
export async function quizPass(body, env) {
  if (typeof body?.play === 'string' && body.play) {
    if (body.play.length > MAX_TOKEN) return [400, { code: 'invalid_request' }];
    const r = await checkPlay(body.play, env);
    if (r === 'ok') return [200, unlocked('pass')];
    return r === 'down' ? [503, { code: 'unavailable' }] : [403, { code: 'invalid_key' }];
  }
  const key = typeof body?.key === 'string' ? body.key.trim() : '';
  if (!key) return [200, { buy: env.QUIZ_PASS_URL || '', price: env.QUIZ_PASS_PRICE || '' }];
  if (key.length > MAX_KEY) return [400, { code: 'invalid_request' }];
  const [plan, r] = await checkKey(key, env);
  if (r === 'ok') return [200, unlocked(plan)];
  return r === 'down' ? [503, { code: 'unavailable' }] : [403, { code: 'invalid_key' }];
}

// The public links and prices for the Support page. Anything not set is left out.
export function shopInfo(env) {
  const item = (url, price) => (env[url] ? { url: env[url], price: env[price] || '' } : null);
  return {
    donate: env.SUPPORT_URL || '',
    pass: item('QUIZ_PASS_URL', 'QUIZ_PASS_PRICE'),
    supporter: item('SUPPORTER_URL', 'SUPPORTER_PRICE'),
    church: item('CHURCH_URL', 'CHURCH_PRICE'),
    packs: item('PACKS_URL', 'PACKS_PRICE'),
    books: env.BOOK_LINK || '',
  };
}
