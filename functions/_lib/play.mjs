// Checks a Google Play purchase of the Quiz Pass from the Android app.
// PLAY_SERVICE_ACCOUNT is the JSON key of a Google Cloud service account that has been
// invited in Play Console (Users and permissions) with "View financial data" and "Manage orders".
const PACKAGE = 'com.adarshwilson.lamplight';
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const enc = s => b64url(new TextEncoder().encode(s));

// A signed service-account token, exchanged for a one-hour Google access token for one API.
export async function accessToken(sa, scope = 'https://www.googleapis.com/auth/androidpublisher') {
  const now = Math.floor(Date.now() / 1000);
  const unsigned = enc(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + enc(JSON.stringify({
    iss: sa.client_email, scope,
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
  }));
  const der = Uint8Array.from(atob(sa.private_key.replace(/-----[^-]+-----|\s/g, '')), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned));
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: unsigned + '.' + b64url(sig) }),
  });
  if (!r.ok) throw new Error(`Google sign-in ${r.status}`);
  return (await r.json()).access_token;
}

// Resolves to 'ok', 'bad' (not a purchase, or cancelled) or 'down' (not set up, or Google unreachable).
export async function checkPlay(token, env) {
  if (!env.PLAY_SERVICE_ACCOUNT) return 'down';
  try {
    const auth = { authorization: `Bearer ${await accessToken(JSON.parse(env.PLAY_SERVICE_ACCOUNT))}` };
    const url = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${env.PLAY_PACKAGE || PACKAGE}`
      + `/purchases/products/${env.PLAY_PRODUCT_ID || 'quiz_pass'}/tokens/${encodeURIComponent(token)}`;
    const r = await fetch(url, { headers: auth });
    if (r.status === 400 || r.status === 404 || r.status === 410) return 'bad';
    if (!r.ok) throw new Error(`Play ${r.status}`);
    const d = await r.json();
    // 0 is purchased, 1 cancelled, 2 pending
    if (d.purchaseState !== 0) return 'bad';
    // the app acknowledges too; Google refunds a purchase nobody acknowledges within three days
    if (d.acknowledgementState === 0) await fetch(url + ':acknowledge', { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: '{}' }).catch(() => {});
    return 'ok';
  } catch (e) {
    console.error(`Play purchase: ${e.message}`);
    return 'down';
  }
}
