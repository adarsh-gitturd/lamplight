// Paid plans, which belong to a reader's account. Each is a Gumroad product that emails the buyer a license key:
// the Quiz Pass (one payment), the supporter plan (monthly) and the church
// licence (yearly). In the Android app the Quiz Pass is bought through Google Play.
// Runs on Cloudflare Pages Functions and in src/serve.js.
import { PREMIUM_QUIZ } from './quiz-premium.mjs';
import { SUPPORTER_QUIZ } from './supporter.mjs';
import { checkPlay } from './play.mjs';
import { verifyToken, getDoc, setFields, isMinor, sha256 } from './firebase.mjs';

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
const RANK = { pass: 1, supporter: 2, church: 3 };

// Resolves to [plan, 'ok'] or [null, 'bad' | 'down'].
async function check(claim, env) {
  if (claim.kind === 'key') return checkKey(claim.value, env);
  const r = await checkPlay(claim.value, env);
  return [r === 'ok' ? 'pass' : null, r];
}

// A plan belongs to an account. The account's plan is kept at entitlements/{uid} and checked again
// with Gumroad or Google Play on every visit, so a refund or an ended membership takes effect.
// A key or Play purchase belongs to the first account that claims it (keys/{hash}), and people
// under 18 cannot buy. Resolves to [status, body].
export async function quizPass(body, env) {
  const user = await verifyToken(body?.token, env);
  if (!user) return [401, { code: 'sign_in' }];
  let claim = null;
  if (typeof body.play === 'string' && body.play) {
    if (body.play.length > MAX_TOKEN) return [400, { code: 'invalid_request' }];
    claim = { kind: 'play', value: body.play };
  } else if (typeof body.key === 'string' && body.key.trim()) {
    if (body.key.trim().length > MAX_KEY) return [400, { code: 'invalid_request' }];
    claim = { kind: 'key', value: body.key.trim() };
  }
  try {
    const profile = await getDoc(env, `users/${user.sub}`);
    if (!profile) return [403, { code: 'no_profile' }];
    if (isMinor(profile.birth)) return [403, { code: 'minor' }];
    const ent = await getDoc(env, `entitlements/${user.sub}`);
    const held = ent?.plan ? { kind: ent.kind, value: ent.value } : null, c = claim || held;
    if (!c) return [200, { plan: '' }];
    const [plan, r] = await check(c, env);
    if (r === 'down') return [503, { code: 'unavailable' }];
    if (r !== 'ok') {
      if (!claim) await setFields(env, `entitlements/${user.sub}`, { plan: '', kind: '', value: '' });
      return claim && held ? [200, unlocked(ent.plan)] : [403, { code: 'invalid_key' }];
    }
    if (claim) {
      const id = await sha256(`${claim.kind}:${claim.value}`), owner = await getDoc(env, `keys/${id}`);
      if (owner && owner.uid !== user.sub) return [409, { code: 'key_taken' }];
      if (!owner) await setFields(env, `keys/${id}`, { uid: user.sub, at: new Date() });
      // a new key never replaces a bigger plan the account already has
      if (!held || RANK[plan] >= RANK[ent.plan]) await setFields(env, `entitlements/${user.sub}`, { plan, kind: claim.kind, value: claim.value, at: new Date() });
      else return [200, unlocked(ent.plan)];
    }
    return [200, unlocked(plan)];
  } catch (e) {
    console.error(`Plans: ${e.message}`);
    return [503, { code: 'unavailable' }];
  }
}

// The public links and prices for the Support page. Anything not set is left out.
export function shopInfo(env) {
  const item = (url, price) => (env[url] ? { url: env[url], price: env[price] || '' } : null);
  // BUYMEACOFFEE is the page's name, as in buymeacoffee.com/<name>, or its whole address
  const coffee = (env.BUYMEACOFFEE || '').trim();
  return {
    donate: env.SUPPORT_URL || '',
    coffee: coffee && (/^https:\/\//.test(coffee) ? coffee : `https://buymeacoffee.com/${encodeURIComponent(coffee)}`),
    pass: item('QUIZ_PASS_URL', 'QUIZ_PASS_PRICE'),
    supporter: item('SUPPORTER_URL', 'SUPPORTER_PRICE'),
    church: item('CHURCH_URL', 'CHURCH_PRICE'),
    packs: item('PACKS_URL', 'PACKS_PRICE'),
    books: env.BOOK_LINK || '',
  };
}
