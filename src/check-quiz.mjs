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
console.log(`${total} questions, ${errors} problem${errors === 1 ? '' : 's'}`);
process.exit(errors ? 1 : 0);
