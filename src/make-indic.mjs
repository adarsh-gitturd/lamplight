/* Builds site/data/text/{IRVTA,IRVML} from the Indian Revised Version's USFM files, in the same
   shape as the English texts: each chapter is a list of ['h', heading], ['s', superscription],
   ['p'] and [verse, ...parts], where a part is a string, {t, q} for a poem line, {t, j} for the
   words of Jesus or {f} for a footnote. Also writes names.json, each book's own name.
   Download the USFM from eBible.org (tam2017_usfm.zip and mal_usfm.zip), unzip each, then:
     node src/make-indic.mjs IRVTA path/to/tam2017_usfm
     node src/make-indic.mjs IRVML path/to/mal_usfm */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [key, dir] = process.argv.slice(2);
if (!key || !dir) { console.error('Usage: node src/make-indic.mjs KEY usfm-folder'); process.exit(1); }
const books = JSON.parse(fs.readFileSync(path.join(root, 'site/data/books.json')));
const ids = new Set(books.map(b => b.id));
const out = path.join(root, 'site/data/text', key);
fs.mkdirSync(out, { recursive: true });

const tidy = s => s.replace(/\s+/g, ' ').trim();
// inline markers whose words are kept as they are
const bare = s => tidy(s.replace(/\\\+?(k|qs|nd|add|bk|tl|sc|it|bd|em|pn|w)\*?\s?/g, '').replace(/\|[^\\]*?(?=\\|$)/g, ''));
const footnote = s => tidy(s.replace(/^\+\s*/, '').replace(/\\\+?fr\s[^\\]*/g, '').replace(/\\f[a-z]+\*?\s?/g, ' ').replace(/\\[a-z]+\*?\s?/g, ' '));

const names = {};
let made = 0;
for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.usfm'))) {
  // a footnote can run onto the next line; it never runs past a verse
  const src = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\\f (?:(?!\\v |\\f\*)[\s\S])*\\f\*/g, f => f.replace(/\s*\r?\n\s*/g, ' '));
  const id = /^\\id (\w+)/m.exec(src)?.[1];
  if (!ids.has(id)) continue;
  const book = books.find(b => b.id === id), chapters = book.v.map(() => []);
  let ch = null, verse = null, q = 0;
  // adds a line's words to the open verse, as prose, poetry or the words of Jesus
  const words = text => {
    if (!verse) return;
    const parts = [];
    let j = false;
    for (const bit of text.split(/(\\f .*?(?:\\f\*|$)|\\wj\*?)/)) {
      if (bit === '\\wj') j = true;
      else if (bit === '\\wj*') j = false;
      else if (bit.startsWith('\\f ')) { const f = footnote(bit.slice(3).replace(/\\f\*$/, '')); if (f) parts.push({ f }); }
      else { const t = bare(bit); if (t) parts.push({ t, j }); }
    }
    // punctuation written after a footnote belongs to the words before it
    for (let i = 1; i < parts.length - 1; i++) {
      const m = parts[i].f && parts[i - 1].t && /^[.,;:!?”’"')\]]+/.exec(parts[i + 1].t || '');
      if (m) { parts[i - 1].t += m[0]; parts[i + 1].t = parts[i + 1].t.slice(m[0].length).trim(); }
    }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t === '') parts.splice(i, 1);
    if (q) {
      // a poem line stays one line, in red when all of it is Jesus speaking
      const t = parts.filter(p => p.t), line = t.map(p => p.t).join(' ');
      if (line) verse.push({ t: line, q, ...(t.every(p => p.j) ? { j: 1 } : {}) });
      for (const p of parts) if (p.f) verse.push(p);
    } else for (const p of parts) verse.push(p.f ? p : p.j ? { t: p.t, j: 1 } : p.t);
  };
  for (const raw of src.split(/\r?\n/)) {
    const m = /^\\(\w+)\s?(.*)$/.exec(raw.trim());
    if (!m) { if (raw.trim()) words(raw); continue; }
    const [, tag, rest] = m;
    if (tag === 'toc1') names[id] = tidy(rest);
    else if (tag === 'c') { ch = chapters[+rest - 1]; verse = null; q = 0; }
    else if (!ch) continue;
    else if (/^(s\d?|ms\d?|qa)$/.test(tag)) { const t = bare(rest); if (t) ch.push(['h', t]); verse = null; }
    else if (tag === 'd') { const t = bare(rest.replace(/\\f .*?\\f\*/g, '')); if (t) ch.push(['s', t]); }
    else if (/^(p|m|pi\d?|nb|li\d?|pmo|pm)$/.test(tag)) {
      q = 0;
      if (ch.length && ch.at(-1)[0] !== 'p') ch.push(['p']);
      words(rest);
    }
    else if (/^q\d?$/.test(tag)) { q = +(tag.slice(1) || 1); words(rest); }
    else if (tag === 'b') { if (q && verse) verse.push({ b: 1 }); }
    else if (tag === 'v') {
      // a verse range such as 17-18 is shown under its first number
      const v = /^(\d+)\S*\s?(.*)$/.exec(rest);
      verse = [+v[1]]; ch.push(verse); words(v[2]);
    }
  }
  for (const c of chapters) {
    while (c.length && c.at(-1)[0] === 'p') c.pop();
    for (let i = c.length - 1; i >= 0; i--) if (typeof c[i][0] === 'number' && c[i].length === 1) c.splice(i, 1);
  }
  fs.writeFileSync(path.join(out, `${id}.json`), JSON.stringify(chapters));
  made++;
}
fs.writeFileSync(path.join(out, 'names.json'), JSON.stringify(names));
console.log(`${key}: ${made} books`);
