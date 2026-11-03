// Makes the printable study packs sold on the Support page, in packs/: a workbook
// for each group of topic guides, with every passage printed in full, and a journal
// for each free reading plan. Upload each PDF to Gumroad with the permalink
// lamplight-<file name>, for example lamplight-topics-walk, so the Support page links to it.
// Run with: node src/make-packs.mjs
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import PDFDocument from 'pdfkit';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = {};
vm.runInNewContext(['content.js', 'topics.js', 'plans.js'].map(f => fs.readFileSync(path.join(root, 'src', f), 'utf8')).join('\n')
  + '\nthis.out = { GUIDES, GUIDE_GROUPS, PLANS };', ctx);
const { GUIDES, GUIDE_GROUPS, PLANS } = ctx.out;
const BOOKS = JSON.parse(fs.readFileSync(path.join(root, 'site/data/books.json')));
const BM = Object.fromEntries(BOOKS.map(b => [b.id, b]));
const texts = {};
const text = b => (texts[b] ||= JSON.parse(fs.readFileSync(path.join(root, `site/data/text/BSB/${b}.json`))));

/* references, as in src/app.js */
function parseRef(r) {
  const m = /^([1-3A-Z]{3})\.(\d+)(?:\.(\d+))?(?:-(?:(\d+)\.)?(\d+))?$/.exec(r);
  const c = +m[2], v = m[3] ? +m[3] : 0;
  if (!v) return { b: m[1], c, v: 0, c2: m[5] ? +m[5] : c, v2: 0 };
  return { b: m[1], c, v, c2: m[4] ? +m[4] : c, v2: m[5] ? +m[5] : v };
}
const bookName = b => BM[b].name.replace('Psalms', 'Psalm');
function refLabel(r) {
  const p = parseRef(r), n = bookName(p.b);
  if (!p.v) return p.c2 > p.c ? `${n} ${p.c}–${p.c2}` : `${n} ${p.c}`;
  if (p.c2 !== p.c) return `${n} ${p.c}:${p.v}–${p.c2}:${p.v2}`;
  return `${n} ${p.c}:${p.v}${p.v2 > p.v ? '–' + p.v2 : ''}`;
}
const plain = it => it.slice(1).map(x => (typeof x === 'string' ? x : x.t || '')).filter(Boolean).join(' ').replace(/\s+([”’])/g, '$1');
function passage(r) {
  const p = parseRef(r), out = [];
  for (let c = p.c; c <= p.c2; c++) for (const it of text(p.b)[c - 1] || []) {
    if (typeof it[0] !== 'number') continue;
    if (p.v && ((c === p.c && it[0] < p.v) || (c === p.c2 && it[0] > p.v2))) continue;
    out.push({ c, n: it[0], t: plain(it) });
  }
  return out;
}

/* plans, as in src/app.js */
const allCh = ids => ids.flatMap(id => BM[id].v.map((_, i) => `${id}.${i + 1}`));
function chunks(list, days) { const o = []; for (let d = 0; d < days; d++) o.push(list.slice(Math.floor(d * list.length / days), Math.floor((d + 1) * list.length / days))); return o; }
const trackBooks = t => t.split(',').flatMap(r => { const [a, b = a] = r.split('-'); return BOOKS.slice(BOOKS.indexOf(BM[a]), BOOKS.indexOf(BM[b]) + 1).map(x => x.id); });
function planDays(p) { const parts = p.tracks.map(t => chunks(allCh(trackBooks(t)), p.days)); return parts[0].map((_, i) => parts.flatMap(x => x[i])); }
function rangeLabel(d) {
  const groups = [];
  for (const r of d) {
    const [b, c] = r.split('.'), g = groups[groups.length - 1];
    if (g && g.b === b) g.e = c; else groups.push({ b, s: c, e: c });
  }
  return groups.map(g => `${bookName(g.b)} ${g.s}${g.e !== g.s ? '–' + g.e : ''}`).join(', ');
}

/* the page */
const fonts = path.join(root, 'node_modules/@fontsource');
const FONT = {
  body: 'eb-garamond/files/eb-garamond-latin-400-normal.woff', italic: 'eb-garamond/files/eb-garamond-latin-400-italic.woff',
  bold: 'eb-garamond/files/eb-garamond-latin-500-normal.woff', display: 'libre-caslon-display/files/libre-caslon-display-latin-400-normal.woff',
  ui: 'alegreya-sans/files/alegreya-sans-latin-400-normal.woff', sc: 'alegreya-sans-sc/files/alegreya-sans-sc-latin-500-normal.woff',
};
const INK = '#18211d', SOFT = '#566259', RULE = '#c9cfc1', RUBRIC = '#a3312a';
const M = 64;

function newDoc(file, title) {
  const doc = new PDFDocument({ size: 'LETTER', margins: { top: M, bottom: M + 6, left: M + 8, right: M + 8 }, bufferPages: true, info: { Title: title, Author: 'Lamplight' } });
  for (const [k, f] of Object.entries(FONT)) doc.registerFont(k, path.join(fonts, f));
  doc.pipe(fs.createWriteStream(file));
  return doc;
}
const W = doc => doc.page.width - doc.page.margins.left - doc.page.margins.right;
const room = (doc, h) => { if (doc.y + h > doc.page.height - doc.page.margins.bottom) doc.addPage(); };
const kick = (doc, s) => doc.font('sc').fontSize(10.5).fillColor(RUBRIC).text(s.toLowerCase(), { characterSpacing: 0.6 }).fillColor(INK);
const h1 = (doc, s) => doc.font('display').fontSize(26).fillColor(INK).text(s, { lineGap: 2 });
const h2 = (doc, s) => { room(doc, 80); doc.moveDown(0.7).font('display').fontSize(16).fillColor(INK).text(s); };
const para = (doc, s, o = {}) => doc.font(o.italic ? 'italic' : 'body').fontSize(o.size || 11.5).fillColor(o.color || INK).text(s, { lineGap: 2.2, ...o });
function lines(doc, n, gap = 22) {
  for (let i = 0; i < n; i++) {
    room(doc, gap);
    doc.y += gap;
    doc.moveTo(doc.page.margins.left, doc.y).lineTo(doc.page.margins.left + W(doc), doc.y).lineWidth(0.5).strokeColor(RULE).stroke();
  }
  doc.y += 6;
}
function box(doc, x, y) { doc.rect(x, y, 9, 9).lineWidth(0.7).strokeColor(SOFT).stroke(); }
function verses(doc, list) {
  doc.font('body').fontSize(11.5).fillColor(INK);
  let lastC = list[0]?.c;
  list.forEach((v, i) => {
    const num = v.c !== lastC ? `${v.c}:${v.n} ` : `${v.n} `;
    lastC = v.c;
    doc.font('ui').fontSize(7.5).fillColor(SOFT).text(num, { continued: true, lineGap: 2.6 })
      .font('body').fontSize(11.5).fillColor(INK).text(v.t + (i < list.length - 1 ? ' ' : ''), { continued: i < list.length - 1, lineGap: 2.6 });
  });
}
function cover(doc, kicker, title, sub, list) {
  doc.y = 170;
  kick(doc, kicker);
  doc.moveDown(0.4);
  doc.font('display').fontSize(38).fillColor(INK).text(title, { lineGap: 4 });
  doc.moveDown(0.5);
  para(doc, sub, { italic: true, size: 14, color: SOFT });
  if (list) { doc.moveDown(1.5); list.forEach(s => para(doc, s, { size: 12.5 })); }
  doc.font('ui').fontSize(9).fillColor(SOFT).text('Lamplight · Scripture quotations are from the Berean Standard Bible, which is in the public domain.',
    doc.page.margins.left, doc.page.height - doc.page.margins.bottom - 20, { width: W(doc) });
}
function finish(doc, name) {
  const { count } = doc.bufferedPageRange();
  for (let i = 1; i < count; i++) {
    doc.switchToPage(i);
    // writing in the bottom margin would start a new page
    const bottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.font('ui').fontSize(9).fillColor(SOFT).text(`${name} · ${i + 1}`, doc.page.margins.left, doc.page.height - 42, { width: W(doc), align: 'center', lineBreak: false });
    doc.page.margins.bottom = bottom;
  }
  doc.end();
}

const PROMPTS = ['What does this passage show you about God?', 'What does it show you about yourself, or the people around you?', 'What is one thing you will do, pray or remember this week?'];

function workbook(group, file) {
  const guides = GUIDES.filter(g => g.group === group.id);
  const doc = newDoc(file, `${group.name}: a Lamplight study workbook`);
  cover(doc, 'A Lamplight study workbook', group.name, `${guides.length} topics, with every passage printed in full and room to write.`, guides.map(g => g.title));
  doc.addPage();
  h1(doc, 'How to use this workbook');
  doc.moveDown(0.6);
  para(doc, 'Each topic opens with a short introduction and a key verse, then a handful of readings. Every reading is printed in full, so you need nothing else to begin: read slowly, then answer the three questions underneath in your own words.');
  doc.moveDown(0.5);
  para(doc, 'Take one reading a day, or one topic a week with a friend or a small group. At the end of each topic are practical steps to try, a prayer, and space for your own notes.');
  doc.moveDown(0.5);
  para(doc, 'This workbook is a starting point. It does not replace a pastor, a church or professional care.', { italic: true, color: SOFT });
  for (const g of guides) {
    doc.addPage();
    kick(doc, group.name);
    h1(doc, g.title);
    para(doc, g.line, { italic: true, color: SOFT, size: 13 });
    doc.moveDown(0.6);
    para(doc, g.intro);
    doc.moveDown(0.6);
    const key = passage(g.key).map(v => v.t).join(' ');
    para(doc, `“${key.replace(/^[“"]|[”"]$/g, '')}”`, { italic: true, size: 13 });
    doc.font('sc').fontSize(10).fillColor(SOFT).text(refLabel(g.key).toLowerCase());
    g.readings.forEach((r, i) => {
      h2(doc, `${i + 1}. ${r.title}`);
      doc.font('sc').fontSize(10).fillColor(RUBRIC).text(refLabel(r.ref).toLowerCase());
      doc.moveDown(0.2);
      para(doc, r.why, { italic: true, color: SOFT });
      doc.moveDown(0.5);
      verses(doc, passage(r.ref));
      doc.moveDown(0.6);
      for (const q of PROMPTS) { room(doc, 90); para(doc, q, { size: 11, color: SOFT }); lines(doc, 3); }
    });
    h2(doc, 'Put it into practice');
    doc.moveDown(0.3);
    for (const p of g.practice) { room(doc, 40); const y = doc.y + 3; box(doc, doc.page.margins.left, y); para(doc, p, { indent: 0, width: W(doc) - 20, x: doc.page.margins.left + 20 }); doc.x = doc.page.margins.left; doc.moveDown(0.3); }
    h2(doc, 'A prayer');
    para(doc, g.prayer, { italic: true });
    h2(doc, 'Notes');
    lines(doc, Math.max(4, Math.floor((doc.page.height - doc.page.margins.bottom - doc.y) / 22) - 1));
  }
  finish(doc, group.name);
}

function journal(p, file) {
  const days = planDays(p);
  const doc = newDoc(file, `${p.name}: a Lamplight reading journal`);
  cover(doc, 'A Lamplight reading journal', p.name, p.d);
  doc.addPage();
  h1(doc, 'How to use this journal');
  doc.moveDown(0.6);
  para(doc, `There are ${days.length} days. Tick the box when you have read the day's chapters, and use the lines for anything that stood out: a verse to remember, a question, a prayer. A missed day is not a failure. Pick up where you left off.`);
  doc.moveDown(0.8);
  days.forEach((d, i) => {
    room(doc, 92);
    const y = doc.y + 4;
    box(doc, doc.page.margins.left, y);
    doc.font('sc').fontSize(10.5).fillColor(RUBRIC).text(`day ${i + 1}`, doc.page.margins.left + 18, doc.y, { continued: true, characterSpacing: 0.5 })
      .font('body').fontSize(12).fillColor(INK).text(`   ${rangeLabel(d)}`, { characterSpacing: 0 });
    doc.x = doc.page.margins.left;
    lines(doc, 2, 21);
    doc.moveDown(0.4);
  });
  finish(doc, p.name);
}

const out = path.join(root, 'packs');
fs.mkdirSync(out, { recursive: true });
for (const g of GUIDE_GROUPS) workbook(g, path.join(out, `topics-${g.id}.pdf`));
for (const [id, p] of Object.entries(PLANS)) if (!p.supporter) journal(p, path.join(out, `plan-${id}.pdf`));
console.log(`Wrote ${GUIDE_GROUPS.length} workbooks and ${Object.values(PLANS).filter(p => !p.supporter).length} journals to packs/`);
