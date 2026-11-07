/* The library: Christian classics beside the Bible, from Project Gutenberg's public-domain
   editions (src/make-library.py turns them into data/lib/<book>/<chapter>.json), and each
   reader's own reading room. Children see the children's shelves; Foxe's martyrs, told as
   they died, wait for adults. A reader's place in each book (U.bk) and their room (U.room,
   or the picks for their age until they choose) are kept with the rest of their marks. */
const SHELVES = {
  fathers: { name: 'Fathers and Reformers', line: 'Augustine’s prayers, Luther’s freedom, Calvin’s Institutes and the martyrs who would not deny Christ.', orn: '✠' },
  puritans: { name: 'Puritans and pilgrims', line: 'Bunyan, Baxter and Edwards, on the long road to the Celestial City.', orn: '❦' },
  preachers: { name: 'The great preachers', line: 'Spurgeon, Moody, Ryle, Torrey and Drummond: plain words, warmly meant.', orn: '✦' },
  prayer: { name: 'Prayer and the deeper life', line: 'Bounds, Murray, Müller and Havergal on prayer, trust and a life kept for God.', orn: '❧' },
  novels: { name: 'Stories of faith', line: 'Novels of ordinary people learning what it is to follow Jesus.', orn: '✧' },
  stories: { name: 'Bible stories for children', line: 'The Bible told for young readers, with pictures.', orn: '★', kids: true },
  young: { name: 'Stories and songs for young readers', line: 'Brave children, kind hearts, fairy tales and songs to sing.', orn: '✿', kids: true },
};
// t: title, s: a shorter title for the spine, by: author, y: year, sh: shelf, c: cloth colour,
// n: thousands of words, for: 'kids' for the children's shelves, 'grown' for adults only
const LIB = {
  'confessions': { t: 'The Confessions', by: 'Augustine of Hippo', y: '397', sh: 'fathers', c: '#6b1f2a', n: 112, about: 'Augustine tells God the story of his restless youth, his long search and his conversion in a garden in Milan. “Our heart is restless until it rests in Thee.”', tr: 'Translated by E. B. Pusey' },
  'christian-liberty': { t: 'Concerning Christian Liberty', s: 'Christian Liberty', by: 'Martin Luther', y: '1520', sh: 'fathers', c: '#1f3b5c', n: 18, about: 'Luther’s short, joyful treatise: a Christian is the free lord of all, subject to none, and the dutiful servant of all, subject to all. With his letter to Pope Leo X.' },
  'institutes-1': { t: 'Institutes of the Christian Religion, Volume 1', s: 'Institutes I', by: 'John Calvin', y: '1559', sh: 'fathers', c: '#2a2a2a', n: 300, about: 'The first half of Calvin’s great work: the knowledge of God the Creator, and of God the Redeemer in Christ.', tr: 'Translated by John Allen' },
  'institutes-2': { t: 'Institutes of the Christian Religion, Volume 2', s: 'Institutes II', by: 'John Calvin', y: '1559', sh: 'fathers', c: '#2a2a2a', n: 211, about: 'The second half of the Institutes: how we receive the grace of Christ, and the church, the sacraments and civil government.', tr: 'Translated by John Allen' },
  'foxe': { t: 'Foxe’s Book of Martyrs', s: 'Book of Martyrs', by: 'John Foxe', y: '1563', sh: 'fathers', c: '#5a1414', n: 257, for: 'grown', about: 'The lives and deaths of Christians who were persecuted for their faith, from the apostles to the Reformation, told plainly and without sparing the reader.', tr: 'Edited by William Byron Forbush' },
  'pilgrims-progress': { t: 'The Pilgrim’s Progress', by: 'John Bunyan', y: '1678', sh: 'puritans', c: '#2e4d34', n: 58, about: 'Christian leaves the City of Destruction with a burden on his back and sets out for the Celestial City, by the Slough of Despond, Vanity Fair and Doubting Castle.' },
  'holy-war': { t: 'The Holy War', by: 'John Bunyan', y: '1682', sh: 'puritans', c: '#4a2f1d', n: 97, about: 'Bunyan’s allegory of the town of Mansoul, taken by Diabolus and won back by Prince Emmanuel: the battle for a human heart.' },
  'grace-abounding': { t: 'Grace Abounding to the Chief of Sinners', s: 'Grace Abounding', by: 'John Bunyan', y: '1666', sh: 'puritans', c: '#5c3a21', n: 58, about: 'Bunyan’s own story, written in Bedford gaol: his fears, his temptations, and the grace that would not let him go.' },
  'everlasting-rest': { t: 'The Saints’ Everlasting Rest', s: 'Everlasting Rest', by: 'Richard Baxter', y: '1650', sh: 'puritans', c: '#32405a', n: 114, about: 'Written when Baxter thought he was dying: a long, warm look at heaven, and how thinking of it changes how we live now.' },
  'edwards-sermons': { t: 'Selected Sermons', by: 'Jonathan Edwards', y: '1904', sh: 'puritans', c: '#3b2a4a', n: 64, about: 'Nine sermons from the preacher of the Great Awakening, among them “A Divine and Supernatural Light” and “Sinners in the Hands of an Angry God”.', tr: 'Edited by H. Norman Gardiner' },
  'brainerd': { t: 'The Life of David Brainerd', s: 'David Brainerd', by: 'Jonathan Edwards', y: '1749', sh: 'puritans', c: '#24434a', n: 107, about: 'The diary of a young missionary to the Native Americans who died at 29, edited by Jonathan Edwards. It sent many after him into mission.' },
  'wicket-gate': { t: 'Around the Wicket Gate', s: 'The Wicket Gate', by: 'Charles Spurgeon', y: '1890', sh: 'preachers', c: '#7a3b1c', n: 19, about: 'A short, friendly talk with people who are near to faith but have not yet come in: Jesus only, and faith made simple.' },
  'way-to-god': { t: 'The Way to God', by: 'D. L. Moody', y: '1884', sh: 'preachers', c: '#1d4a63', n: 41, about: 'Moody’s plain account of God’s love, the new birth, repentance and assurance, for anyone who wants to find the way.' },
  'secret-power': { t: 'Secret Power', by: 'D. L. Moody', y: '1881', sh: 'preachers', c: '#5b4a1a', n: 32, about: 'On the Holy Spirit’s power in a Christian’s life and work: where it comes from, and what hinders it.' },
  'practical-religion': { t: 'Practical Religion', by: 'J. C. Ryle', y: '1878', sh: 'preachers', c: '#3a1f2f', n: 167, about: 'Plain papers on the daily duties of a Christian: prayer, Bible reading, the Lord’s Supper, love, zeal, happiness and heaven.' },
  'the-cross': { t: 'The Cross', by: 'J. C. Ryle', y: '1880', sh: 'preachers', c: '#5a1d1d', n: 8, about: 'A short tract on what the cross of Christ means, and why Paul would glory in nothing else.' },
  'holy-spirit': { t: 'The Person and Work of the Holy Spirit', s: 'The Holy Spirit', by: 'R. A. Torrey', y: '1910', sh: 'preachers', c: '#2a4f3a', n: 73, about: 'A clear study, from the Bible, of who the Holy Spirit is and all he does in the believer, the church and the world.' },
  'christian-life': { t: 'How to Succeed in the Christian Life', s: 'The Christian Life', by: 'R. A. Torrey', y: '1906', sh: 'preachers', c: '#4b3a26', n: 25, about: 'Short chapters for new Christians: assurance, confessing Christ, Bible study, prayer, church and guidance.' },
  'greatest-thing': { t: 'The Greatest Thing in the World', s: 'The Greatest Thing', by: 'Henry Drummond', y: '1890', sh: 'preachers', c: '#6a2c3e', n: 33, about: 'Drummond’s famous address on love from 1 Corinthians 13, with his other addresses, among them “Pax Vobiscum” and “Dealing with Doubt”.' },
  'power-through-prayer': { t: 'Power Through Prayer', by: 'E. M. Bounds', y: '1907', sh: 'prayer', c: '#2f3d55', n: 21, about: '“Men are God’s method.” Bounds on the preacher and the Christian whose strength is in the place of prayer.' },
  'purpose-in-prayer': { t: 'Purpose in Prayer', by: 'E. M. Bounds', y: '1920', sh: 'prayer', c: '#2a4a4a', n: 35, about: 'Why prayer matters, and how God answers it, drawn from the Bible and from the lives of praying men and women.' },
  'humility': { t: 'Humility', by: 'Andrew Murray', y: '1895', sh: 'prayer', c: '#3f5a3a', n: 21, about: 'Humility as the beauty of holiness: the humility of Jesus, and how it is formed in his followers.' },
  'spirit-filled': { t: 'The Spirit-Filled Life', by: 'John MacNeil', y: '1894', sh: 'prayer', c: '#284a5e', n: 24, about: 'An Australian evangelist’s short, much-loved book on being filled with the Spirit. Andrew Murray wrote its introduction.' },
  'life-of-trust': { t: 'The Life of Trust', by: 'George Müller', y: '1878', sh: 'prayer', c: '#4a3524', n: 149, about: 'Müller cared for thousands of orphans in Bristol and never asked anyone for money, only God. This is his own record of those answered prayers.' },
  'kept': { t: 'Kept for the Master’s Use', s: 'Kept for the Master', by: 'Frances Ridley Havergal', y: '1879', sh: 'prayer', c: '#5d2d4b', n: 39, about: 'A chapter on each line of her hymn “Take my life, and let it be”: our moments, hands, feet, voices, lips, silver and gold, all kept for Jesus.' },
  'in-his-steps': { t: 'In His Steps', by: 'Charles M. Sheldon', y: '1896', sh: 'novels', c: '#2b3f5f', n: 82, about: 'A town where a few people promise, for a year, to ask before everything they do: “What would Jesus do?” The novel that gave the question to the world.' },
  'stepping-heavenward': { t: 'Stepping Heavenward', by: 'Elizabeth Prentiss', y: '1869', sh: 'novels', c: '#6a3a4a', n: 96, about: 'The diary of Katy, from a restless sixteen-year-old to a woman who has learned to love God and others, written with humour and honesty.' },
  'childs-bible': { t: 'The Child’s Story of the Bible', s: 'Story of the Bible', by: 'Mary A. Lathbury', y: '1898', sh: 'stories', c: '#1f5f8b', n: 82, for: 'kids', about: 'The whole Bible, from the Garden of Eden to the promise of Jesus’ return, in short stories for children, with seventy pictures.' },
  'life-of-christ': { t: 'Life of Christ for Young and Old', s: 'Life of Christ', by: 'Jesse Lyman Hurlbut', y: '1915', sh: 'stories', c: '#a2412a', n: 98, for: 'kids', about: 'The life of Jesus in a hundred short chapters, from the angel’s visit to Nazareth to his rising into heaven.' },
  'peep-of-day': { t: 'The Peep of Day', by: 'Favell Lee Mortimer', y: '1833', sh: 'stories', c: '#c27a1e', n: 31, for: 'kids', about: 'The first truths a little child should know, about God, the world, sin and the Saviour, in fifty-two short lessons.' },
  'pilgrim-children': { t: 'The Pilgrim’s Progress, Every Child Can Read', s: 'Pilgrim’s Progress', by: 'John Bunyan, edited by J. L. Hurlbut', y: '1909', sh: 'stories', c: '#2f7a4f', n: 99, for: 'kids', about: 'Bunyan’s great story of Christian’s journey, in simpler words for young readers, with pictures.' },
  'jessica': { t: 'Jessica’s First Prayer', s: 'Jessica’s First Prayer', by: 'Hesba Stretton', y: '1867', sh: 'young', c: '#b2513f', n: 25, for: 'kids', about: 'A ragged, hungry girl in London finds a friend at a coffee stall, and a God who hears her.' },
  'probable-sons': { t: 'Probable Sons', by: 'Amy Le Feuvre', y: '1895', sh: 'young', c: '#3f7f8a', n: 21, for: 'kids', about: 'Little Milly loves the story of the prodigal son, and her questions soften a lonely uncle’s heart.' },
  'princess-goblin': { t: 'The Princess and the Goblin', s: 'The Princess and the Goblin', by: 'George MacDonald', y: '1872', sh: 'young', c: '#6b4c9a', n: 51, for: 'kids', about: 'Princess Irene, her mysterious great-great-grandmother, a brave miner boy called Curdie, and the goblins under the mountain.' },
  'north-wind': { t: 'At the Back of the North Wind', s: 'The Back of the North Wind', by: 'George MacDonald', y: '1871', sh: 'young', c: '#2f5e88', n: 85, for: 'kids', about: 'Diamond, a coachman’s boy, goes travelling with the North Wind, and brings kindness home to everyone he meets.' },
  'morning-bells': { t: 'Morning Bells', by: 'Frances Ridley Havergal', y: '1880', sh: 'young', c: '#c25a7a', n: 12, for: 'kids', about: 'A short thought and a verse for every morning of the month, for little ones to wake up with.' },
  'divine-songs': { t: 'Divine Songs for Children', s: 'Divine Songs', by: 'Isaac Watts', y: '1715', sh: 'young', c: '#7b8a2a', n: 7, for: 'kids', about: 'Songs of praise and good living for children, among them the “Cradle Hymn”, from the father of English hymns.' },
};
// what a reading room holds until its reader chooses
const ROOM_PICKS = {
  child: ['childs-bible', 'pilgrim-children', 'jessica', 'princess-goblin', 'morning-bells'],
  teen: ['pilgrims-progress', 'in-his-steps', 'way-to-god', 'christian-life', 'greatest-thing'],
  adult: ['confessions', 'pilgrims-progress', 'practical-religion', 'power-through-prayer', 'humility', 'in-his-steps'],
  aged: ['everlasting-rest', 'life-of-trust', 'kept', 'humility', 'wicket-gate', 'pilgrims-progress'],
};
const libOpen = k => { const f = LIB[k]?.for, g = ageGroup(); return !!LIB[k] && (g === 'child' ? f === 'kids' : g === 'teen' ? f !== 'grown' : true); };
const shelfOrder = () => ageGroup() === 'child' ? ['stories', 'young'] : Object.keys(SHELVES);
const roomBooks = () => (U.room || ROOM_PICKS[ageGroup()]).filter(libOpen);
const libCat = () => getJSON('lib/catalog.json');
const readMins = n => n * 1000 / 230;
const hours = n => { const m = readMins(n); return m < 90 ? `${Math.max(5, Math.round(m / 5) * 5)} minutes` : `${Math.round(m / 60)} hours`; };
// the book a reader is in the middle of, most recent first
const reading = () => Object.entries(U.bk || {}).filter(([k]) => libOpen(k)).sort((a, b) => b[1].at - a[1].at);
const hashOf = s => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

// a spine for anything the shelf holds: a book, a quiz, a topic, a plan. Every spine is the
// same size, so the ornaments, titles and names line up along the shelf.
function spineHTML({ title, sub = '', label = title, c, ink, v, sans, go, orn, kid, mark }) {
  return `<div class="spine-w"><button class="tome${kid ? ' kid' : ''}${title.length >= 26 ? ' long' : ''}${v ? ` rk-v${v}` : ''}${sans ? ' sans' : ''}" style="--c:${c}${ink ? `;--ink:${ink}` : ''}" data-go="${go}" title="${esc(label)}" aria-label="${esc(label)}"><span class="tm-o" aria-hidden="true">${orn}</span><span class="tm-t">${esc(title)}</span><span class="tm-a${sub.length >= 8 ? ' tight' : ''}">${esc(sub)}</span>${mark ? '<i class="tm-mark"></i>' : ''}</button></div>`;
}
function tomeHTML(k) {
  const b = LIB[k];
  return spineHTML({ title: b.s || b.t, sub: b.by.split(',')[0].split(' ').at(-1), label: `${b.t}, by ${b.by}`, c: b.c, go: `book.${k}`, orn: SHELVES[b.sh].orn, kid: b.for === 'kids', mark: U.bk?.[k] });
}
// a bookcase shelf: books standing on a plank against a dark back, held up by a bookend
const caseOf = spines => `<div class="case"><div class="shelf tomes">${spines}<span class="bookend" aria-hidden="true"></span></div></div>`;
const caseHTML = ks => caseOf(ks.map(tomeHTML).join(''));
function coverHTML(k, cls = '') {
  const b = LIB[k];
  return `<span class="cover${b.for === 'kids' ? ' kid' : ''} ${cls}" style="--c:${b.c}" aria-hidden="true"><span class="cv-in"><span class="cv-orn">${SHELVES[b.sh].orn}</span><b class="cv-t">${esc(b.t)}</b><span class="cv-rule"></span><span class="cv-by">${esc(b.by)}</span></span></span>`;
}
// a book face out, as on a reading room shelf, with how far its reader has come
function faceHTML(k, cat) {
  const at = U.bk?.[k], all = cat?.[k]?.length || 1, pct = at ? Math.round(at.n / all * 100) : 0;
  return `<button class="face" data-go="${at ? `book.${k}.${at.c}` : `book.${k}`}">${coverHTML(k)}<span class="fc-t">${esc(LIB[k].t)}</span><span class="fc-s">${at ? (at.n >= all ? 'Finished' : `${pct}% read`) : esc(LIB[k].by)}</span>${at ? `<span class="meter"><i style="width:${pct}%"></i></span>` : ''}</button>`;
}

function vLibrary() {
  const child = ageGroup() === 'child';
  view().innerHTML = `${pageHead('ghent', 'The library', child ? 'The Bible, and the best books for children: Bible stories, brave children and songs to sing.' : `The Bible first, and beside it ${Object.keys(LIB).filter(libOpen).length} of the books Christians have loved most, free to read.`)}<div class="wrap pagebody library">
    <a class="room-door" href="#room" data-go="room">${artImg('philosopher', true)}<span><b>Your reading room</b><small>${roomBooks().length} books chosen${reading().length ? ` · reading ${esc(LIB[reading()[0][0]].s || LIB[reading()[0][0]].t)}` : ''}</small></span>${IC.right}</a>
    <section class="lib-sh"><div class="sect-h"><h2>The Holy Bible</h2><button data-go="contents">66 books</button></div>${shelfHTML()}</section>
    <div class="lib-case">${shelfOrder().map(id => { const ks = Object.keys(LIB).filter(k => LIB[k].sh === id && libOpen(k)); return ks.length ? `<section class="lib-sh"><h2 class="group-h">${esc(SHELVES[id].name)}</h2><p class="lib-line">${esc(SHELVES[id].line)}</p>${caseHTML(ks)}</section>` : ''; }).join('')}</div>
    <p class="src">These books are in the public domain, from the editions kept by <a class="rf" href="https://www.gutenberg.org" target="_blank" rel="noopener">Project Gutenberg</a>.</p>
  </div>`;
}

async function vRoom() {
  const g = ageGroup();
  view().innerHTML = `${pageHead('philosopher', 'Your reading room', 'A quiet room with the books you have chosen, kept where you left them.')}<div class="loading">Opening…</div>`;
  const cat = await libCat().catch(() => null);
  if (current !== 'room') return;
  const ks = roomBooks(), now = reading()[0];
  const desk = now && cat?.[now[0]] ? (() => {
    const [k, at] = now, all = cat[k].length, ch = cat[k][at.c - 1];
    return `<section class="desk"><div class="desk-in">${coverHTML(k, 'big')}<div><p class="kick">On your desk</p><h2>${esc(LIB[k].t)}</h2><p class="desk-by">${esc(LIB[k].by)}</p><p class="desk-at">Chapter ${at.c} of ${all}${ch ? `: ${esc(ch[0])}` : ''}</p><div class="meter"><i style="width:${Math.round(at.n / all * 100)}%"></i></div><div class="askrow"><button class="btn solid" data-go="book.${k}.${at.c}">Continue reading</button><button class="btn" data-go="book.${k}">Contents</button></div></div></div></section>`;
  })() : `<section class="desk empty"><div class="desk-in"><div><p class="kick">On your desk</p><h2>Nothing open yet</h2><p class="desk-at">Choose a book from your shelf below and it will wait here for you, open at your page.</p></div></div></section>`;
  view().innerHTML = `${pageHead('philosopher', 'Your reading room', 'A quiet room with the books you have chosen, kept where you left them.')}<div class="wrap pagebody room">
    ${desk}
    <section><div class="sect-h"><h2>Your shelf</h2><button data-go="library">The whole library</button></div>
    ${U.room ? '' : `<p class="lib-line">We have put out a few books for ${g === 'child' ? 'a young reader' : g === 'teen' ? 'a teenage reader' : g === 'aged' ? 'an older reader' : 'you'} to begin with. Add any book from the library, or take one off its page.</p>`}
    <div class="faces">${ks.map(k => faceHTML(k, cat)).join('')}<button class="face add" data-go="library"><span class="cover blank"><span class="cv-in"><b>+</b></span></span><span class="fc-t">Add a book</span><span class="fc-s">From the library</span></button></div></section>
  </div>`;
}

async function vBook(k) {
  if (!LIB[k]) return vLibrary();
  if (!libOpen(k)) { view().innerHTML = `${pageHead('ghent', LIB[k].t, 'This book is kept for older readers.', '<button class="back" data-go="library">‹ The library</button>')}`; return; }
  const b = LIB[k], at = U.bk?.[k], inRoom = roomBooks().includes(k);
  view().innerHTML = `<header class="bookhead" style="--c:${b.c}"><div class="wrap"><button class="back" data-go="library">‹ The library</button>
    <div class="bh">${coverHTML(k, 'big')}<div class="bh-txt"><p class="kick">${esc(SHELVES[b.sh].name)}</p><h1>${esc(b.t)}</h1><p class="bh-by">${esc(b.by)} · ${esc(b.y)}</p><p class="bh-about">${esc(b.about)}</p>
    <div class="askrow"><button class="btn solid" data-go="book.${k}.${at?.c || 1}">${at ? `Continue · chapter ${at.c}` : 'Start reading'}</button><button class="btn" data-l="room" data-k="${k}">${inRoom ? 'In your reading room ✓' : 'Add to your reading room'}</button>${keepBtn('book', k)}</div>
    <p class="bh-meta">About ${hours(b.n)} of reading${b.tr ? ` · ${esc(b.tr)}` : ''}</p></div></div></div></header>
    <div class="wrap pagebody"><h2 class="group-h">Contents</h2><div class="loading">Opening…</div></div>`;
  const cat = await libCat().catch(() => null);
  if (current !== `book.${k}`) return;
  const chs = cat?.[k] || [];
  $('.pagebody').innerHTML = `<h2 class="group-h">Contents</h2><ol class="lib-toc">${chs.map(([t, w], i) => `<li><button data-go="book.${k}.${i + 1}" class="${at && i + 1 <= at.n ? 'read' : ''}${at?.c === i + 1 ? ' cur' : ''}"><span>${esc(t)}</span><small>${Math.max(1, Math.round(w / 230))} min</small></button></li>`).join('')}</ol>
    <p class="src">${esc(b.t)}, ${esc(b.y)}, is in the public domain. Text from the <a class="rf" href="https://www.gutenberg.org" target="_blank" rel="noopener">Project Gutenberg</a> edition.</p>`;
}

// the text keeps only <i> and <b>; the words between them have their Bible references linked
const unesc = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
const libText = h => h.split(/(<\/?[ib]>)/).map(x => /^<\/?[ib]>$/.test(x) ? x : linkify(unesc(x))).join('');
const libBlock = (k, b) => b[0] === 'h' ? `<h3>${b[1]}</h3>` : b[0] === 'p' ? `<p>${libText(b[1])}</p>` : b[0] === 'q' ? `<blockquote>${libText(b[1])}</blockquote>`
  : b[0] === 'v' ? `<div class="lverse">${b[1].map(l => `<span>${libText(l)}</span>`).join('')}</div>`
  : b[0] === 'i' ? `<figure><img src="data/lib/${k}/${b[1]}" alt="${esc(b[2])}" loading="lazy" decoding="async">${b[2] ? `<figcaption>${esc(b[2])}</figcaption>` : ''}</figure>` : '';
async function vBookCh(k, n) {
  if (!LIB[k] || !libOpen(k)) return vBook(k);
  const tok = `book.${k}.${n}`, b = LIB[k];
  view().innerHTML = `<article class="lread"><div class="wrap"><div class="loading">Opening…</div></div></article>`;
  let cat, blocks;
  try { [cat, blocks] = await Promise.all([libCat(), getJSON(`lib/${k}/${n}.json`)]); } catch { return current === tok && fail(`${b.t} could not be opened.`); }
  if (current !== tok) return;
  const chs = cat[k], [title] = chs[n - 1], prev = n > 1 && n - 1, next = n < chs.length && n + 1;
  view().innerHTML = `<article class="lread"><div class="wrap">
    <div class="lr-top"><button class="back" data-go="book.${k}">‹ ${esc(b.s || b.t)}</button><span>${n} of ${chs.length}</span></div>
    <header class="lr-head"><p class="kick">${esc(b.t)} · ${esc(b.by)}</p><h1>${esc(title)}</h1><span class="lr-orn">${SHELVES[b.sh].orn}</span></header>
    <div class="ltext">${blocks.map(x => libBlock(k, x)).join('')}</div>
    <nav class="lr-nav">${prev ? `<button class="btn" data-go="book.${k}.${prev}">‹ ${esc(chs[prev - 1][0])}</button>` : '<span></span>'}${next ? `<button class="btn solid" data-go="book.${k}.${next}">${esc(chs[next - 1][0])} ›</button>` : `<button class="btn solid" data-go="room">You have finished the book · back to your room</button>`}</nav>
  </div></article>`;
  const was = U.bk?.[k];
  (U.bk ||= {})[k] = { c: n, n: Math.max(was?.n || 0, n), at: Date.now() };
  saveUser();
}
const LACT = {
  room(el) {
    const k = el.dataset.k, ks = roomBooks();
    U.room = ks.includes(k) ? ks.filter(x => x !== k) : [...ks, k];
    saveUser();
    const inRoom = U.room.includes(k);
    el.textContent = inRoom ? 'In your reading room ✓' : 'Add to your reading room';
    toast(inRoom ? 'Added to your reading room' : 'Taken off your reading room shelf');
  },
};
/* the library on Today: one shelf, with labelled tabs above it, one for each part of Lamplight,
   so the whole app opens from one place. A tab gives the shelf its spines (or, for the Bible,
   its own shelf), and the link beside the heading to that part's own page. To add a part, add
   a tab here. The shelf opens on the Bible each visit; the tab chosen holds until a reload. */
const CLOTHS = ['#6b1f2a', '#1f3b5c', '#2e4d34', '#4a2f1d', '#3b2a4a', '#24434a', '#5a1d1d', '#5b4a1a', '#2f3d55', '#6a2c3e', '#3f5a3a', '#5d2d4b', '#7a3b1c', '#1d4a63'];
const cloth = id => CLOTHS[hashOf(id) % CLOTHS.length];
const quizSpines = () => {
  const child = ageGroup() === 'child', spine = (id, title, sub, go, mark) => ({ title, sub, c: cloth(id), go, orn: '✎', mark });
  return [spine('daily', 'Today’s quiz', 'Daily', 'quiz.daily', U.quiz.daily[todayKey()] !== undefined),
    ...(child ? STORIES.map(s => spine(s.id, s.title, 'Story', `quiz.story.${s.id}`, U.quiz.best[`story.${s.id}`] !== undefined)) : []),
    ...quizLevels().filter(l => !lockOf('', l.id)).map(l => spine(l.id, `${l.name} mix`, 'Mixed', `quiz.mix.${l.id}`, U.quiz.best[`mix.${l.id}`] !== undefined)),
    ...QUIZ_TOPICS.map(t => spine(t.id, t.name, 'Topic', `quiz.${t.id}.beginner`, U.quiz.best[`${t.id}.beginner`] !== undefined)),
    spine('random', 'Random quiz', 'Shuffle', 'quiz.random.10'),
    ...(child ? [] : [spine('host', 'Host a quiz night', 'Groups', 'host')])];
};
/* History: every page the reader opens is noted in U.hist as { k: page, at }, the newest
   first, up to HIST_MAX. Opening the same page again within half an hour only moves its time. */
const HIST_MAX = 500, HIST_SKIP = new Set(['today', 'read', 'history', 'admin', 'quiz.ai']);
function histTok(tok) {
  const [a, ...r] = tok.split('.');
  if (/^[1-3A-Z]{3}$/.test(a) && BM[a]) return `${a}.${+r[0] || 1}`;
  return HIST_SKIP.has(tok) ? '' : tok;
}
// earlier versions kept only the newest few pages of each kind, in U.seen; they start the history
const SEEN_TOK = { bible: id => id, book: id => `book.${id}`, story: id => `story.${id}`, topic: id => `guide.${id}`, quiz: id => `quiz.${id}`, qa: id => id === 'all' ? 'qa' : `qa.${id}`, plans: () => 'plans' };
function noteSeen(tok) {
  if (!U.hist?.length && U.seen?.length) U.hist = (U.seen || []).map(x => ({ k: SEEN_TOK[x.t]?.(x.id), at: x.at })).filter(x => x.k);
  const k = histTok(tok), h = U.hist, now = Date.now();
  if (!k || !histInfo(k)) return;
  if (h[0]?.k === k && now - h[0].at < 18e5) h[0].at = now; else h.unshift({ k, at: now });
  if (h.length > HIST_MAX) h.length = HIST_MAX;
  saveUser();
}
const PAGE_NAMES = { topics: 'Topics', people: 'People and nations', saved: 'Saved', journal: 'Journal', library: 'The library', room: 'Reading room', corner: 'My Corner', contents: 'Contents', about: 'About', help: 'Help', quiz: 'Quizzes', host: 'Host a quiz night', account: 'Your account', stories: 'Bible stories', contact: 'Contact', search: 'Search' };
const HIST_KINDS = [['bible', 'Bible', 'bible', 'Bible'], ['book', 'Books', 'books', 'Book'], ['story', 'Stories', 'stories', 'Story'], ['topic', 'Topics', 'topics', 'Topic'], ['quiz', 'Quizzes', 'quiz', 'Quiz'], ['qa', 'Q&A', 'qa', 'Q&A'], ['plans', 'Plans', 'plans', 'Plan'], ['page', 'Pages', 'corner', 'Page']];
// what a page in the history is called, its kind and its colour, or nothing for a page no longer there
function histInfo(k) {
  const [a, ...r] = k.split('.'), b = r.join('.'), o = (t, title, c = cloth(k)) => title && { t, title, c };
  if (BM[a]) return o('bible', refLabel(k), cloth(a));
  if (a === 'intro') return BM[b] && o('bible', `About ${BM[b].name}`, cloth(b));
  if (a === 'book') { const [bk, n] = r; return LIB[bk] && libOpen(bk) && o('book', n ? `${LIB[bk].s || LIB[bk].t}, chapter ${n}` : LIB[bk].t, LIB[bk].c); }
  if (a === 'story') { const st = STORIES.find(x => x.id === b); return st && o('story', st.title, cloth(b)); }
  if (a === 'guide') { const g = GUIDES.find(x => x.id === b); return g && topicFor(g, ageGroup()) && o('topic', g.title, cloth(b)); }
  if (a === 'quiz' && b) { const sp = seenSpine({ t: 'quiz', id: b }); return sp && o('quiz', sp.title, cloth(b)); }
  if (a === 'qa' && ageGroup() !== 'child') {
    if (!b) return o('qa', 'All questions');
    if (PREACHERS[b]) return o('qa', `Answers from ${PREACHERS[b].name}`, cloth(b));
    const x = qaOf(b.slice(1)); return x && o('qa', x.q, cloth(x.by));
  }
  if (a === 'person') return o('page', people?.find(x => x.id === b)?.name || b.replace(/-/g, ' ').replace(/^./, m => m.toUpperCase()));
  if (k === 'plans') return o('plans', 'Reading plans');
  return PAGE_NAMES[k] && o('page', PAGE_NAMES[k]);
}
const ago = at => {
  const m = Math.round((Date.now() - at) / 6e4);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  if (m < 2880) return 'yesterday';
  return new Date(at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};
const kindOf = t => HIST_KINDS.find(x => x[0] === t);
const histRow = (e, when) => { const i = histInfo(e.k), [, , ic, kn] = kindOf(i.t); return `<li><button class="rv-it" data-go="${e.k}" style="--c:${i.c}"><span class="rv-ic">${IC[ic]}</span><span class="rv-t"><b>${esc(i.title)}</b><small>${kn} · ${when}</small></span></button></li>`; };
// the newest pages on Today, each once, ten, thirty or fifty of them (S.recent)
const RECENT = [10, 30, 50];
function recentHTML() {
  const n = RECENT.includes(S.recent) ? S.recent : 10, got = new Set(), list = [];
  for (const e of U.hist || []) { if (list.length >= n) break; if (!got.has(e.k) && histInfo(e.k)) { got.add(e.k); list.push(e); } }
  return `<div class="sect-h"><h2>Recently viewed</h2><button data-go="history">Full history</button></div>
    <div class="rv-box"><div class="rv-bar"><span>Show the last</span><div class="seg" role="group" aria-label="How many to show">${RECENT.map(x => `<button data-recent="${x}" class="${x === n ? 'on' : ''}">${x}</button>`).join('')}</div></div>
    ${list.length ? `<ol class="rv">${list.map(e => histRow(e, ago(e.at))).join('')}</ol>` : '<p class="rv-empty">The chapters, books, stories, topics and quizzes you open will gather here.</p>'}</div>`;
}
// the whole history on a page of its own, by day, with a choice of kind
let histKind = '';
function vHistory() {
  const all = (U.hist || []).filter(e => histInfo(e.k)), list = all.filter(e => !histKind || histInfo(e.k).t === histKind);
  const day = at => { const d = new Date(at), t = new Date(); t.setHours(0, 0, 0, 0); const n = Math.round((t - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: d.getFullYear() === t.getFullYear() ? undefined : 'numeric' }); };
  const days = [];
  for (const e of list) { const d = day(e.at); if (days.at(-1)?.[0] !== d) days.push([d, []]); days.at(-1)[1].push(e); }
  const n = t => all.filter(e => histInfo(e.k).t === t).length;
  view().innerHTML = `${pageHead('morning', 'History', `Everything you have opened in Lamplight, the newest first. ${all.length ? `${all.length} ${all.length === 1 ? 'page' : 'pages'} so far.` : ''}`)}<div class="wrap pagebody hist-page">
    <div class="chips hist-kinds"><button class="chip${histKind ? '' : ' on'}" data-histk="">All <em>${all.length}</em></button>${HIST_KINDS.filter(([t]) => n(t)).map(([t, name, ic]) => `<button class="chip${histKind === t ? ' on' : ''}" data-histk="${t}">${IC[ic]}${name} <em>${n(t)}</em></button>`).join('')}</div>
    ${days.length ? days.map(([d, es]) => `<section class="hist-day"><h2 class="hist-d"><span>${esc(d)}</span><small>${es.length}</small></h2><ol class="rv hist">${es.map(e => histRow(e, new Date(e.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }))).join('')}</ol></section>`).join('')
      : `<div class="hist-none">${IC.corner}<p>Nothing here yet. Open a chapter, a book or a story and it will be noted here.</p></div>`}
    ${all.length ? '<p class="hist-foot"><button class="btn" data-l="clearhist">Clear the history</button></p>' : ''}</div>`;
}
LACT.clearhist = () => { if (!confirm('Clear your whole history? This cannot be undone.')) return; U.hist = []; U.seen = []; saveUser(); vHistory(); toast('History cleared'); };

/* My Corner holds only what the reader saves to it, with the Save to My Corner button on a
   chapter, a book, a story, a topic, a quiz, a question or a plan. U.keep lists them as
   { t: kind, id, at }; each kind keeps its newest ten, so saving an eleventh lets the oldest go. */
const KEEP_EACH = 10, KEEP_KINDS = 'bible book story topic quiz qa plans'.split(' ');
const qaId = x => hashOf(x.q).toString(36);
const qaOf = id => QA.find(x => qaId(x) === id);
const kept = (t, id) => (U.keep || []).some(x => x.t === t && x.id === id);
const keptOf = t => (U.keep || []).filter(x => x.t === t);
function toggleKeep(t, id) {
  const was = kept(t, id), list = (U.keep || []).filter(x => !(x.t === t && x.id === id)), full = !was && keptOf(t).length >= KEEP_EACH;
  if (!was) list.unshift({ t, id, at: Date.now() });
  U.keep = KEEP_KINDS.flatMap(k => list.filter(x => x.t === k).sort((x, y) => y.at - x.at).slice(0, KEEP_EACH));
  saveUser();
  toast(was ? 'Taken out of My Corner' : full ? 'Saved to My Corner. The oldest made room for it.' : 'Saved to My Corner');
}
function keepBtn(t, id, small) {
  const on = kept(t, id);
  return `<button class="keep${on ? ' on' : ''}${small ? ' sm' : ''}" data-keep="${t}|${id}" aria-pressed="${on}" title="${on ? 'Take it out of My Corner' : 'Save it to My Corner'}">${on ? IC.kept : IC.keep}<span>${on ? 'In My Corner' : 'Save to My Corner'}</span></button>`;
}
// the book for a page the reader has been to, or nothing when it is no longer open to them
function seenSpine({ t, id }) {
  const spine = (title, sub, go, orn) => ({ title, sub, c: cloth(id), go, orn });
  if (t === 'bible') { const [bk] = id.split('.'); return BM[bk] && spine(refLabel(id), trShort(readTr()), id, '✠'); }
  if (t === 'book') { if (!libOpen(id)) return ''; const at = U.bk?.[id]; return { ...libItem(id), sub: at ? `Ch. ${at.c}` : libItem(id).sub, go: at ? `book.${id}.${at.c}` : `book.${id}`, mark: false }; }
  if (t === 'story') { const st = STORIES.find(x => x.id === id); return st && spine(st.title, refLabel(st.ref).split(' ')[0], `story.${id}`, '★'); }
  if (t === 'topic') { const g = GUIDES.find(x => x.id === id); return g && topicFor(g, ageGroup()) && spine(g.title, `${Object.keys(U.guide[id] || {}).length}/${g.readings.length}`, `guide.${id}`, '✦'); }
  if (t === 'quiz') {
    const [a, b] = id.split('.'), best = U.quiz.best[id], sub = best !== undefined ? `Best ${best}` : 'Quiz';
    if (a === 'daily') return spine('Today’s quiz', U.quiz.daily[todayKey()] !== undefined ? `${U.quiz.daily[todayKey()]}/5` : 'Daily', 'quiz.daily', '✎');
    if (a === 'random') return spine('Random quiz', `${b} questions`, `quiz.${id}`, '✎');
    if (a === 'story') { const st = STORIES.find(x => x.id === b); return st && spine(st.title, sub, `quiz.${id}`, '✎'); }
    if (a === 'mix') return levelOf(b) && spine(`${levelOf(b).name} mix`, sub, `quiz.${id}`, '✎');
    return topicOf(a) && levelOf(b) && !lockOf(a, b) && spine(`${topicOf(a).name} (${levelOf(b).name})`, sub, `quiz.${id}`, '✎');
  }
  if (t === 'qa') return ageGroup() !== 'child' && (id === 'all' ? spine('All questions', `${QA.length} Q&A`, 'qa', '❝') : PREACHERS[id] && spine(PREACHERS[id].name, `${QA.filter(x => x.by === id).length} Q&A`, `qa.${id}`, '❝'));
  if (t === 'plans') return PLANS[U.plan] ? { title: PLANS[U.plan].name, sub: `${Object.keys(U.planDone[U.plan] || {}).length}/${planDays(U.plan).length}`, c: cloth(U.plan), go: 'plans', orn: '❧', mark: true } : spine('Reading plans', 'Choose', 'plans', '❧');
  return '';
}
// a saved question or plan, which the history's books above do not cover
function keepSpine(x) {
  if (x.t === 'qa') { const q = qaOf(x.id); return q && ageGroup() !== 'child' && { title: q.q.length > 34 ? q.q.slice(0, 32).replace(/\s+\S*$/, '') + '…' : q.q, sub: PREACHERS[q.by].name.split(' ').at(-1), label: q.q, c: cloth(q.by), go: `qa.n${x.id}`, orn: '❝' }; }
  if (x.t === 'plans') { const p = PLANS[x.id]; return p && { title: p.name, sub: `${p.days} days`, c: cloth(x.id), go: 'plans', orn: '❧', mark: U.plan === x.id }; }
  return seenSpine(x);
}
// a bookcase of partitions, one for each kind, every one standing even while empty
const CORNER = [
  ['bible', 'Bible chapters', 'Save a chapter from the button under its title.'],
  ['book', 'Christian books', 'Save a book from its page in the library.'],
  ['story', 'Bible stories', 'Save a story from the top of its page.'],
  ['plans', 'Reading plans', 'Save a plan from the Reading plans page.'],
  ['topic', 'Topics', 'Save a topic from the top of its page.'],
  ['quiz', 'Quizzes', 'Save a quiz from the top of the quiz.'],
  ['qa', 'Questions and answers', 'Save a question from under its answer.']];
function cornerHTML() {
  const secs = CORNER.filter(([t]) => !(t === 'qa' && ageGroup() === 'child'));
  return `<div class="bay">${secs.map(([t, name, hint]) => {
    const items = keptOf(t).map(keepSpine).filter(Boolean);
    return `<section class="cub"><header class="cub-h"><h3>${esc(name)}</h3><span class="cub-n" title="Up to ${KEEP_EACH}">${items.length}<i>/${KEEP_EACH}</i></span></header>
      <div class="cub-in shelf tomes">${items.length ? items.map(vivid).map(spineHTML).join('') : `<p class="cub-empty">${esc(hint)}</p>`}</div></section>`;
  }).join('')}</div>`;
}
const SHELF_TABS = [
  { id: 'bible', ic: 'bible', h: 32, name: 'Bible', more: ['contents', 'View as a list'], body: () => `${trSwitch()}${shelfHTML()}` },
  { id: 'christian', ic: 'books', h: 352, name: 'Christian Books', more: ['library', 'The whole library'], body: () => rackHTML(shelfOrder().flatMap(id => Object.keys(LIB).filter(k => LIB[k].sh === id && libOpen(k))).map(libItem)) },
  { id: 'mine', ic: 'corner', h: 190, name: 'My Corner', more: ['history', 'Your history'], body: cornerHTML },
  { id: 'stories', ic: 'stories', h: 46, name: 'Bible Stories', more: ['stories', 'All stories'], body: () => rackHTML(STORIES.map(s => ({ title: s.title, sub: refLabel(s.ref).split(' ')[0], c: cloth(s.id), go: `story.${s.id}`, orn: '★', kid: ageGroup() === 'child' }))) },
  { id: 'topics', ic: 'topics', h: 150, name: 'Topics', more: ['topics', 'All topics'], body: () => rackHTML(GUIDES.filter(g => topicFor(g, ageGroup())).map(g => ({ title: g.title, sub: `${g.readings.length} days`, c: cloth(g.id), go: `guide.${g.id}`, orn: '✦', mark: Object.keys(U.guide[g.id] || {}).length }))) },
  { id: 'quiz', ic: 'quiz', h: 268, name: 'Quiz', more: ['quiz', 'All quizzes'], body: () => rackHTML(quizSpines()) },
  { id: 'qa', ic: 'qa', h: 214, name: 'Q&A', adult: true, more: ['qa', 'All questions'], body: () => rackHTML([...new Set(QA.map(x => x.by))].map(k => ({ title: PREACHERS[k].name, sub: `${QA.filter(x => x.by === k).length} Q&A`, label: `Questions answered by ${PREACHERS[k].name}`, c: cloth(k), go: `qa.${k}`, orn: '❝' }))) },
  { id: 'plans', ic: 'plans', h: 14, name: 'Reading Plans', more: ['plans', 'All plans'], body: () => rackHTML(Object.entries(PLANS).filter(([, p]) => !p.supporter || has('supporter')).map(([id, p]) => ({ title: p.name, sub: `${p.days} days`, c: cloth(id), go: 'plans', orn: '❧', mark: U.plan === id }))) },
];
const shelfTabs = () => SHELF_TABS.filter(t => !(t.adult && ageGroup() === 'child'));
let shelfTab = 'bible';
const roomDoor = () => { const now = reading()[0]; return `<a class="room-door" href="#room" data-go="room">${artImg('philosopher', true)}<span><b>Your reading room</b><small>${now ? `Continue ${esc(LIB[now[0]].s || LIB[now[0]].t)}, chapter ${now[1].c}` : `${roomBooks().length} books waiting for you`}</small></span>${IC.right}</a>`; };
/* each book on the rack is { title, sub, label, c: cloth colour, go, orn: ornament, kid, mark },
   drawn in one of seven arrangements, chosen in the rack and kept in S.arr. The Bible keeps
   its own upright shelf. */
const ARRS = [['face', 'Face out'], ['up', 'Upright'], ['stack', 'Stacked'], ['lean', 'Leaning display'], ['flow', 'Carousel'], ['cards', 'Cards'], ['list', 'Catalogue']];
const arrAt = () => Math.max(0, ARRS.findIndex(([k]) => k === S.arr));
const libItem = k => { const b = LIB[k]; return { title: b.s || b.t, sub: b.by.split(',')[0].split(' ').at(-1), label: `${b.t}, by ${b.by}`, c: b.c, go: `book.${k}`, orn: SHELVES[b.sh].orn, kid: b.for === 'kids', mark: !!U.bk?.[k] }; };
const itemCover = o => `<span class="cover${o.kid ? ' kid' : ''}" style="--c:${o.c}" aria-hidden="true"><span class="cv-in"><span class="cv-orn">${o.orn}</span><b class="cv-t">${esc(o.title)}</b><span class="cv-rule"></span><span class="cv-by">${esc(o.sub)}</span></span>${o.mark ? '<i class="rk-mk"></i>' : ''}</span>`;
const itemBtn = (o, cls, inner) => `<button class="${cls}${o.v ? ` rk-v${o.v}` : ''}${o.sans ? ' sans' : ''}" style="--c:${o.c}${o.ink ? `;--ink:${o.ink}` : ''}" data-go="${o.go}" title="${esc(o.label || o.title)}" aria-label="${esc(o.label || o.title)}">${inner}</button>`;
/* outside the Bible each book is dressed like a modern trade book: a jacket colour (c) with
   lettering in its own ink, set in a serif or a bold sans, and now and then a small device (v):
   a dot, a picture band at the foot, or a rule at the head. The same book looks the same every time. */
const BOOK_C = [['#efe7d6', '#a3221b'], ['#2b2f36', '#f2efe8'], ['#1f2f4f', '#f4efe4'], ['#e9e2cf', '#2a2a2a'], ['#22403a', '#f3efe2'], ['#e2552d', '#fbefe0'], ['#21456e', '#f4efe4'],
  ['#f2ede2', '#1d1d1d'], ['#8c2330', '#f6e9da'], ['#1e1e22', '#f1e9d8'], ['#ebe6dc', '#8f1f1f'], ['#3c5f8a', '#f6efe3'], ['#6b4e2e', '#f3e6cc'], ['#3f5b3a', '#f1ead8']];
const vivid = o => { const h = hashOf(o.go + o.title), [c, ink] = BOOK_C[h % BOOK_C.length]; return { ...o, c, ink, v: (h >>> 6) % 4, sans: (h >>> 9) % 2 }; };
function rackHTML(items) {
  if (!items.length) return '';
  items = items.map(vivid);
  const a = ARRS[arrAt()][0];
  if (a === 'up') return `<div class="shelf tomes rk-up">${items.map(spineHTML).join('')}</div>`;
  if (a === 'stack') {
    // piles of up to five books lying flat, each a little narrower or wider than the next
    const piles = [];
    for (let i = 0; i < items.length; i += 5) piles.push(items.slice(i, i + 5));
    return `<div class="rk-stack">${piles.map(p => `<div class="rk-pile">${p.map((o, i) => itemBtn(o, `rk-flat${o.kid ? ' kid' : ''}`, `<span class="rk-ft">${esc(o.title)}</span><span class="rk-fs">${esc(o.sub)}</span>${o.mark ? '<i class="rk-mk"></i>' : ''}`).replace('style="', `style="--w:${86 + (hashOf(o.go) % 15)}%;--r:${(hashOf(o.go) % 5) - 2}deg;`)).join('')}</div>`).join('')}</div>`;
  }
  if (a === 'cards') return `<div class="rk-cards">${items.map(o => itemBtn(o, 'rk-card', `<span class="rk-co">${o.orn}</span><span class="rk-ct"><b>${esc(o.title)}</b><small>${esc(o.sub)}</small></span>${o.mark ? '<i class="rk-mk"></i>' : ''}`)).join('')}</div>`;
  if (a === 'list') return `<div class="rk-list">${items.map(o => itemBtn(o, 'rk-row', `<span class="rk-dot">${o.orn}</span><b>${esc(o.title)}</b><small>${esc(o.sub)}</small>${o.mark ? '<em>Started</em>' : ''}${IC.right}`)).join('')}</div>`;
  return `<div class="rk-${a}">${items.map(o => itemBtn(o, 'rk-it', `${itemCover(o)}<span class="rk-t">${esc(o.title)}</span>`)).join('')}</div>`;
}
function homeShelfHTML() {
  const tabs = shelfTabs(), t = tabs.find(x => x.id === shelfTab) || tabs[0], ti = tabs.indexOf(t), a = arrAt();
  return `<div class="shfolder">
    <div class="shtabs" role="tablist" aria-label="Shelf">${tabs.map(x => `<button role="tab" data-shtab="${x.id}" aria-selected="${x === t}" class="st${x === t ? ' on' : ''}" style="--h:${x.h}"><span class="st-ic" aria-hidden="true">${IC[x.ic]}</span><span class="st-l">${esc(x.name)}</span></button>`).join('')}</div>
    <div class="rack${ti === 0 ? ' first' : ''}" role="tabpanel">
      ${t.id === 'bible' || t.id === 'mine' ? '' : `<div class="shsw" aria-label="How the books are arranged"><button data-arr="-1" aria-label="Previous arrangement">${IC.left}</button><span><b>${ARRS[a][1]}</b><small>${a + 1} of ${ARRS.length}</small></span><button data-arr="1" aria-label="Next arrangement">${IC.right}</button></div>`}
      <div class="shpanel shp-${t.id}">${t.body()}</div></div></div>`;
}
// My Corner as a page of its own, for the bar along the bottom on phones
function vCorner() {
  view().innerHTML = `${pageHead('philosopher', 'My Corner', 'What you have saved, ten of each kind. Save an eleventh and the oldest makes room.')}<div class="wrap pagebody corner-page"><div class="rack solo">${cornerHTML()}</div></div>`;
}
