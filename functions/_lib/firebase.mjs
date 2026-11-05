// The server's side of accounts: checking a reader's Firebase ID token, and reading and writing
// the Firestore documents readers cannot write themselves (consent, entitlements, keys).
// FIREBASE_PROJECT_ID names the project and FIREBASE_SERVICE_ACCOUNT is the JSON key of a service
// account with the Cloud Datastore User role. On localhost, FIREBASE_AUTH_EMULATOR_HOST and
// FIRESTORE_EMULATOR_HOST point at the emulators instead (npm run emulators).
import { accessToken } from './play.mjs';

const JWKS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const project = env => env.FIREBASE_PROJECT_ID || 'demo-lamplight';
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const part = s => JSON.parse(new TextDecoder().decode(unb64(s)));
let keys = null, keysAt = 0;

// Resolves to the token's claims ({ sub, email, email_verified, ... }), or null.
export async function verifyToken(token, env) {
  if (typeof token !== 'string' || token.length > 4000) return null;
  try {
    const [h, p, sig] = token.split('.');
    const head = part(h), claims = part(p), now = Date.now() / 1000;
    if (claims.aud !== project(env) || claims.iss !== `https://securetoken.google.com/${project(env)}`) return null;
    if (!claims.sub || claims.exp < now || claims.iat > now + 300) return null;
    // the emulator's tokens are unsigned; production never sets this
    if (env.FIREBASE_AUTH_EMULATOR_HOST) return claims;
    if (head.alg !== 'RS256') return null;
    if (!keys || Date.now() - keysAt > 3600e3) { keys = (await (await fetch(JWKS)).json()).keys; keysAt = Date.now(); }
    const jwk = keys.find(k => k.kid === head.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64(sig), new TextEncoder().encode(`${h}.${p}`)) ? claims : null;
  } catch (e) {
    console.error(`Firebase token: ${e.message}`);
    return null;
  }
}

/* Firestore over REST, as the server */
async function store(env, method, path, body) {
  const host = env.FIRESTORE_EMULATOR_HOST;
  const base = host ? `http://${host}` : 'https://firestore.googleapis.com';
  const auth = host ? 'Bearer owner' : `Bearer ${await accessToken(JSON.parse(env.FIREBASE_SERVICE_ACCOUNT), 'https://www.googleapis.com/auth/datastore')}`;
  // a path starting with ':' is an action on the whole database, like :runQuery
  const r = await fetch(`${base}/v1/projects/${project(env)}/databases/(default)/documents${path.startsWith(':') ? '' : '/'}${path}`, {
    method, headers: { authorization: auth, 'content-type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Firestore ${method} ${path}: ${r.status}`);
  return r.json();
}
const toValue = v => (typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v }
  : typeof v === 'number' ? { integerValue: String(Math.round(v)) } : v instanceof Date ? { timestampValue: v.toISOString() } : { nullValue: null });
const fromValue = v => v.stringValue ?? v.booleanValue ?? (v.integerValue !== undefined ? +v.integerValue : v.timestampValue ? new Date(v.timestampValue) : null);

// Resolves to the document's fields as plain values, or null when it does not exist.
export async function getDoc(env, path) {
  const d = await store(env, 'GET', path);
  return d && Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, fromValue(v)]));
}
// Sets the given fields, keeping any others.
export async function setFields(env, path, fields) {
  const mask = Object.keys(fields).map(k => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&');
  await store(env, 'PATCH', `${path}?${mask}`, { fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, toValue(v)])) });
}

// Adds a document with a new id to the collection.
export async function addDoc(env, collection, fields) {
  await store(env, 'POST', collection, { fields: Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, toValue(v)])) });
}
// Resolves to the collection's documents with a timestamp field at or after `since`, newest first.
export async function since(env, collection, field, after, limit) {
  const rows = await store(env, 'POST', ':runQuery', { structuredQuery: {
    from: [{ collectionId: collection }],
    where: { fieldFilter: { field: { fieldPath: field }, op: 'GREATER_THAN_OR_EQUAL', value: { timestampValue: after.toISOString() } } },
    orderBy: [{ field: { fieldPath: field }, direction: 'DESCENDING' }], limit,
  } });
  return (rows || []).filter(r => r.document).map(r => Object.fromEntries(Object.entries(r.document.fields || {}).map(([k, v]) => [k, fromValue(v)])));
}

// a profile's age group, or for profiles from before version 1.3 its date of birth: 18 years,
// in days, the same number as firestore.rules and the app
export const isMinor = p => p.group ? !['adult', 'aged'].includes(p.group) : !(p.birth instanceof Date) || Date.now() - p.birth < 6575 * 864e5;
export async function sha256(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
