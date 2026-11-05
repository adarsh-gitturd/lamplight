/* the journal: dated entries a reader writes, or carries over from their verse notes, kept in
   U.journal (newest last) and shown by day, week, month or year. Like every other mark it
   needs an account, and syncs with the rest of the reader's marks. */
const J_VIEWS = [['day', 'Day'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year']];
const jView = () => J_VIEWS.some(([k]) => k === S.jview) ? S.jview : 'week';
const jid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const dayStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
// weeks start on Monday
const weekStart = d => { const x = dayStart(d); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const fmt = (d, o) => d.toLocaleDateString(undefined, o);
const timeOf = d => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

// the group an entry falls in for a view, and that group's heading
function jGroup(d, view) {
  const now = new Date(), days = Math.round((dayStart(now) - dayStart(d)) / 864e5);
  if (view === 'day') {
    const label = fmt(d, { weekday: 'long', day: 'numeric', month: 'long', ...(d.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}) });
    return [dayStart(d).getTime(), days === 0 ? `Today · ${label}` : days === 1 ? `Yesterday · ${label}` : label];
  }
  if (view === 'week') {
    const w = weekStart(d), ago = Math.round((weekStart(now) - w) / 6048e5);
    return [w.getTime(), ago === 0 ? 'This week' : ago === 1 ? 'Last week' : `Week of ${fmt(w, { day: 'numeric', month: 'long', ...(w.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}) })}`];
  }
  if (view === 'month') return [new Date(d.getFullYear(), d.getMonth()).getTime(), fmt(d, { month: 'long', year: 'numeric' })];
  return [d.getFullYear(), String(d.getFullYear())];
}
// the date beside an entry says what its group heading does not
function jWhen(d, view) {
  if (view === 'day') return [timeOf(d), ''];
  if (view === 'week') return [fmt(d, { weekday: 'short' }), timeOf(d)];
  return [String(d.getDate()), fmt(d, view === 'year' ? { month: 'short' } : { weekday: 'short' })];
}
function jEntry(e, view) {
  const d = new Date(e.at), [big, small] = jWhen(d, view);
  return `<article class="jent${view === 'year' ? ' brief' : ''}" id="j-${e.id}">
    <div class="jwhen"><b>${esc(big)}</b>${small ? `<span>${esc(small)}</span>` : ''}</div>
    <div class="jcard">
      ${e.ref ? `<button class="jref" data-go="${e.ref}">${esc(refLabel(e.ref))}${e.from ? ' · from your verse note' : ''}</button>` : ''}
      ${e.quote ? `<blockquote class="jq">${esc(e.quote)}</blockquote>` : ''}
      <div class="jtext">${esc(e.text)}</div>
      <div class="jtools"><button data-j="edit" data-id="${e.id}">Edit</button><button data-j="del" data-id="${e.id}">Delete</button></div>
    </div></article>`;
}
// verse notes that are not in the journal yet
const looseNotes = () => Object.keys(U.notes).filter(k => U.notes[k].trim() && !U.journal.some(e => e.from === k));

function vJournal() {
  if (!canSave()) { view().innerHTML = lockedHTML('magdalen', 'Journal', 'Journals'); return; }
  U.journal ||= [];
  const by = jView(), all = [...U.journal].sort((a, b) => b.at - a.at), loose = looseNotes();
  const first = all.at(-1), sub = all.length ? `${all.length} entr${all.length > 1 ? 'ies' : 'y'} since ${fmt(new Date(first.at), { month: 'long', year: 'numeric' })}.` : 'Prayers, thanks and what God is teaching you, kept day by day.';
  const groups = [];
  for (const e of all) {
    const [k, label] = jGroup(new Date(e.at), by);
    if (groups.at(-1)?.k !== k) groups.push({ k, label, items: [] });
    groups.at(-1).items.push(e);
  }
  view().innerHTML = `${pageHead('magdalen', 'Journal', sub)}<div class="wrap pagebody journal">
  <section class="block jnew">
    <label class="kick" for="jtext">${esc(fmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long' }))}</label>
    <textarea id="jtext" class="mynote" maxlength="8000" placeholder="What is on your heart today? A prayer, something you are thankful for, a verse that stayed with you…"></textarea>
    <div class="jrow"><input id="jref" class="field" maxlength="40" placeholder="Link a verse, if you like: Psalm 23 or John 3:16" autocomplete="off"><button class="btn solid" data-j="add">Save to journal</button></div>
    <p class="status" id="jst" role="status"></p>
  </section>
  ${loose.length ? `<section class="block jimport"><p>You have <b>${loose.length}</b> verse note${loose.length > 1 ? 's' : ''} not in your journal yet.</p><button class="btn" data-j="import">Add ${loose.length > 1 ? 'them' : 'it'} to the journal</button></section>` : ''}
  ${all.length ? `<div class="jbar"><div class="seg" role="group" aria-label="Show the journal by">${J_VIEWS.map(([k, l]) => `<button data-j="view" data-v="${k}" class="${by === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
  <div class="jline">${groups.map(g => `<section class="jgroup"><h2 class="jhead">${esc(g.label)}<small>${g.items.length} entr${g.items.length > 1 ? 'ies' : 'y'}</small></h2>${g.items.map(e => jEntry(e, by)).join('')}</section>`).join('')}</div>`
    : '<p class="empty jempty">Your first entry will appear here. Come back to it next week, next month, next year, and see how far you have come.</p>'}
  </div>`;
}
// the verse's own words, kept with the entry
async function quoteOf(ref) {
  if (!parseRef(ref)?.v) return '';
  const t = (await passage(ref, readTr()).catch(() => [])).map(v => v.t).join(' ');
  return t.length > 420 ? t.slice(0, 400).replace(/\s+\S*$/, '') + '…' : t;
}
async function addEntry(text, ref = '', from = '') {
  const e = { id: jid(), at: Date.now(), text, ...(ref ? { ref, quote: await quoteOf(ref) } : {}), ...(from ? { from } : {}) };
  (U.journal ||= []).push(e); saveUser();
  return e;
}
const JACT = {
  async add() {
    if (!needAccount('keep a journal')) return;
    const text = $('#jtext').value.trim(), q = $('#jref').value.trim(), st = $('#jst');
    if (!text) { st.textContent = 'Write something first.'; return $('#jtext').focus(); }
    const ref = q ? parseQuery(q) : '';
    if (q && !ref) { st.textContent = `“${q}” is not a verse Lamplight knows. Try Psalm 23 or John 3:16.`; return; }
    await addEntry(text, ref);
    vJournal(); toast('Saved to your journal');
  },
  view(el) { S.jview = el.dataset.v; saveSet(); vJournal(); },
  edit(el) {
    const e = U.journal.find(x => x.id === el.dataset.id), card = $(`#j-${e.id} .jcard`);
    card.querySelector('.jtext').outerHTML = `<textarea class="mynote jedit" maxlength="8000">${esc(e.text)}</textarea>`;
    card.querySelector('.jtools').innerHTML = `<button class="on" data-j="save" data-id="${e.id}">Save</button><button data-j="cancel">Cancel</button>`;
    card.querySelector('.jedit').focus();
  },
  save(el) {
    const e = U.journal.find(x => x.id === el.dataset.id), v = $(`#j-${e.id} .jedit`).value.trim();
    if (!v) return toast('An entry needs some words. Delete it instead.');
    e.text = v; saveUser(); vJournal();
  },
  cancel() { vJournal(); },
  del(el) {
    // the first tap asks, the second deletes
    if (!el.classList.contains('sure')) { el.classList.add('sure'); el.textContent = 'Delete for good?'; return; }
    U.journal = U.journal.filter(x => x.id !== el.dataset.id); saveUser(); vJournal(); toast('Entry deleted');
  },
  async import(el) {
    el.disabled = true; el.textContent = 'Adding…';
    for (const k of looseNotes()) await addEntry(U.notes[k].trim(), k, k);
    vJournal(); toast('Your verse notes are in the journal');
  },
  // from the My note tab beside a verse
  async fromnote(el) {
    if (!needAccount('keep a journal')) return;
    const k = selKeys()[0], text = (U.notes[k] || '').trim();
    if (!text) return toast('Write a note first, then add it to your journal.');
    const had = U.journal?.find(e => e.from === k);
    if (had) { had.text = text; saveUser(); }
    else await addEntry(text, `${R.b}.${R.c}.${R.sel}${R.end > R.sel ? '-' + R.end : ''}`, k);
    el.textContent = 'In your journal ✓'; toast(had ? 'Journal entry updated' : 'Added to your journal');
  },
};
