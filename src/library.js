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
function spineHTML({ title, sub = '', label = title, c, go, orn, kid, mark }) {
  return `<div class="spine-w"><button class="tome${kid ? ' kid' : ''}${title.length >= 26 ? ' long' : ''}" style="--c:${c}" data-go="${go}" title="${esc(label)}" aria-label="${esc(label)}"><span class="tm-o" aria-hidden="true">${orn}</span><span class="tm-t">${esc(title)}</span><span class="tm-a${sub.length >= 8 ? ' tight' : ''}">${esc(sub)}</span>${mark ? '<i class="tm-mark"></i>' : ''}</button></div>`;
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
    <div class="askrow"><button class="btn solid" data-go="book.${k}.${at?.c || 1}">${at ? `Continue · chapter ${at.c}` : 'Start reading'}</button><button class="btn" data-l="room" data-k="${k}">${inRoom ? 'In your reading room ✓' : 'Add to your reading room'}</button></div>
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
  const child = ageGroup() === 'child', spine = (id, title, sub, go, mark) => spineHTML({ title, sub, c: cloth(id), go, orn: '✎', mark });
  return [spine('daily', 'Today’s quiz', 'Daily', 'quiz.daily', U.quiz.daily[todayKey()] !== undefined),
    ...(child ? STORIES.map(s => spine(s.id, s.title, 'Story', `quiz.story.${s.id}`, U.quiz.best[`story.${s.id}`] !== undefined)) : []),
    ...quizLevels().filter(l => !lockOf('', l.id)).map(l => spine(l.id, `${l.name} mix`, 'Mixed', `quiz.mix.${l.id}`, U.quiz.best[`mix.${l.id}`] !== undefined)),
    ...QUIZ_TOPICS.map(t => spine(t.id, t.name, 'Topic', `quiz.${t.id}.beginner`, U.quiz.best[`${t.id}.beginner`] !== undefined)),
    spine('random', 'Random quiz', 'Shuffle', 'quiz.random.10'),
    ...(child ? [] : [spine('host', 'Host a quiz night', 'Groups', 'host')])].join('');
};
/* My Corner: what the reader has been through, a shelf for each part of Lamplight, most recent
   first. route() notes each page opened in U.seen as { t: kind, id, at }; the newest few of each
   kind are kept, and they travel with the rest of the reader's marks. */
const SEEN_KINDS = 'bible book story topic quiz qa plans'.split(' '), SEEN_EACH = 12;
function noteSeen(tok) {
  const [a, ...r] = tok.split('.'), b = r.join('.');
  const hit = /^[1-3A-Z]{3}$/.test(a) && BM[a] ? ['bible', `${a}.${+r[0] || 1}`]
    : a === 'book' && LIB[r[0]] ? ['book', r[0]]
    : a === 'story' && STORIES.some(x => x.id === b) ? ['story', b]
    : a === 'guide' && GUIDES.some(g => g.id === b) ? ['topic', b]
    : a === 'quiz' && b && b !== 'ai' && canSave() ? ['quiz', b]
    : tok === 'qa' || (a === 'qa' && PREACHERS[b]) ? ['qa', b || 'all']
    : tok === 'plans' ? ['plans', 'plans'] : null;
  if (!hit) return;
  const [t, id] = hit, list = (U.seen || []).filter(x => !(x.t === t && x.id === id));
  list.unshift({ t, id, at: Date.now() });
  U.seen = SEEN_KINDS.flatMap(k => list.filter(x => x.t === k).slice(0, SEEN_EACH)).sort((x, y) => y.at - x.at);
  saveUser();
}
const seenOf = t => (U.seen || []).filter(x => x.t === t);
// a spine for a page the reader has been to, or nothing when it is no longer open to them
function seenSpine({ t, id }) {
  const spine = (title, sub, go, orn) => spineHTML({ title, sub, c: cloth(id), go, orn });
  if (t === 'bible') { const [bk] = id.split('.'); return BM[bk] && spine(refLabel(id), trShort(readTr()), id, '✠'); }
  if (t === 'book') { if (!libOpen(id)) return ''; const at = U.bk?.[id]; return spineHTML({ title: LIB[id].s || LIB[id].t, sub: at ? `Ch. ${at.c}` : LIB[id].by.split(',')[0].split(' ').at(-1), label: LIB[id].t, c: LIB[id].c, go: at ? `book.${id}.${at.c}` : `book.${id}`, orn: SHELVES[LIB[id].sh].orn, kid: LIB[id].for === 'kids' }); }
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
  if (t === 'plans') return PLANS[U.plan] ? spineHTML({ title: PLANS[U.plan].name, sub: `${Object.keys(U.planDone[U.plan] || {}).length}/${planDays(U.plan).length}`, c: cloth(U.plan), go: 'plans', orn: '❧', mark: true }) : spine('Reading plans', 'Choose', 'plans', '❧');
  return '';
}
const CORNER = [['book', 'Books you have opened'], ['bible', 'Bible chapters'], ['story', 'Bible stories'], ['topic', 'Topics'], ['quiz', 'Quizzes'], ['qa', 'Questions and answers'], ['plans', 'Reading plans']];
function cornerHTML() {
  const room = roomBooks();
  const secs = [room.length && ['Your reading room', caseHTML(room), roomDoor()],
    ...CORNER.map(([t, name]) => { const sp = seenOf(t).map(seenSpine).filter(Boolean); return sp.length && [name, caseOf(sp.join(''))]; })].filter(Boolean);
  return `${secs.map(([h, ...body]) => `<section class="corner-sec"><h3 class="kick">${esc(h)}</h3>${body.join('')}</section>`).join('')}
    <p class="lib-line corner-note">${secs.length > 1 ? 'What you open across Lamplight gathers here, the most recent first.' : 'As you read chapters, open books and stories, work through topics, play quizzes and follow a plan, they gather here, each on its own shelf.'}</p>`;
}
const SHELF_TABS = [
  { id: 'bible', ic: 'bible', h: 32, name: 'Bible', more: ['contents', 'View as a list'], body: () => `${trSwitch()}${shelfHTML()}` },
  { id: 'christian', ic: 'books', h: 352, name: 'Christian Books', more: ['library', 'The whole library'], body: () => caseHTML(shelfOrder().flatMap(id => Object.keys(LIB).filter(k => LIB[k].sh === id && libOpen(k)))) },
  { id: 'mine', ic: 'corner', h: 190, name: 'My Corner', more: ['room', 'Your reading room'], body: cornerHTML },
  { id: 'stories', ic: 'stories', h: 46, name: 'Bible Stories', more: ['stories', 'All stories'], body: () => caseOf(STORIES.map(s => spineHTML({ title: s.title, sub: refLabel(s.ref).split(' ')[0], c: cloth(s.id), go: `story.${s.id}`, orn: '★', kid: ageGroup() === 'child' })).join('')) },
  { id: 'topics', ic: 'topics', h: 150, name: 'Topics', more: ['topics', 'All topics'], body: () => caseOf(GUIDES.filter(g => topicFor(g, ageGroup())).map(g => spineHTML({ title: g.title, sub: `${g.readings.length} days`, c: cloth(g.id), go: `guide.${g.id}`, orn: '✦', mark: Object.keys(U.guide[g.id] || {}).length })).join('')) },
  { id: 'quiz', ic: 'quiz', h: 268, name: 'Quiz', more: ['quiz', 'All quizzes'], body: () => caseOf(quizSpines()) },
  { id: 'qa', ic: 'qa', h: 214, name: 'Q&A', adult: true, more: ['qa', 'All questions'], body: () => caseOf([...new Set(QA.map(x => x.by))].map(k => spineHTML({ title: PREACHERS[k].name, sub: `${QA.filter(x => x.by === k).length} Q&A`, label: `Questions answered by ${PREACHERS[k].name}`, c: cloth(k), go: `qa.${k}`, orn: '❝' })).join('')) },
  { id: 'plans', ic: 'plans', h: 14, name: 'Reading Plans', more: ['plans', 'All plans'], body: () => caseOf(Object.entries(PLANS).filter(([, p]) => !p.supporter || has('supporter')).map(([id, p]) => spineHTML({ title: p.name, sub: `${p.days} days`, c: cloth(id), go: 'plans', orn: '❧', mark: U.plan === id })).join('')) },
];
const shelfTabs = () => SHELF_TABS.filter(t => !(t.adult && ageGroup() === 'child'));
let shelfTab = 'bible';
const roomDoor = () => { const now = reading()[0]; return `<a class="room-door" href="#room" data-go="room">${artImg('philosopher', true)}<span><b>Your reading room</b><small>${now ? `Continue ${esc(LIB[now[0]].s || LIB[now[0]].t)}, chapter ${now[1].c}` : `${roomBooks().length} books waiting for you`}</small></span>${IC.right}</a>`; };
// ten ways to draw the tabs, chosen with the arrows beside the heading and kept in S.shview.
// Each tab carries an icon, its first letter and a hue (--h) that every view colours it by.
const SH_VIEWS = [['folders', 'Folders'], ['drawers', 'Card catalogue'], ['books3d', 'Standing books'], ['glass', 'Stained glass'], ['seals', 'Wax seals'],
  ['ribbons', 'Ribbons'], ['spines', 'Book spines'], ['illum', 'Illuminated'], ['tiles', 'Glass tiles'], ['plates', 'Brass plates']];
const shView = () => Math.max(0, SH_VIEWS.findIndex(([k]) => k === S.shview));
function homeShelfHTML() {
  const tabs = shelfTabs(), t = tabs.find(x => x.id === shelfTab) || tabs[0], v = shView();
  return `<div class="sect-h"><h2>The library</h2><button data-go="${t.more[0]}">${t.more[1]}</button></div>
    <div class="shsw" aria-label="How the tabs look"><button data-shs="-1" aria-label="Previous look">${IC.left}</button><span><b>${SH_VIEWS[v][1]}</b><small>${v + 1} of ${SH_VIEWS.length}</small></span><button data-shs="1" aria-label="Next look">${IC.right}</button></div>
    <div class="shtabs v-${SH_VIEWS[v][0]}" role="tablist" aria-label="Shelf">${tabs.map((x, i) => `<button role="tab" data-shtab="${x.id}" aria-selected="${x === t}" class="st${x === t ? ' on' : ''}" style="--h:${x.h};--i:${i}"><span class="st-x" aria-hidden="true">${esc(x.name[0])}</span><span class="st-ic" aria-hidden="true">${IC[x.ic]}</span><span class="st-l">${esc(x.name)}</span></button>`).join('')}</div>
    <div class="shpanel shp-${t.id}" role="tabpanel">${t.body()}</div>`;
}
// My Corner as a page of its own, for the bar along the bottom on phones
function vCorner() {
  view().innerHTML = `${pageHead('philosopher', 'My Corner', 'What you have been through across Lamplight, the most recent first.')}<div class="wrap pagebody corner-page">${cornerHTML()}</div>`;
}
