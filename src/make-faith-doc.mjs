// Writes the Faith and life manuscript for subject matter experts as a Word file, from the
// same lessons the app shows (src/faith/*.json), so the reviewed text and the app never drift.
// Run with: node src/make-faith-doc.mjs a   (one category: a, b, c or d)
import fs from 'fs';
import path from 'path';
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType,
  ShadingType, BorderStyle, LevelFormat, PageBreak, Footer, PageNumber, ExternalHyperlink, TableOfContents,
} from 'docx';

const CATEGORIES = {
  a: { name: 'Category A – Foundations of Christian Faith', range: [1, 40] },
  b: { name: 'Category B – Theological Questions and Differing Interpretations', range: [41, 80] },
  c: { name: 'Category C – Protestant Traditions, Churches and History', range: [81, 100] },
  d: { name: 'Category D – Youth, Relationships and Contemporary Life', range: [101, 130] },
};
const key = (process.argv[2] || 'a').toLowerCase();
const cat = CATEGORIES[key];
if (!cat) { console.error('Usage: node src/make-faith-doc.mjs a|b|c|d'); process.exit(1); }

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const lessons = JSON.parse(fs.readFileSync(path.join(root, 'src/faith', `${key}.json`)));
const notes = fs.existsSync(path.join(root, 'src/faith', `${key}-notes.json`)) ? JSON.parse(fs.readFileSync(path.join(root, 'src/faith', `${key}-notes.json`))) : { limits: [] };
const books = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(root, 'site/data/books.json'))).map(b => [b.id, b.name]));
const label = ref => {
  const [, b, c, v1, v2] = /^([1-3A-Z]{3})\.(\d+)\.(\d+)(?:-(\d+))?$/.exec(ref);
  return `${books[b].replace('Psalms', 'Psalm')} ${c}:${v1}${v2 ? '–' + v2 : ''}`;
};
const num = n => String(n).padStart(3, '0');

const FONT = 'Georgia', INK = '241A12', SOFT = '6C5B4B', GILT = '9A6A24', RULE = 'DDD0BD', WASH = 'F6F1E7';
const p = (text, o = {}) => new Paragraph({ spacing: { after: 120, line: 300 }, ...o, children: Array.isArray(text) ? text : [new TextRun(text)] });
const kick = text => new Paragraph({ spacing: { before: 200, after: 80 }, keepNext: true, children: [new TextRun({ text, bold: true, color: GILT, size: 21, font: FONT })] });
const bullet = runs => new Paragraph({ numbering: { reference: 'dots', level: 0 }, spacing: { after: 80, line: 280 }, children: runs });
const link = url => new ExternalHyperlink({ link: url, children: [new TextRun({ text: url, style: 'Hyperlink' })] });

function faq(x) {
  const out = [
    new Paragraph({ heading: HeadingLevel.HEADING_2, pageBreakBefore: x.n !== cat.range[0], children: [new TextRun(`FAQ ${num(x.n)} – ${x.q}`)] }),
    p([new TextRun({ text: 'Age suitability: ', bold: true }), new TextRun(x.ages)], { spacing: { after: 160 } }),
    kick('Short answer'),
    new Paragraph({ spacing: { after: 160, line: 300 }, shading: { type: ShadingType.CLEAR, fill: WASH, color: 'auto' },
      border: { left: { style: BorderStyle.SINGLE, size: 18, color: GILT, space: 8 } }, indent: { left: 160 }, children: [new TextRun(x.short)] }),
    kick('Detailed explanation'),
    ...x.body.map(t => p(t)),
    kick('Relevant Scriptures'),
    ...x.refs.map(([ref, why]) => bullet([new TextRun({ text: label(ref), bold: true }), new TextRun(` – ${why}`)])),
  ];
  if (x.views?.length) {
    out.push(kick('Denominational perspective'));
    if (x.viewsWhy) out.push(p([new TextRun({ text: x.viewsWhy, italics: true, color: SOFT })]));
    for (const v of x.views) {
      out.push(p([new TextRun({ text: v.who, bold: true })], { spacing: { before: 120, after: 60 }, keepNext: true }));
      out.push(p(v.position, { spacing: { after: 60, line: 290 } }));
      out.push(p([new TextRun({ text: 'Source: ', bold: true, size: 20 }), new TextRun({ text: `${v.doc}, ${v.section}. `, size: 20 }), new TextRun({ text: v.kind + '.', italics: true, size: 20, color: SOFT })], { spacing: { after: 40 } }));
      out.push(p([link(v.url)], { spacing: { after: 120 } }));
    }
  }
  out.push(kick('Further reading'), ...x.read.map(([title, by]) => bullet([new TextRun({ text: title, italics: true }), new TextRun(` – ${by}`)])));
  return out;
}

// A. the register of FAQs that carry a denominational perspective
const W = [900, 1700, 2100, 1800, 1600, 1500];
const cell = (text, w, head) => new TableCell({
  width: { size: w, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 100, right: 100 },
  shading: head ? { type: ShadingType.CLEAR, fill: 'EFE6D6', color: 'auto' } : undefined,
  children: (Array.isArray(text) ? text : [text]).map(t => new Paragraph({ children: [new TextRun({ text: t, bold: !!head, size: 17 })] })),
});
const withViews = lessons.filter(x => x.views?.length);
const register = new Table({
  width: { size: W.reduce((a, b) => a + b), type: WidthType.DXA }, columnWidths: W,
  rows: [
    new TableRow({ tableHeader: true, children: ['FAQ', 'Question', 'Why a distinction is necessary', 'Church bodies or traditions', 'Primary authority and section', 'Source URL'].map((h, i) => cell(h, W[i], true)) }),
    ...withViews.map(x => new TableRow({ children: [
      cell(num(x.n), W[0]), cell(x.q, W[1]), cell(x.viewsWhy || '', W[2]), cell(x.views.map(v => v.who), W[3]),
      cell(x.views.map(v => `${v.doc}, ${v.section}`), W[4]), cell(x.views.map(v => v.url), W[5]),
    ] })),
  ],
});

// B. every source cited in a perspective, once
const sources = [...new Map(withViews.flatMap(x => x.views.map(v => [`${v.doc}|${v.url}`, v]))).values()];
const used = v => withViews.flatMap(x => x.views.filter(y => y.doc === v.doc).map(y => `${y.section} (FAQ ${num(x.n)})`)).join('; ');

const doc = new Document({
  creator: 'Lamplight', title: `Faith and Life FAQ – ${cat.name}`,
  styles: {
    default: { document: { run: { font: FONT, size: 22, color: INK } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', run: { font: FONT, size: 52, color: INK }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 34, color: INK }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 28, color: INK, bold: true }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1,
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE, space: 4 } } } },
    ],
  },
  numbering: { config: [{ reference: 'dots', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 440, hanging: 260 } } } }] }] },
  sections: [{
    properties: { page: { margin: { top: 1300, bottom: 1300, left: 1300, right: 1300 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `Faith and Life FAQ · ${cat.name.split(' – ')[0]} · Draft for SME review · page `, size: 16, color: SOFT }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: SOFT })] })] }) },
    children: [
      new Paragraph({ spacing: { before: 2400, after: 120 }, children: [new TextRun({ text: 'LAMPLIGHT · FAITH AND LIFE', bold: true, color: GILT, size: 22, characterSpacing: 40 })] }),
      new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Faith and Life FAQ')] }),
      p([new TextRun({ text: cat.name, size: 30 })]),
      p([new TextRun({ text: `FAQs ${num(cat.range[0])}–${num(cat.range[1])} · Independent draft for subject matter expert review`, color: SOFT })]),
      p([new TextRun({ text: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), color: SOFT })], { spacing: { after: 600 } }),
      kick('About this draft'),
      p('This is an independently researched manuscript, prepared from the question list in the existing Faith and Life FAQ without reusing its answers, so that reviewers can compare the two. Every answer follows the governing principle: Scripture first, clear explanation always, denominational perspectives only when genuinely relevant and verifiable.'),
      p('Bible references are to verse ranges in the Berean Standard Bible; quotations are from that translation, which is dedicated to the public domain. Each passage listed has been checked to exist, and the quiz questions built from these answers are checked automatically against the Bible text.'),
      p(`A denominational perspective appears in ${withViews.length} of the ${lessons.length} FAQs in this category, only where Protestant churches hold materially different official positions that bear on the question. The register, bibliography and research limitations follow the last FAQ.`),
      new Paragraph({ children: [new PageBreak()] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: 'Contents', size: 34 })] }),
      new TableOfContents('Contents', { hyperlink: true, headingStyleRange: '1-2' }),
      new Paragraph({ children: [new PageBreak()] }),
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(cat.name)] }),
      ...lessons.flatMap(faq),
      new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun('A. Denominational Perspective Register')] }),
      p('Only the FAQs in this category that include a denominational perspective are listed.'),
      register,
      new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun('B. Primary Source Bibliography')] }),
      ...sources.flatMap(v => [
        p([new TextRun({ text: v.doc, bold: true })], { spacing: { before: 160, after: 40 }, keepNext: true }),
        p([new TextRun({ text: `${v.who}. ${v.kind}. Cited for: ${used(v)}.`, size: 20 })], { spacing: { after: 40 } }),
        p([link(v.url)]),
      ]),
      p([new TextRun({ text: 'Bible text: ', bold: true }), new TextRun('The Berean Standard Bible (BSB), dedicated to the public domain in 2023. '), link('https://berean.bible')]),
      new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun('C. Research Limitations and Questions Requiring Specialist Review')] }),
      ...notes.limits.flatMap(([head, text]) => [p([new TextRun({ text: head, bold: true })], { spacing: { before: 160, after: 40 }, keepNext: true }), p(text)]),
      new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun('D. SME Review Statement')] }),
      p([new TextRun({ text: '“This manuscript has been independently prepared as a draft for subject matter expert review. It is not an official doctrinal statement of any denomination, church or theological institution. The views and sources cited are attributed to the relevant authorities where identifiable. The manuscript is intended to facilitate informed theological review and further refinement before publication.”', italics: true })]),
    ],
  }],
});

const outDir = path.join(root, 'manuscript');
fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, `Faith and Life FAQ - Category ${key.toUpperCase()}.docx`);
fs.writeFileSync(out, await Packer.toBuffer(doc));
console.log(`${lessons.length} FAQs → ${path.relative(root, out)}`);
