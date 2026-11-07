// Checks every quiz question, and the children's stories, against the Bible text in site/data:
// the reference exists, the check word is in those verses, and each pack is complete.
// Run with: node src/check-quiz.mjs
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { PREMIUM_QUIZ } from '../functions/_lib/quiz-premium.mjs';
import { SUPPORTER_QUIZ } from '../functions/_lib/supporter.mjs';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(root, 'src/quiz.js'), 'utf8') + '\nthis.out = { QUIZ, QUIZ_LEVELS, QUIZ_TOPICS, SUPPORTER_TOPICS };', ctx);
const { QUIZ, QUIZ_LEVELS, QUIZ_TOPICS, SUPPORTER_TOPICS } = ctx.out;
const books = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(root, 'site/data/books.json'))).map(b => [b.id, b]));
const texts = {};
const text = b => (texts[b] ||= JSON.parse(fs.readFileSync(path.join(root, `site/data/text/BSB/${b}.json`))));
const plain = it => it.slice(1).map(x => (typeof x === 'string' ? x : x.t || '')).join(' ');
const norm = s => s.toLowerCase().replace(/[“”"’‘]/g, "'").replace(/\s+/g, ' ');

function verses(ref) {
  const m = /^([1-3A-Z]{3})\.(\d+)\.(\d+)(?:-(\d+))?$/.exec(ref);
  if (!m || !books[m[1]]) return null;
  const [, b, c, v1, v2 = v1] = m;
  const max = books[b].v[c - 1];
  if (!max || +v2 > max || +v1 > +v2) return null;
  return (text(b)[c - 1] || []).filter(it => typeof it[0] === 'number' && it[0] >= +v1 && it[0] <= +v2).map(plain).join(' ');
}

let errors = 0, total = 0;
const fail = (where, msg) => { errors++; console.log(`${where}: ${msg}`); };
const seen = new Set();
for (const t of [...QUIZ_TOPICS, ...SUPPORTER_TOPICS]) {
  const extra = SUPPORTER_TOPICS.includes(t);
  for (const l of QUIZ_LEVELS) {
    const pack = (extra ? SUPPORTER_QUIZ : l.pass ? PREMIUM_QUIZ : QUIZ)[t.id]?.[l.id];
    if (!pack || pack.length < 6) { fail(`${t.id}.${l.id}`, `has ${pack?.length || 0} questions, needs 6`); continue; }
    pack.forEach(([q, answers, ref, check], i) => {
      total++;
      const where = `${t.id}.${l.id}[${i}]`;
      if (seen.has(q)) fail(where, 'duplicate question');
      seen.add(q);
      if (answers.length !== 4 || new Set(answers).size !== 4) fail(where, 'needs 4 different answers');
      const v = verses(ref);
      if (v === null) return fail(where, `bad reference ${ref}`);
      if (!norm(v).includes(norm(check))) fail(where, `"${check}" not in ${ref}: ${v.slice(0, 160)}`);
    });
  }
}
// the children's stories: the passage to read, the memory verse and each quiz question
const sctx = {};
vm.runInNewContext(fs.readFileSync(path.join(root, 'src/stories.js'), 'utf8') + '\nthis.STORIES = STORIES;', sctx);
for (const s of sctx.STORIES) {
  const [b, c] = s.ref.split('.');
  if (!books[b]?.v[c - 1]) fail(s.id, `bad reference ${s.ref}`);
  if (verses(s.verse) === null) fail(s.id, `bad memory verse ${s.verse}`);
  if (s.quiz.length !== 4) fail(s.id, `has ${s.quiz.length} questions, needs 4`);
  s.quiz.forEach(([q, answers, ref, check], i) => {
    total++;
    const where = `story.${s.id}[${i}]`;
    if (seen.has(q)) fail(where, 'duplicate question');
    seen.add(q);
    if (answers.length !== 4 || new Set(answers).size !== 4) fail(where, 'needs 4 different answers');
    const v = verses(ref);
    if (v === null) return fail(where, `bad reference ${ref}`);
    if (!norm(v).includes(norm(check))) fail(where, `"${check}" not in ${ref}: ${v.slice(0, 160)}`);
  });
}
// the Faith and life lessons: every number in order, every passage real, every church view sourced,
// and each quiz answer in the words of the passage it cites
const AGE_LABELS = ['All ages', '8–12', '13–17', '18–25', '26–55', '56+'];
const lessons = fs.readdirSync(path.join(root, 'src/faith')).filter(f => /^[a-d]\.json$/.test(f)).sort()
  .flatMap(f => JSON.parse(fs.readFileSync(path.join(root, 'src/faith', f))));
const ids = new Set();
lessons.forEach((x, i) => {
  const where = `faith ${String(x.n).padStart(3, '0')}`;
  if (x.n !== i + 1) fail(where, `is out of order, expected ${i + 1}`);
  if (ids.has(x.id)) fail(where, `duplicate id ${x.id}`);
  ids.add(x.id);
  if (!AGE_LABELS.includes(x.ages)) fail(where, `unknown age group ${x.ages}`);
  const short = x.short.split(/\s+/).length, body = x.body.join(' ').split(/\s+/).length;
  if (short < 40 || short > 80) fail(where, `short answer is ${short} words, needs 40 to 80`);
  if (body < 150 || body > 340) fail(where, `explanation is ${body} words, needs about 150 to 300`);
  if (!x.refs?.length) fail(where, 'has no passages');
  for (const [ref, why] of x.refs || []) if (verses(ref) === null) fail(where, `bad reference ${ref}`); else if (!why) fail(where, `${ref} has no note`);
  for (const v of x.views || []) for (const k of ['who', 'position', 'doc', 'section', 'url', 'kind']) if (!v[k]) fail(where, `a church view has no ${k}`);
  (x.quiz || []).forEach(([q, answers, ref, check], j) => {
    total++;
    const at = `${where} quiz[${j}]`;
    if (seen.has(q)) fail(at, 'duplicate question');
    seen.add(q);
    if (answers.length !== 4 || new Set(answers).size !== 4) fail(at, 'needs 4 different answers');
    const v = verses(ref);
    if (v === null) return fail(at, `bad reference ${ref}`);
    if (!norm(v).includes(norm(check))) fail(at, `"${check}" not in ${ref}: ${v.slice(0, 160)}`);
  });
});
console.log(`${lessons.length} Faith and life lessons`);
console.log(`${total} questions, ${errors} problem${errors === 1 ? '' : 's'}`);
process.exit(errors ? 1 : 0);
