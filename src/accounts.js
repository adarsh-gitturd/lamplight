/* accounts. Firebase Auth signs readers in. users/{uid} holds a reader's name, age group
   (accounts made before version 1.3 hold a date of birth instead) and, under 18, whether a
   parent has confirmed the account; users/{uid}/data/state holds their marks. The apps open
   on the welcome screen; the website opens on the Bible with a Sign in button. Guests can
   read everything, but quizzes, paid plans and saving need an account, and a child's or
   teen's account waits for a parent before it can save. */
// The Firebase web app's settings, from the Firebase console under Project settings > Your apps.
// With apiKey left empty, sign-in runs against the local emulators instead (npm run emulators).
const FIREBASE = { apiKey: 'AIzaSyADX8FrfSNprinbhJvhQPe99Fg80cHv6Z8', authDomain: 'bible-test-ed96c.firebaseapp.com', projectId: 'bible-test-ed96c', appId: '1:959600442269:web:61418a63e5e87e80528d74' };
const EMULATED = !FIREBASE.apiKey;
// the consent email links back here: the website itself, or the public site from the apps
const site = () => API || location.origin;
const policyLink = (label = 'privacy policy') => `<a href="${site()}/privacy.html" target="_blank" rel="noopener">${label}</a>`;
const USER_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 20c.9-3.6 3.8-5.6 7.2-5.6s6.3 2 7.2 5.6"/></svg>';
const GOOGLE_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3Z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14Z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4 5.6-4Z"/></svg>';

let FBX = null, ME = null, authReady = false, consenting = false;
function fb() {
  // the Claude viewer keeps its own sync and cannot reach Firebase
  if (FBX || !window.FB || window.claude?.use) return FBX;
  try {
    const app = FB.initializeApp(EMULATED ? { apiKey: 'demo-key', authDomain: 'localhost', projectId: 'demo-lamplight' } : FIREBASE);
    const auth = FB.initializeAuth(app, { persistence: [FB.indexedDBLocalPersistence, FB.browserLocalPersistence] });
    const db = FB.initializeFirestore(app, { localCache: FB.persistentLocalCache({ tabManager: FB.persistentMultipleTabManager() }) });
    if (EMULATED) {
      // the Android emulator reaches this computer at 10.0.2.2
      const host = window.Capacitor?.getPlatform?.() === 'android' ? '10.0.2.2' : 'localhost';
      FB.connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
      FB.connectFirestoreEmulator(db, host, 8080);
    }
    FBX = { auth, db };
  } catch (e) { console.error('Accounts:', e); }
  return FBX;
}
const accounts = () => !!FBX;
const ageGroup = () => ME?.group || S.age || 'adult';
// without accounts (the Claude viewer) everything works as before
const canSave = () => !accounts() || (!!ME && !ME.incomplete && ME.consent !== 'pending');
// people under 18 cannot buy; a parent buys on their own account
const buyer = () => !accounts() || (!!ME && !ME.incomplete && !ME.minor);
const idToken = () => FBX?.auth.currentUser?.getIdToken() || Promise.resolve('');
const GOOGLE = () => !API || !!window.Capacitor?.isPluginAvailable?.('FirebaseAuthentication');

const AUTH_ERRORS = {
  'auth/invalid-email': 'That email address does not look right.',
  'auth/missing-email': 'Enter your email address.',
  'auth/missing-password': 'Enter your password.',
  'auth/invalid-credential': 'That email and password do not match an account.',
  'auth/wrong-password': 'That email and password do not match an account.',
  'auth/user-not-found': 'That email and password do not match an account.',
  'auth/email-already-in-use': 'An account already uses that email. Sign in instead.',
  'auth/weak-password': 'Choose a password of at least 8 characters.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes, then try again.',
  'auth/network-request-failed': 'You seem to be offline. Check your connection and try again.',
  'auth/invalid-action-code': 'This link has expired or was already used. Ask for a new one.',
  'auth/expired-action-code': 'This link has expired. Ask for a new one.',
  'auth/requires-recent-login': 'For your safety, sign in again first.',
  'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '',
  'permission-denied': 'That could not be saved. Check the details and try again.',
};
const authError = e => AUTH_ERRORS[e?.code] ?? (/cancel/i.test(e?.message || '') ? '' : 'Something went wrong. Please try again.');

/* profile and marks */
async function loadProfile(user) {
  const base = { uid: user.uid, email: user.email || '', name: user.displayName || '' };
  let snap;
  try { snap = await FB.getDoc(FB.doc(FBX.db, 'users', user.uid)); } catch {
    // offline before the profile was ever fetched here: the last one this device saw
    const last = load('lamp.me', {});
    return last.uid === user.uid ? last : { ...base, incomplete: true };
  }
  if (!snap.exists()) return { ...base, incomplete: true };
  const d = snap.data(), birth = d.birth?.toDate().toISOString().slice(0, 10);
  const group = AGES[d.group] ? d.group : birth ? groupOf(birth) : 'adult';
  const me = { ...base, name: d.name || base.name, group, minor: d.group ? minorGroup(group) : !birth || isMinor(birth), consent: d.consent, parentEmail: d.parentEmail || '' };
  put('lamp.me', me);
  return me;
}
// a guest's marks on this device join the account the first time it signs in here
function mergeMarks(acct, guest) {
  const out = { ...acct };
  for (const k of ['hl', 'bm', 'notes', 'read', 'planDone']) out[k] = { ...guest[k], ...acct[k] };
  out.guide = { ...guest.guide };
  for (const [g, done] of Object.entries(acct.guide || {})) out.guide[g] = { ...out.guide[g], ...done };
  out.plan = acct.plan || guest.plan; out.last = acct.last || guest.last;
  // the place in each library book is whichever was read more recently; the room is the account's once chosen
  out.bk = { ...guest.bk };
  for (const [k, at] of Object.entries(acct.bk || {})) if (!out.bk[k] || at.at > out.bk[k].at) out.bk[k] = at;
  out.room = acct.room || guest.room || null;
  // the pages each has been to, newest first, with each one kept once
  out.seen = [...(acct.seen || []), ...(guest.seen || [])].sort((x, y) => y.at - x.at).filter((x, i, l) => l.findIndex(y => y.t === x.t && y.id === x.id) === i).slice(0, 84);
  // the history from both, each visit once; what is saved to My Corner from both, ten of each kind
  out.hist = [...(acct.hist || []), ...(guest.hist || [])].sort((x, y) => y.at - x.at).filter((x, i, l) => !i || x.at !== l[i - 1].at || x.k !== l[i - 1].k).slice(0, 500);
  const keep = [...(acct.keep || []), ...(guest.keep || [])].sort((x, y) => y.at - x.at).filter((x, i, l) => l.findIndex(y => y.t === x.t && y.id === x.id) === i);
  out.keep = [...new Set(keep.map(x => x.t))].flatMap(t => keep.filter(x => x.t === t).slice(0, 10));
  out.asks = [...(acct.asks || []), ...(guest.asks || [])].slice(0, 20);
  out.journal = [...(acct.journal || []), ...(guest.journal || []).filter(e => !acct.journal?.some(x => x.id === e.id))];
  return out;
}
async function syncState() {
  syncRef = null;
  if (!canSave() || !ME) return;
  const ref = FB.doc(FBX.db, 'users', ME.uid, 'data', 'state'), mine = U.owner === ME.uid;
  let remote = null;
  try {
    const snap = await FB.getDoc(ref);
    if (snap.exists()) remote = { ...structuredClone(U_DEF), ...JSON.parse(snap.data().json) };
  } catch {
    // offline: keep this device's own marks, and never push someone else's over the account
    if (!mine) return;
  }
  if (remote && (!mine || remote.at > U.at)) U = U.owner ? remote : mergeMarks(remote, U);
  else if (!mine && U.owner) U = structuredClone(U_DEF);
  U.owner = ME.uid;
  syncRef = { set: v => FB.setDoc(ref, v) };
  saveUser();
}
function signedOut() {
  U = structuredClone(U_DEF); put('lamp.user', U);
  try { localStorage.removeItem('lamp.me'); } catch { /* private window */ }
  syncRef = null; PASS = null; EXTRA = null; TIER = '';
}
function applyAge() {
  const g = ageGroup(), r = document.documentElement;
  for (const k in AGES) r.classList.toggle('age-' + k, k === g);
  // older readers start with larger, roomier text, once; they can change it afterwards
  if (g === 'aged' && !S.agedSet) { S.agedSet = 1; Object.assign(S, AGED_READING); saveSet(); setTheme(); }
  $$('[data-nav="qa"]').forEach(b => { b.hidden = g === 'child'; });
  $$('[data-nav="stories"]').forEach(b => { b.hidden = g !== 'child'; });
  fitNav();
  const a = $('#acctbtn');
  if (a) { a.classList.toggle('in', !!ME); a.setAttribute('aria-label', ME ? 'Your account' : 'Sign in'); a.innerHTML = ME?.name ? `<span>${esc(ME.name.trim()[0].toUpperCase())}</span>` : USER_IC; }
}

/* visits and sign-ins, counted for the owner's admin page; privacy.html says what is kept */
const ADMIN_EMAIL = 'adarshwilsona@gmail.com';
const isAdmin = () => ME?.email?.toLowerCase() === ADMIN_EMAIL;
function visitorId() {
  let v = '';
  try { v = localStorage.getItem('lamp.vid') || ''; if (!v) { v = crypto.randomUUID().replace(/-/g, ''); localStorage.setItem('lamp.vid', v); } } catch { /* private window */ }
  return v;
}
async function track(kind) {
  const visitor = visitorId();
  if (!visitor) return;
  // a visit counts once per session, however many pages it opens
  if (kind === 'visit') { try { if (sessionStorage.getItem('lamp.seen')) return; sessionStorage.setItem('lamp.seen', '1'); } catch { /* private window */ } }
  const platform = window.Capacitor?.getPlatform?.() || 'web';
  fetch(API + '/api/visit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, platform, visitor, token: await idToken().catch(() => '') }) }).catch(() => {});
}

function initAccounts() {
  if (!fb()) return initSync();
  const q = new URLSearchParams(location.search);
  if (q.get('consent') && FB.isSignInWithEmailLink(FBX.auth, location.href)) { consenting = true; welcome('consent'); }
  FB.onAuthStateChanged(FBX.auth, async user => {
    if (consenting) return;
    const first = !authReady; authReady = true;
    if (!user) {
      if (first) track('visit');
      if (ME) signedOut();
      ME = null; applyAge();
      // the apps open on the welcome screen until the reader signs in or chooses to be a guest
      if (first && API && !S.welcomed) welcome('home');
      // the admin page waits for this first answer before it decides what to show
      if (!first || current === 'admin') route(false);
      return;
    }
    ME = await loadProfile(user);
    // a new account is counted once its profile is saved (saveProfile)
    if (first) track('visit'); else if (!ME.incomplete) track('signin');
    applyAge();
    await syncState();
    if (ME.incomplete) welcome('profile');
    else if (W.open && ['home', 'signin', 'signup', 'guest', 'profile'].includes(W.screen)) closeWelcome();
    if (buyer()) loadPass().then(p => { if (p && ['quiz', 'plans', 'support', 'account'].includes(current)) route(false); });
    route(false);
  });
}
async function signOutNow() {
  await FB.signOut(FBX.auth).catch(() => {});
  toast('Signed out');
  go('today');
}

/* the welcome screen: sign in, create an account, or read as a guest */
// shown in small type on the first screen, so testers know which version they have; update with each release
const RELEASE = { name: 'Version 7', notes: ['A library beside the Bible: 37 Christian classics, from Augustine and Bunyan to Spurgeon and Murray, free to read', 'Your own reading room, with the book on your desk open where you left it', 'Children\'s shelves with Bible stories, pictures and songs for young readers'] };
const W = { open: false, screen: 'home', note: '', closable: true };
const PAINTINGS = ['starry', 'morning', 'sierra'];
function welcome(screen = 'home', note = '') {
  const el = $('#welcome');
  W.screen = screen; W.note = note;
  // the first screen in the apps has no close button: the reader chooses how to come in
  if (!W.open) W.closable = !(API && !S.welcomed && !ME) || screen === 'consent';
  if (!W.open) {
    el.innerHTML = `<div class="wl-bg">${PAINTINGS.map((k, i) => `<img src="art/${k}.webp" alt="" class="wl-art${i ? '' : ' on'}" decoding="async">`).join('')}</div>
      <div class="wl-glow" aria-hidden="true"></div><div class="wl-card" role="dialog" aria-modal="true" aria-labelledby="wl-h"><div class="wl-in" id="wl-in"></div></div>`;
    el.hidden = false; W.open = true; document.body.classList.add('welcoming');
    clearInterval(W.t);
    let i = 0;
    W.t = setInterval(() => { const arts = $$('.wl-art'); arts[i]?.classList.remove('on'); i = (i + 1) % arts.length; arts[i]?.classList.add('on'); }, 9000);
  }
  renderWelcome();
}
function closeWelcome() {
  const el = $('#welcome');
  clearInterval(W.t); W.open = false; el.hidden = true; el.innerHTML = '';
  document.body.classList.remove('welcoming');
}
const wField = (id, label, type, ac, extra = '') => `<label class="wl-f"><span>${label}</span><input id="${id}" name="${id}" type="${type}" autocomplete="${ac}" required ${extra}></label>`;
// the age groups as choices in a form; a child or teen also gives a parent's email
const groupPick = () => `<fieldset class="wl-pick"><legend>Who is reading?</legend><div class="wl-ages pick">${Object.entries(AGES).map(([k, a]) => `<label class="wl-age"><input type="radio" name="wgroup" value="${k}" required><img src="art/${a.art}-s.webp" alt="" decoding="async"><b>${esc(a.name)}</b><span>${esc(a.range)}</span></label>`).join('')}</div></fieldset>`;
const firstName = n => (n || '').trim().split(/\s+/)[0];
function renderWelcome() {
  const box = $('#wl-in'), s = W.screen;
  const back = to => `<button type="button" class="wl-back" data-w="screen" data-to="${to}" aria-label="Back">${IC.left}</button>`;
  const close = W.closable && s !== 'consent' ? `<button type="button" class="wl-x" data-w="close" aria-label="Close">${IC.x}</button>` : '';
  const brand = `<div class="wl-brand"><span class="wl-lamp">${IC.lamp}</span><h1 id="wl-h">Lamplight</h1></div>`;
  const err = '<p class="wl-err" id="wl-err" role="alert"></p>';
  // Google comes first, above the email form
  const google = GOOGLE() ? `<button type="button" class="wl-btn ghost wl-g" data-w="google">${GOOGLE_IC}Continue with Google</button><div class="wl-or"><span>or use your email</span></div>` : '';
  const screens = {
    home: () => `${close}${brand}<p class="wl-verse">“Your word is a lamp to my feet and a light to my path.”<cite>Psalm 119:105</cite></p>
      ${W.note ? `<p class="wl-note">${esc(W.note)}</p>` : ''}
      <div class="wl-acts"><button class="wl-btn" data-w="screen" data-to="signup">Create an account</button><button class="wl-btn ghost" data-w="screen" data-to="signin">Sign in</button>
      <button class="wl-link" data-w="screen" data-to="guest">Continue as a guest</button></div>
      <p class="wl-small">Guests can read the whole Bible and every study note. Quizzes, saving and paid plans need a free account.</p>
      <div class="wl-ver"><b>${RELEASE.name}</b><ul>${RELEASE.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>`,
    signin: () => `${back('home')}${close}<h2 id="wl-h" class="wl-h">Welcome back</h2>
      ${google}<form class="wl-form" data-wf="signin">${wField('wemail', 'Email', 'email', 'email', 'maxlength="200"')}${wField('wpw', 'Password', 'password', 'current-password')}
      <button type="button" class="wl-link sm" data-w="screen" data-to="forgot">Forgot your password?</button>${err}<button class="wl-btn" type="submit">Sign in</button></form>
      <p class="wl-small">New here? <button class="wl-link in" data-w="screen" data-to="signup">Create an account</button></p>`,
    signup: () => `${back('home')}${close}<h2 id="wl-h" class="wl-h">Create your account</h2>
      ${google}<form class="wl-form" data-wf="signup">${wField('wname', 'Your name', 'text', 'name', 'maxlength="60"')}${wField('wemail', 'Email', 'email', 'email', 'maxlength="200"')}
      ${wField('wpw', 'Password', 'password', 'new-password', 'minlength="8"')}${groupPick()}
      ${err}<button class="wl-btn" type="submit">Create account</button><p class="wl-small">See how Lamplight keeps your information in the ${policyLink()}.</p></form>
      <p class="wl-small">Already have an account? <button class="wl-link in" data-w="screen" data-to="signin">Sign in</button></p>`,
    profile: () => `${close}<h2 id="wl-h" class="wl-h">${ME?.name ? `Hello, ${esc(firstName(ME.name))}` : 'One more step'}</h2><p class="wl-sub">Choose your age group, and Lamplight will put forward stories and topics for it. It cannot be changed later.</p>
      <form class="wl-form" data-wf="profile">${ME?.name ? '' : wField('wname', 'Your name', 'text', 'name', 'maxlength="60"')}${groupPick()}
      ${err}<button class="wl-btn" type="submit">Continue</button></form>
      <button class="wl-link" data-w="signout">Sign out</button>`,
    forgot: () => `${back('signin')}${close}<h2 id="wl-h" class="wl-h">Reset your password</h2><p class="wl-sub">Enter your email and we will send you a link to choose a new password.</p>
      <form class="wl-form" data-wf="forgot">${wField('wemail', 'Email', 'email', 'email', 'maxlength="200"')}${err}<button class="wl-btn" type="submit">Send the link</button></form>`,
    sent: () => `${close}<h2 id="wl-h" class="wl-h">Check your email</h2><p class="wl-sub">${esc(W.note)}</p><div class="wl-acts"><button class="wl-btn" data-w="screen" data-to="signin">Back to sign in</button></div>`,
    guest: () => `${back('home')}${close}<h2 id="wl-h" class="wl-h">Who is reading?</h2><p class="wl-sub">Lamplight puts forward different stories and topics for each age. You can change this at any time.</p>
      <div class="wl-ages">${Object.entries(AGES).map(([k, a]) => `<button class="wl-age${S.age === k ? ' on' : ''}" data-w="guest" data-age="${k}"><img src="art/${a.art}-s.webp" alt="" decoding="async"><b>${esc(a.name)}</b><span>${esc(a.range)}</span></button>`).join('')}</div>`,
    // a child or teen gives a parent's email the first time they try to save or play
    parent: () => `${close}<h2 id="wl-h" class="wl-h">Ask a parent</h2>
      <p class="wl-sub">Because you are under 18, a parent or guardian needs to approve your account before you can ${esc(W.note || 'save or play quizzes')}. We will email them a link.</p>
      <form class="wl-form" data-wf="parent">${wField('wparentemail', 'A parent or guardian\'s email', 'email', 'off', 'maxlength="200"')}${err}<button class="wl-btn" type="submit">Email my parent</button></form>
      <div class="wl-acts"><button class="wl-link" data-w="close">Not now, keep reading</button></div>`,
    pending: () => `${close}<h2 id="wl-h" class="wl-h">Waiting for your parent</h2>
      <p class="wl-sub">We emailed <b>${esc(ME?.parentEmail || '')}</b> a link to confirm your account. Once they open it, you can save your highlights, notes and quiz scores.</p>
      ${W.note ? `<p class="wl-note">${esc(W.note)}</p>` : ''}${err}<div class="wl-acts"><button class="wl-btn" data-w="close">Keep reading</button><button class="wl-btn ghost" data-w="resend">Send the email again</button><button class="wl-link" data-w="signout">Sign out</button></div>`,
    consent: () => `${brand}<h2 id="wl-h" class="wl-h">Confirm your child's account</h2><p class="wl-sub">Your child asked to create a Lamplight account. To confirm it, enter the email address this link was sent to.</p>
      <form class="wl-form" data-wf="consent">${wField('wemail', 'Your email', 'email', 'email', 'maxlength="200"')}${err}<button class="wl-btn" type="submit">Confirm the account</button></form>
      <p class="wl-small">Lamplight keeps your child's name, email, age group and their own highlights, notes and quiz scores, so they can use them on any device. You can ask us to delete the account at any time from the Contact page.</p>`,
    consented: () => `${brand}<h2 id="wl-h" class="wl-h">Thank you</h2><p class="wl-sub">${esc(W.note)}</p><div class="wl-acts"><button class="wl-btn" data-w="close">Open Lamplight</button></div>`,
  };
  box.innerHTML = screens[s === 'pending' && !ME?.parentEmail ? 'parent' : s]();
  box.classList.remove('wl-enter'); void box.offsetWidth; box.classList.add('wl-enter');
  box.querySelector('input')?.focus({ preventScroll: true });
}
const wErr = m => { const e = $('#wl-err'); if (e) e.textContent = m; };
async function busy(form, fn) {
  const b = form.querySelector('[type="submit"]'), label = b.textContent;
  b.disabled = true; b.textContent = 'One moment…'; wErr('');
  try { await fn(); } catch (e) { console.error(e); wErr(authError(e)); } finally { if (b.isConnected) { b.disabled = false; b.textContent = label; } }
}
// a child's or teen's account starts out waiting; they are asked for a parent's email later
async function saveProfile(user, name, group) {
  await FB.setDoc(FB.doc(FBX.db, 'users', user.uid), { name, group, consent: minorGroup(group) ? 'pending' : 'none', created: FB.serverTimestamp() });
  ME = await loadProfile(user);
  track('signin');
  applyAge(); await syncState();
  closeWelcome(); toast(`Welcome, ${firstName(ME.name)}`);
  route(false);
}
// the parent's link signs them in by email, which proves the address is theirs
const askParent = (uid, email) => FB.sendSignInLinkToEmail(FBX.auth, email, { url: `${site()}/?consent=${uid}`, handleCodeInApp: true });
const FORMS = {
  async signin(f) {
    await FB.signInWithEmailAndPassword(FBX.auth, f.wemail.value.trim(), f.wpw.value);
  },
  async signup(f) {
    const name = f.wname.value.trim(), email = f.wemail.value.trim(), group = f.wgroup.value;
    if (!name) return wErr('Enter your name.');
    if (f.wpw.value.length < 8) return wErr('Choose a password of at least 8 characters.');
    if (!AGES[group]) return wErr('Choose who is reading.');
    const cred = await FB.createUserWithEmailAndPassword(FBX.auth, email, f.wpw.value);
    await FB.updateProfile(cred.user, { displayName: name });
    await saveProfile(cred.user, name, group);
  },
  async profile(f) {
    const user = FBX.auth.currentUser, name = (f.wname?.value || ME?.name || '').trim().slice(0, 60), group = f.wgroup.value;
    if (!name) return wErr('Enter your name.');
    if (!AGES[group]) return wErr('Choose who is reading.');
    await saveProfile(user, name, group);
  },
  async parent(f) {
    const parent = f.wparentemail.value.trim();
    if (!parent || parent.toLowerCase() === (ME.email || '').toLowerCase()) return wErr('Enter your parent or guardian\'s email, not your own.');
    await FB.updateDoc(FB.doc(FBX.db, 'users', ME.uid), { parentEmail: parent });
    ME.parentEmail = parent; put('lamp.me', ME);
    await askParent(ME.uid, parent);
    W.note = ''; W.screen = 'pending'; renderWelcome();
    if (current === 'account') route(false);
  },
  async forgot(f) {
    const email = f.wemail.value.trim();
    await FB.sendPasswordResetEmail(FBX.auth, email);
    W.note = `If an account uses ${email}, a link to reset its password is on its way.`; W.screen = 'sent'; renderWelcome();
  },
  async consent(f) {
    const child = new URLSearchParams(location.search).get('consent');
    const cred = await FB.signInWithEmailLink(FBX.auth, f.wemail.value.trim(), location.href);
    const r = await fetch(API + '/api/consent', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: await cred.user.getIdToken(), child }) });
    const d = await r.json().catch(() => ({}));
    await FB.signOut(FBX.auth);
    if (!r.ok) return wErr(d.code === 'not_parent' ? 'This link was sent to a different email address.' : 'The account could not be confirmed right now. Try the link again in a minute.');
    try { history.replaceState({ d: 0 }, '', location.pathname + '#today'); } catch { /* sandboxed */ }
    consenting = false;
    W.note = `${d.name ? `${d.name}'s` : 'Your child\'s'} account is confirmed. They can now save their highlights, notes and quiz scores.`;
    W.screen = 'consented'; W.closable = true; renderWelcome();
  },
};
const WACT = {
  close() { consenting = false; closeWelcome(); route(false); },
  screen(el) { W.screen = el.dataset.to; W.note = ''; renderWelcome(); },
  guest(el) { S.age = el.dataset.age; S.welcomed = 1; saveSet(); applyAge(); closeWelcome(); route(false); },
  signout() { closeWelcome(); signOutNow(); },
  async resend() {
    try { await askParent(ME.uid, ME.parentEmail); W.note = 'Sent. Ask your parent to check their inbox and spam folder.'; renderWelcome(); } catch (e) { wErr(authError(e)); }
  },
  async google() {
    try {
      if (API) {
        // the apps sign in with the phone's own Google account, then hand the token to Firebase
        const r = await Capacitor.nativePromise('FirebaseAuthentication', 'signInWithGoogle', {});
        await FB.signInWithCredential(FBX.auth, FB.GoogleAuthProvider.credential(r.credential?.idToken));
      } else await FB.signInWithPopup(FBX.auth, new FB.GoogleAuthProvider(), FB.browserPopupRedirectResolver);
    } catch (e) { wErr(authError(e)); }
  },
};
function welcomeEvents() {
  const el = $('#welcome');
  el.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('[data-w]');
    if (b) WACT[b.dataset.w]?.(b);
  });
  el.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    busy(f, () => FORMS[f.dataset.wf](f));
  });
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && W.closable) { e.stopPropagation(); closeWelcome(); } });
}

/* asked from anywhere a guest tries to save, play or buy */
function needAccount(what) {
  if (canSave()) return true;
  if (ME?.incomplete) welcome('profile');
  else if (ME?.consent === 'pending') welcome('pending', ME.parentEmail ? '' : what);
  else welcome('home', `Create a free account or sign in to ${what}.`);
  return false;
}
function lockedHTML(art, title, what) {
  const pending = ME?.consent === 'pending';
  return `${pageHead(art, title, pending ? 'Waiting for your parent to confirm your account.' : `${what} need a free account.`)}<div class="wrap pagebody"><section class="block acct-lock">
    <p class="qa-lead">${pending ? ME.parentEmail ? `We emailed <b>${esc(ME.parentEmail)}</b>. Once your parent opens the link, ${what.toLowerCase()} will open here.` : `A parent or guardian needs to approve your account first. Once they do, ${what.toLowerCase()} will open here.` : 'Reading the Bible, the study notes and the topics is free for everyone. Make an account to play quizzes, save highlights and notes, follow reading plans and unlock paid plans.'}</p>
    <div class="askrow">${pending ? `<button class="btn solid" data-act="pending">${ME.parentEmail ? 'Send the email again' : 'Ask a parent'}</button>` : '<button class="btn solid" data-act="signup">Create an account</button><button class="btn" data-act="signin">Sign in</button>'}</div></section></div>`;
}

/* the account page */
function vAccount() {
  if (!accounts()) return vToday();
  if (!ME) {
    view().innerHTML = `${pageHead('wanderer', 'Reading as a guest', 'Everything in the Bible is open to you. Make an account to save and to play.')}<div class="wrap pagebody">
    <section class="block"><div class="askrow"><button class="btn solid" data-act="signup">Create an account</button><button class="btn" data-act="signin">Sign in</button></div></section>
    <section class="block"><h2 class="group-h">Who is reading?</h2><p class="qz-lead">Lamplight puts forward different stories and topics for each age.</p>
    <div class="acct-ages">${Object.entries(AGES).map(([k, a]) => `<button class="acct-age${ageGroup() === k ? ' on' : ''}" data-setage="${k}">${artImg(a.art, true)}<b>${esc(a.name)}</b><span>${esc(a.range)}</span></button>`).join('')}</div></section></div>`;
    return;
  }
  const a = AGES[ME.group] || AGES.adult, plan = PASS ? PLAN_INFO[TIER]?.name : '';
  view().innerHTML = `${pageHead(a.art, ME.name || 'Your account', esc(ME.email))}<div class="wrap pagebody">
  <section class="block acct-rows">
    ${isAdmin() ? '<div class="acct-row acct-admin"><span class="kick">Owner</span><b>Analytics</b><p>Visitors, sign-ins and where they come from, on the website and the apps.</p><button class="btn solid" data-go="admin">Open analytics</button></div>' : ''}
    <div class="acct-row"><span class="kick">Age group</span><b>${esc(a.name)} · ${esc(a.range.toLowerCase())}</b><p>${esc(a.line)}</p></div>
    ${ME.minor ? `<div class="acct-row"><span class="kick">Parent or guardian</span><b>${ME.parentEmail ? esc(ME.parentEmail) : 'Not asked yet'}</b><p>${ME.consent === 'ok' ? 'Confirmed your account.' : ME.parentEmail ? 'Has not confirmed your account yet.' : 'A parent needs to approve your account before you can save or play quizzes.'}</p>${ME.consent === 'ok' ? '' : `<button class="btn" data-act="pending">${ME.parentEmail ? 'Send the email again' : 'Ask a parent'}</button>`}</div>` : ''}
    ${ME.minor ? '' : `<div class="acct-row"><span class="kick">Plan</span><b>${plan ? esc(plan) : 'Free'}</b><p>${plan ? 'Works on every device you sign in to.' : 'Paid plans unlock more quizzes, packs and host mode.'}</p><button class="btn" data-go="${plan ? 'quiz' : 'support'}">${plan ? 'Go to quizzes' : 'See the plans'}</button></div>`}
  </section>
  <section class="block"><div class="askrow"><button class="btn" data-act="signout">Sign out</button></div><p class="src">Read the ${policyLink()}.</p></section>
  <section class="block acct-danger"><h2 class="group-h">Delete your account</h2><p class="qz-lead">This deletes your account, your highlights, notes, bookmarks and quiz scores. It cannot be undone.${plan ? ' Your paid plan cannot be moved to another account afterwards.' : ''}</p>
    <div id="delbox" class="askrow"><button class="btn" data-act="delask">Delete my account</button></div></section></div>`;
}
function deleteAsk() {
  const box = $('#delbox'), pw = FBX.auth.currentUser?.providerData.some(p => p.providerId === 'password');
  box.innerHTML = `${pw ? '<input id="delpw" class="field" type="password" autocomplete="current-password" placeholder="Your password" style="max-width:16rem">' : ''}<button class="btn danger" data-act="delnow">Delete for good</button><span class="status" id="delst" role="status"></span>`;
}
async function deleteNow() {
  const user = FBX.auth.currentUser, st = $('#delst'), pw = $('#delpw')?.value;
  st.textContent = 'Deleting…';
  try {
    if (pw !== undefined) await FB.reauthenticateWithCredential(user, FB.EmailAuthProvider.credential(user.email, pw));
    await FB.deleteDoc(FB.doc(FBX.db, 'users', user.uid, 'data', 'state'));
    await FB.deleteDoc(FB.doc(FBX.db, 'users', user.uid));
    await FB.deleteUser(user);
    toast('Your account was deleted'); go('today');
  } catch (e) {
    st.textContent = e?.code === 'auth/invalid-credential' || e?.code === 'auth/wrong-password' ? 'That password is not right.'
      : e?.code === 'auth/requires-recent-login' ? 'For your safety, sign out, sign in again, and then delete your account.' : authError(e);
  }
}

/* Bible stories, put forward for children and open to everyone */
const storyOf = id => STORIES.find(s => s.id === id);
const storyTile = s => `<button class="tile" data-go="story.${s.id}">${artImg(s.art, true)}<h3>${esc(s.title)}</h3><span class="cnt">${esc(refLabel(s.ref))}</span></button>`;
function vStories() {
  view().innerHTML = `${pageHead('eden', 'Bible stories', `${STORIES.length} favourite stories, told simply, to read alone or together. Each one has a passage to read, something to talk about and a short quiz.`)}<div class="wrap pagebody">
  <div class="tiles">${STORIES.map(storyTile).join('')}</div></div>`;
}
function vStory(id) {
  const s = storyOf(id);
  if (!s) return vStories();
  const i = STORIES.indexOf(s), next = STORIES[i + 1], best = U.quiz.best[`story.${id}`];
  view().innerHTML = `${pageHead(s.art, s.title, esc(refLabel(s.ref)), '<button class="back" data-go="stories">‹ All stories</button>', keepBtn('story', id))}<div class="wrap pagebody"><div class="story">
    ${s.tell.map(p => `<p>${esc(p)}</p>`).join('')}
    <blockquote class="keyv" id="keyv">&nbsp;<cite>${esc(refLabel(s.verse))}</cite></blockquote>
    <div class="story-think"><h3 class="kick">Talk about it</h3><p>${esc(s.think)}</p></div>
    <div class="askrow"><button class="btn solid" data-go="quiz.story.${id}">${best === undefined ? 'Take the quiz' : `Quiz again · best ${best} of 4`}</button><button class="btn" data-go="${s.ref}">Read it in the Bible</button>${next ? `<button class="btn" data-go="story.${next.id}">Next story ›</button>` : ''}</div>
  </div></div>`;
  passage(s.verse).then(v => { const e = $('#keyv'); if (e) e.firstChild.textContent = sentence(v.map(x => x.t).join(' ')); }).catch(() => {});
}
