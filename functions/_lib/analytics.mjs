// Visits and sign-ins, for the owner's admin page. Each one is a document in events/ with the
// time, the platform (web, android or ios), a random id the device keeps so repeat visits count
// once, and the place Cloudflare reads from the connection (country, region and city). IP
// addresses are never stored. A signed-in adult's visits also carry their account; for anyone
// under 18 only the country is kept. Runs on Cloudflare Pages Functions and in src/serve.js.
import { verifyToken, getDoc, addDoc, since, isMinor } from './firebase.mjs';

const KINDS = ['visit', 'signin'], PLATFORMS = ['web', 'android', 'ios'];
const clip = (s, n = 80) => (typeof s === 'string' ? s.slice(0, n) : '');

// Resolves to [status, body]. geo is { country, region, city } from Cloudflare, or {} on localhost.
export async function recordEvent(body, env, geo = {}) {
  const kind = KINDS.includes(body?.kind) ? body.kind : '';
  const platform = PLATFORMS.includes(body?.platform) ? body.platform : '';
  const visitor = typeof body?.visitor === 'string' && /^[a-z0-9]{8,40}$/.test(body.visitor) ? body.visitor : '';
  if (!kind || !platform || !visitor) return [400, { code: 'invalid_request' }];
  const claims = body.token ? await verifyToken(body.token, env) : null;
  if (kind === 'signin' && !claims) return [401, { code: 'sign_in' }];
  try {
    let who = {}, minor = false;
    if (claims) {
      const p = await getDoc(env, `users/${claims.sub}`);
      minor = !p || isMinor(p.birth);
      if (!minor) who = { uid: claims.sub, email: clip(claims.email, 200), name: clip(p.name || claims.name, 60) };
    }
    await addDoc(env, 'events', {
      // expires is the Firestore TTL field: events are deleted after 13 months
      kind, platform, visitor, at: new Date(), expires: new Date(Date.now() + 396 * 864e5), ...who,
      country: clip(geo.country, 4), region: minor ? '' : clip(geo.region), city: minor ? '' : clip(geo.city),
    });
    return [200, { ok: true }];
  } catch (e) {
    console.error(`Analytics: ${e.message}`);
    return [503, { code: 'unavailable' }];
  }
}

const LIMIT = 5000;
const place = e => [e.city, e.region, e.country].filter(Boolean).join(', ');
const top = (m, n) => [...m.entries()].map(([k, v]) => ({ key: k, visits: v.visits, visitors: v.ids.size })).sort((a, b) => b.visitors - a.visitors || b.visits - a.visits).slice(0, n);

// The admin page's figures for the last `days` days. Only ADMIN_EMAIL, signed in with that
// address confirmed, may read them. tz is the admin's Date.getTimezoneOffset(), so days and
// hours fall where they do on the admin's clock.
export async function adminStats(body, env) {
  const claims = await verifyToken(body?.token, env);
  const admin = (env.ADMIN_EMAIL || 'adarshwilsona@gmail.com').toLowerCase();
  if (!claims?.email || !claims.email_verified || claims.email.toLowerCase() !== admin) return [403, { code: 'forbidden' }];
  const days = [1, 7, 30, 90].includes(body.days) ? body.days : 30;
  const tz = Number.isInteger(body.tz) && Math.abs(body.tz) <= 840 ? body.tz : 0;
  let rows;
  try { rows = await since(env, 'events', 'at', new Date(Date.now() - days * 864e5), LIMIT); } catch (e) {
    console.error(`Analytics: ${e.message}`);
    return [503, { code: 'unavailable' }];
  }
  const local = d => new Date(d - tz * 6e4);
  const dayKey = d => local(d).toISOString().slice(0, 10);
  const visits = rows.filter(e => e.kind === 'visit');
  const ids = new Set(visits.map(e => e.visitor)), accounts = new Set(rows.map(e => e.uid).filter(Boolean));

  // one bar per day, oldest first, with empty days kept
  const daily = new Map();
  for (let i = days - 1; i >= 0; i--) daily.set(dayKey(new Date(Date.now() - i * 864e5)), { visits: 0, ids: new Set(), signins: 0 });
  const hours = Array(24).fill(0);
  const platforms = new Map(PLATFORMS.map(p => [p, { visits: 0, ids: new Set() }]));
  const countries = new Map(), cities = new Map(), people = new Map();
  const tally = (m, k, e) => { if (!k) return; const v = m.get(k) || { visits: 0, ids: new Set() }; v.visits++; v.ids.add(e.visitor); m.set(k, v); };
  for (const e of rows) {
    const d = daily.get(dayKey(e.at));
    if (e.uid) {
      const p = people.get(e.uid) || { name: e.name || '', email: e.email || '', visits: 0, signins: 0, last: e.at, place: place(e), platforms: new Set() };
      p[e.kind === 'signin' ? 'signins' : 'visits']++; p.platforms.add(e.platform);
      people.set(e.uid, p);
    }
    if (e.kind === 'signin') { if (d) d.signins++; continue; }
    if (d) { d.visits++; d.ids.add(e.visitor); }
    hours[local(e.at).getUTCHours()]++;
    tally(platforms, e.platform, e); tally(countries, e.country, e); tally(cities, e.city && place(e), e);
  }
  return [200, {
    days, truncated: rows.length === LIMIT,
    totals: { visits: visits.length, visitors: ids.size, signins: rows.length - visits.length, accounts: accounts.size, countries: countries.size },
    daily: [...daily].map(([d, v]) => ({ d, visits: v.visits, visitors: v.ids.size, signins: v.signins })),
    hours,
    platforms: [...platforms].map(([k, v]) => ({ key: k, visits: v.visits, visitors: v.ids.size })),
    countries: top(countries, 12), cities: top(cities, 12),
    people: [...people.values()].sort((a, b) => b.last - a.last).slice(0, 60).map(p => ({ ...p, platforms: [...p.platforms], last: p.last.toISOString() })),
    recent: rows.slice(0, 40).map(e => ({ kind: e.kind, at: e.at.toISOString(), platform: e.platform, place: place(e), name: e.name || '' })),
  }];
}
