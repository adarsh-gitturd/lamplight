/* Faith and life: the 130 questions of the Faith and Life FAQ as short lessons, each with a
   quiz to check what it taught. The lessons are written in src/faith/*.json and copied by
   src/build.py into data/faith.json; the public site and the apps only get lessons a
   reviewer has signed off ("reviewed"), and the local preview shows drafts too. */
const FAITH_TRACKS = [
  { id: 'believe', name: 'What Christians believe', line: 'The foundations of the faith, from who God is to the hope of a new creation.', art: 'ghent' },
  { id: 'differ', name: 'Where churches differ', line: 'Baptism, the Holy Spirit, worship and the end times, with each church’s own teaching.', art: 'pentecost' },
  { id: 'churches', name: 'Protestant churches', line: 'The Reformation, the great traditions and the churches of India.', art: 'monk' },
  { id: 'life', name: 'Faith and life', line: 'Identity, studies, work, relationships and hard times, for young people in India.', art: 'wanderer' },
];
const FAITH_TOPICS = [
  { id: 'believe-god', track: 'believe', name: 'God and Jesus', art: 'transfig' },
  { id: 'believe-saved', track: 'believe', name: 'Sin and salvation', art: 'prodigal' },
  { id: 'believe-bible', track: 'believe', name: 'The Bible, prayer and the Spirit', art: 'pentecost' },
  { id: 'believe-living', track: 'believe', name: 'Living as a Christian', art: 'samaritan' },
  { id: 'believe-hope', track: 'believe', name: 'Death and the life to come', art: 'emmaus' },
];
// the brief's age groups; children see only what is written for them
const CHILD_AGES = new Set(['All ages', '8–12']);
let FAITH = null;
async function loadFaith() {
  if (!FAITH) try { FAITH = await getJSON('faith.json'); } catch { FAITH = []; }
  return FAITH;
}
const faithFor = () => (FAITH || []).filter(x => ageGroup() !== 'child' || CHILD_AGES.has(x.ages));
const lessonOf = id => (FAITH || []).find(x => x.id === id);
const faqNum = n => String(n).padStart(3, '0');

// the Quizzes page's Faith and life section: one card per topic that has lessons
function faithHTML() {
  if (!FAITH) { loadFaith().then(() => { if (current === 'quiz') { const e = $('#faithqz'); if (e) e.outerHTML = faithHTML(); } }); return '<section class="block" id="faithqz"></section>'; }
  const L = faithFor(), topics = FAITH_TOPICS.filter(t => L.some(x => x.topic === t.id));
  if (!topics.length) return '<section class="block" id="faithqz"></section>';
  return `<section class="block" id="faithqz"><h2 class="group-h">Faith and life</h2><p class="qz-lead">Short lessons on what Christians believe, each with the passages behind it. Read one, then check yourself.</p>
    <div class="fl-topics">${topics.map(t => { const ls = L.filter(x => x.topic === t.id), done = ls.filter(x => U.quiz.best[`faith.${x.id}`] !== undefined).length;
      return `<button class="fl-topic" data-go="faith.${t.id}">${artImg(t.art, true)}<span class="fl-k">${esc(FAITH_TRACKS.find(k => k.id === t.track).name)}</span><b>${esc(t.name)}</b><em>${ls.length} lesson${ls.length === 1 ? '' : 's'}${done ? ` · ${done} quizzed` : ''}</em></button>`; }).join('')}</div></section>`;
}

async function vFaithTopic(id) {
  const t = FAITH_TOPICS.find(x => x.id === id);
  if (!t) return go('quiz', false);
  await loadFaith();
  if (current !== `faith.${id}`) return;
  const track = FAITH_TRACKS.find(k => k.id === t.track), ls = faithFor().filter(x => x.topic === id);
  view().innerHTML = `${pageHead(t.art, t.name, esc(track.name), '<button class="back" data-go="quiz">‹ All quizzes</button>').replace('class="phead"', 'class="phead slim"')}<div class="wrap pagebody">
  <ol class="fl-list">${ls.map(x => { const b = U.quiz.best[`faith.${x.id}`];
    return `<li><button class="fl-row" data-go="lesson.${x.id}"><span class="fl-n">${faqNum(x.n)}</span><span class="fl-q"><b>${esc(x.q)}</b><small>${esc(x.short.split('. ')[0])}.</small></span><span class="fl-s">${x.quiz?.length ? (b === undefined ? `${x.quiz.length} questions` : `Best ${b} of ${x.quiz.length}`) : 'Read'}</span></button></li>`; }).join('')}</ol></div>`;
}

async function vLesson(id) {
  await loadFaith();
  const x = lessonOf(id);
  if (!x || (ageGroup() === 'child' && !CHILD_AGES.has(x.ages))) return go('quiz', false);
  if (current !== `lesson.${id}`) return;
  const t = FAITH_TOPICS.find(k => k.id === x.topic), ls = faithFor().filter(y => y.topic === x.topic), i = ls.indexOf(x), next = ls[i + 1];
  const best = U.quiz.best[`faith.${x.id}`];
  view().innerHTML = `${pageHead(t.art, x.q, `FAQ ${faqNum(x.n)} · ${esc(t.name)}`, `<button class="back" data-go="faith.${t.id}">‹ ${esc(t.name)}</button>`).replace('class="phead"', 'class="phead slim"')}<div class="wrap pagebody">
  <div class="fl-lesson"><article class="prose fl-prose">
    ${x.reviewed ? '' : '<p class="fl-draft">Draft · waiting for review by theologians before it is published</p>'}
    <div class="fl-short"><span class="kick">In short</span><p>${esc(x.short)}</p></div>
    ${x.body.map(s => `<p>${esc(s)}</p>`).join('')}
    ${x.views?.length ? `<section class="fl-views"><h2>Where churches differ</h2>${x.viewsWhy ? `<p class="fl-why">${esc(x.viewsWhy)}</p>` : ''}${x.views.map(v => `<div class="fl-view"><h3>${esc(v.who)}</h3><p>${esc(v.position)}</p><p class="fl-src"><a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.doc)}, ${esc(v.section)}</a> · ${esc(v.kind)}</p></div>`).join('')}</section>` : ''}
  </article>
  <aside class="fl-side">
    <div><h3>The passages</h3><ul class="fl-refs">${x.refs.map(([r, why]) => `<li><button class="rf" data-ref="${r}">${esc(refLabel(r))}</button><span>${esc(why)}</span></li>`).join('')}</ul></div>
    <div><h3>Further reading</h3><ul class="fl-read">${x.read.map(([title, by]) => `<li><i>${esc(title)}</i><span>${esc(by)}</span></li>`).join('')}</ul></div>
  </aside></div>
  <section class="block fl-next">${x.quiz?.length ? `<div><h2 class="group-h">Check yourself</h2><p class="qz-lead">${x.quiz.length} questions on this lesson and its passages.${best === undefined ? '' : ` Your best is ${best} of ${x.quiz.length}.`}</p></div><div class="askrow"><button class="btn solid" data-go="quiz.faith.${x.id}">${best === undefined ? 'Start the quiz' : 'Try again'}</button>${next ? `<button class="btn" data-go="lesson.${next.id}">Next: ${esc(next.q)}</button>` : ''}</div>`
    : next ? `<div class="askrow"><button class="btn solid" data-go="lesson.${next.id}">Next: ${esc(next.q)}</button></div>` : ''}</section></div>`;
}
