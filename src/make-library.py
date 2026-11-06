"""Builds site/data/lib from Project Gutenberg's HTML editions of the library's books (see
BOOKS in src/library.js for what each one is). Each book becomes a folder of chapters,
<slug>/<n>.json, a list of blocks: ['h', heading], ['p', text], ['q', quoted text],
['v', [lines]] for verse, and ['i', file, caption] for a picture. Text keeps only <i> and <b>.
catalog.json lists every book's chapters, with their titles and lengths.
Download each book first (https://www.gutenberg.org/cache/epub/<id>/pg<id>-images.html,
and its images folder for the illustrated ones), then:
  python3 src/make-library.py path/to/folder-of-<id>.html
Pictures need ImageMagick's magick and the files in <folder>/<id>/images."""
import html, json, os, re, shutil, subprocess, sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'site/data/lib')

# slug: Gutenberg id, the heading level chapters start at, where the book starts (the first
# chapter heading, a regular expression), whether to keep its pictures, and sections to leave out
BOOKS = {
  'confessions': dict(id=3296, level=2, start=r'^BOOK I$'),
  'christian-liberty': dict(id=1911, level=2, start=r'^LETTER'),
  'foxe': dict(id=22400, level=2, start=r'^CHAPTER I\b', merge=3),
  'grace-abounding': dict(id=654, level=2, start=r'A PREFACE'),
  'pilgrims-progress': dict(id=131, level=3, start=r'.', split=r'^(THE FIRST STAGE|THE \w+ STAGE|THE SECOND PART)'),
  'holy-war': dict(id=395, level=2, start=r'^A RELATION', split=r'^\s*$'),
  'everlasting-rest': dict(id=58135, level=2, start=r'^CHAP\. I\b'),
  'edwards-sermons': dict(id=34632, level=3, start=r'^SELECTED SERMONS OF JONATHAN'),
  'brainerd': dict(id=65066, level=2, start=r'^CHAPTER I\.'),
  'wicket-gate': dict(id=60669, level=2, start=r'^Around the Wicket'),
  'way-to-god': dict(id=30449, level=1, start=r'^CHAPTER I\b'),
  'secret-power': dict(id=33341, level=1, start=r'^CHAPTER I\b'),
  'practical-religion': dict(id=38162, level=2, start=r'^I$'),
  'the-cross': dict(id=62001, level=2, start=r'THE CROSS', end=r'^TRACTS', skip=1),
  'holy-spirit': dict(id=30241, level=1, start=r'^Chapter I\b'),
  'christian-life': dict(id=55743, level=2, start=r'^I\s'),
  'greatest-thing': dict(id=16739, level=3, start=r'^INTRODUCTORY'),
  'power-through-prayer': dict(id=65115, level=2, start=r'^I$'),
  'purpose-in-prayer': dict(id=66112, level=2, start=r'^I$'),
  'humility': dict(id=57121, level=5, start=r'^PREFACE'),
  'spirit-filled': dict(id=33247, level=2, start=r'THE SPIRIT-FILLED LIFE'),
  'life-of-trust': dict(id=27288, level=2, start=r'^CHAPTER I\b'),
  'kept': dict(id=31647, level=2, start=r'^CHAPTER I\b'),
  'in-his-steps': dict(id=4540, level=3, start=r'^Chapter One'),
  'stepping-heavenward': dict(id=2515, level=3, start=r'.', first=r'Chapter 1'),
  'pilgrim-children': dict(id=39452, level=3, start=r'^PREFACE', pics=1),
  'childs-bible': dict(id=25309, level=3, start=r'^PREFACE', pics=1),
  'life-of-christ': dict(id=40460, level=2, start=r'^Why Everybody'),
  'peep-of-day': dict(id=53894, level=2, start=r'^LESSON I\b', pics=1),
  'divine-songs': dict(id=13439, level=2, start=r'^Song 1\.', heads=r'^(Song \d+\.|A Cradle Hymn|A Slight SPECIMEN)'),
  'jessica': dict(id=50104, level=2, start=r'^CHAPTER I\b', pics=1),
  'probable-sons': dict(id=10777, level=2, start=r'^CHAPTER I\b'),
  'princess-goblin': dict(id=708, level=3, start=r'.'),
  'north-wind': dict(id=225, level=2, start=r'^CHAPTER I\b'),
  'morning-bells': dict(id=11563, level=3, start=r'^1\. First Day'),
  'institutes-1': dict(id=45001, level=2, start=r'^Chapter I\b'),
  'institutes-2': dict(id=64392, level=3, start=r'^CHAPTER I\b'),
}
# sections that are not part of the reading
SKIP = re.compile(r'^(contents|table of contents|list of illustrations|illustrations|index|footnotes?|notes|scripture index|index of|page|transcriber|the end|finis|advertisements?|tracts and other works|works by|by the same|book catalogue|religious and devotional|works for|gould and lincoln|books for|cover art|note by the trustees|valuable works)', re.I)
SMALL = set('a an and as at but by for from in into of on or the to with'.split())

def title_case(t):
  """a heading set in capitals, as old books print them, in ordinary title case"""
  # each part of a heading such as 'PREFACE: To Mothers' on its own
  if ': ' in t: return ': '.join(title_case(x) for x in t.split(': '))
  letters = [c for c in t if c.isalpha()]
  if not letters or sum(c.isupper() for c in letters) / len(letters) < .8: return t
  out = []
  for i, w in enumerate(t.split(' ')):
    core = re.sub(r'\W', '', w)
    if re.fullmatch(r'[IVXLC]+', core) and core not in ('I',) or (core == 'I' and i and out and out[-1].lower().startswith(('chapter', 'book', 'part', 'lesson', 'chap'))): out.append(w)
    elif i and core.lower() in SMALL and not re.search(r'[.:]$', out[-1]): out.append(w.lower())
    else: out.append(re.sub(r"[A-Za-z][A-Za-z'’]*", lambda m: m[0][0].upper() + m[0][1:].lower(), w))
  return ' '.join(out)

# a line break in the text, as opposed to one in the page's source
BR = '\x00'

def clean(s):
  return re.sub(r'\s+', ' ', s).strip()

class Book(HTMLParser):
  """Reads a Gutenberg page into a flat list of ('h1'..'h6', text), ('p', text), ('q', text),
  ('v', [lines]) and ('i', src, caption), leaving out the Gutenberg header and footer."""
  def __init__(self):
    super().__init__(convert_charrefs=True)
    self.out, self.buf, self.stack, self.skip, self.on = [], None, [], 0, False
    self.poem, self.line, self.quote, self.img = None, None, 0, None
  def handle_starttag(self, tag, a):
    a = dict(a); cls = a.get('class') or ''
    if a.get('id') == 'pg-header': self.skip += 1; self.stack.append(('hdr', tag)); return
    if a.get('id') == 'pg-footer': self.on = False
    if not self.on and a.get('id') != 'pg-header': pass
    if tag in ('span',) and ('pagenum' in cls or 'pageno' in cls or 'page' == cls): self.stack.append(('drop', tag)); self.skip += 1; return
    if tag == 'a' and ('fnanchor' in cls or 'footnote' in (a.get('href') or '').lower() or re.match(r'#(fn|note|Footnote)', a.get('href') or '', re.I)): self.stack.append(('drop', tag)); self.skip += 1; return
    if tag in ('style', 'script', 'title'): self.stack.append(('drop', tag)); self.skip += 1; return
    self.stack.append((None, tag))
    if self.skip: return
    if tag == 'div' and re.search(r'\b(footnotes?|footnote)\b', cls): self.stack[-1] = ('drop', tag); self.skip += 1; return
    if re.fullmatch(r'h[1-6]', tag) or tag == 'p' or tag == 'li' or (tag == 'td' and self.poem is None):
      self.buf = []; self.kind = tag if tag[0] == 'h' else 'p'
    if tag == 'blockquote': self.quote += 1
    if tag == 'div' and re.search(r'\b(poem|poetry|stanza|verse)\b', cls) and self.poem is None: self.poem = []; self.stack[-1] = ('poem', tag)
    elif self.poem is not None and (tag == 'span' or tag == 'div') and re.search(r'\b(i\d+|line)\b', cls) and self.buf is None: self.line = []; self.stack[-1] = ('line', tag)
    if tag == 'br' and self.buf is not None: self.buf.append(BR)
    if tag == 'br' and self.line is not None: self.line.append(BR)
    if tag in ('i', 'em', 'cite'): self.put('<i>')
    if tag in ('b', 'strong'): self.put('<b>')
    if tag == 'img' and self.on:
      src = a.get('src', '')
      if src and not re.search(r'cover|title|logo', src, re.I): self.out.append(['i', src, clean(a.get('alt') or '')])
  def handle_startendtag(self, tag, a):
    if tag in ('br', 'img'):
      self.handle_starttag(tag, a)
      self.stack.pop()
  def handle_endtag(self, tag):
    while self.stack:
      kind, t = self.stack.pop()
      if kind in ('drop', 'hdr'): self.skip -= 1
      if kind == 'hdr': self.on = True
      if kind == 'line' and self.line is not None:
        l = clean(''.join(self.line).replace(BR, ' '))
        if l: self.poem.append(l)
        self.line = None
      if kind == 'poem' and self.poem is not None:
        if self.poem: self.out.append(['v', self.poem])
        self.poem = None
      if t == tag: break
    if self.skip: return
    if tag in ('i', 'em', 'cite'): self.put('</i>')
    if tag in ('b', 'strong'): self.put('</b>')
    if tag == 'blockquote': self.quote = max(0, self.quote - 1)
    if (re.fullmatch(r'h[1-6]', tag) or tag in ('p', 'li', 'td')) and self.buf is not None:
      raw = ''.join(self.buf); self.buf = None
      if self.poem is not None:
        for l in raw.split(BR):
          l = clean(l)
          if l: self.poem.append(l)
        return
      if self.kind == 'p' and raw.count(BR) >= 2 and len(raw) < 1200:
        lines = [clean(l) for l in raw.split(BR) if clean(l)]
        if len(lines) >= 3: self.out.append(['v', lines]); return
      t = clean(raw.replace(BR, ' '))
      if t: self.out.append([self.kind if self.kind[0] == 'h' else ('q' if self.quote else 'p'), t])
  def put(self, s):
    if self.skip or not self.on: return
    if self.line is not None: self.line.append(s)
    elif self.buf is not None: self.buf.append(s)
  def handle_data(self, d):
    if self.skip or not self.on: return
    d = html.escape(d.replace('\n', ' '), quote=False)
    if self.line is not None: self.line.append(d)
    elif self.buf is not None: self.buf.append(d)
    elif self.poem is not None and d.strip(): self.poem.append(clean(d))

def tidy(t):
  # unmatched or empty tags, and spaces inside them
  # page numbers printed in the text, as {12} or [12]
  t = re.sub(r'[{\[]\d+[}\]]\s*', '', t)
  t = re.sub(r'<(i|b)>\s*</\1>', '', t)
  t = re.sub(r'\s+(</[ib]>)', r'\1 ', t).replace(' </', '</')
  for tag in 'ib':
    o, c = t.count(f'<{tag}>'), t.count(f'</{tag}>')
    if o != c: t = t.replace(f'<{tag}>', '').replace(f'</{tag}>', '')
  return clean(t)
plain = lambda t: clean(re.sub(r'<[^>]+>', '', html.unescape(t)))

def chapters(items, cfg):
  level, start = cfg['level'], re.compile(cfg['start'])
  out, cur, started = [], None, False
  heads = cfg.get('heads') and re.compile(cfg['heads'])
  for it in items:
    # plain-text editions mark their chapters with ordinary lines
    if heads and it[0] == 'p' and heads.search(plain(it[1])): it = [f'h{level}', it[1]]
    k = it[0]
    is_h = k[0] == 'h' and len(k) == 2
    lv = int(k[1]) if is_h else 9
    if is_h and lv <= level:
      title = re.sub(r'\s*ToC$', '', plain(it[1]))
      if not started:
        if not start.search(title): continue
        started = True
      if SKIP.match(title): cur = None; continue
      # a heading with nothing under it yet joins the next one, as Part One above Chapter One
      if cur and not cur['b'] and lv <= level:
        cur['t'] = f"{cur['t']}: {title}" if len(cur['t']) < 40 else title; continue
      if cfg.get('end') and re.search(cfg['end'], title): break
      cur = {'t': title, 'b': []}; out.append(cur); continue
    if not started or cur is None: continue
    if is_h:
      t = tidy(it[1])
      if t: cur['b'].append(['h', t])
    elif k in ('p', 'q'):
      t = tidy(it[1])
      if t and not re.fullmatch(r'\[?(p\.\s*)?[\divxlc]+\]?', plain(t), re.I): cur['b'].append([k, t])
    elif k == 'v': cur['b'].append(['v', [tidy(l) for l in it[1] if tidy(l)]])
    # a picture, but not a decorated first letter
    elif k == 'i' and cfg.get('pics') and len(plain(it[2])) != 1: cur['b'].append(['i', it[1], plain(it[2])])
  out = [c for c in out if words(c['b']) >= 40 or any(b[0] == 'i' for b in c['b'])]
  for c in out:
    while c['b'] and c['b'][-1][0] == 'p' and re.match(r'^(THE END|FINIS|End of)', plain(c['b'][-1][1]), re.I): c['b'].pop()
    # a chapter called only by its number takes its name from the short line under it
    b = c['b']
    if re.fullmatch(r'(CHAPTER |CHAP\. |LESSON )?[IVXLC\d]+\.?', c['t'], re.I) and b and b[0][0] in ('p', 'h') and len(plain(b[0][1])) < 90:
      c['t'] = f"{c['t'].rstrip('.')}. {plain(b.pop(0)[1])}"
    elif re.fullmatch(r'[IVXLC]+\.?', c['t']): c['t'] = f"Chapter {c['t'].rstrip('.')}"
    c['t'] = title_case(re.sub(r'^(Chapter \d+)\. [IVXL]+\.?\s*', r'\1. ', c['t']).replace('.:', ':').strip().rstrip('.:'))
  return [part for c in out[cfg.get('skip', 0):] for part in parts(c)]

LONG, PART = 9000, 5000
def parts(c):
  """a very long chapter, as some books are one long story, is read in parts of about PART words"""
  if words(c['b']) <= LONG: return [c]
  out, cur, n = [], [], 0
  for b in c['b']:
    w = words([b])
    # a part ends at a heading when it can, or at the end of a paragraph
    if cur and (n >= PART and (b[0] == 'h' or n >= PART * 1.4)) and b[0] != 'i':
      out.append(cur); cur, n = [], 0
    cur.append(b); n += w
  if cur:
    if out and n < PART / 3: out[-1] += cur
    else: out.append(cur)
  return [{'t': f"{c['t']} ({i} of {len(out)})", 'b': b} for i, b in enumerate(out, 1)]

def words(blocks):
  n = 0
  for b in blocks:
    if b[0] in ('p', 'q', 'h'): n += len(plain(b[1]).split())
    elif b[0] == 'v': n += sum(len(plain(l).split()) for l in b[1])
  return n

# pictures not shown in a children's book: Doré's Flood has its drowning people unclothed
LEAVE_OUT = {'childs-bible': ('img-015',)}

def picture(src, folder, gid, slug):
  """copies a picture into the book's folder as a small webp, or leaves it out"""
  path = os.path.join(folder, str(gid), src)
  if not os.path.exists(path): return None
  name = re.sub(r'[^a-z0-9]+', '-', os.path.splitext(os.path.basename(src))[0].lower()) + '.webp'
  if name[:-5] in LEAVE_OUT.get(slug, ()): return None
  # decorated first letters and printers' rules are small or thin
  size = subprocess.run(['magick', 'identify', '-format', '%w %h', path + '[0]'], capture_output=True, text=True).stdout.split()
  if len(size) == 2 and (int(size[0]) < 220 or int(size[1]) < 160): return None
  dest = os.path.join(OUT, slug, name)
  r = subprocess.run(['magick', path, '-resize', '640x640>', '-quality', '60', dest], capture_output=True)
  return name if r.returncode == 0 else None

def main(folder):
  catalog = {}
  for slug, cfg in BOOKS.items():
    src = os.path.join(folder, f"{cfg['id']}.html")
    p = Book(); p.feed(open(src, encoding='utf8', errors='replace').read())
    chs = chapters(p.out, cfg)
    # a book's own name, repeated before several chapter names, is left off them
    heads = [c['t'].split(': ')[0] for c in chs if ': ' in c['t']]
    for h in {h for h in heads if heads.count(h) >= 3}:
      for c in chs:
        if c['t'].startswith(h + ': '): c['t'] = c['t'][len(h) + 2:]
    d = os.path.join(OUT, slug)
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    for i, c in enumerate(chs, 1):
      blocks = []
      for b in c['b']:
        if b[0] == 'i':
          name = picture(b[1], folder, cfg['id'], slug)
          if name: blocks.append(['i', name, b[2]])
        else: blocks.append(b)
      c['b'] = blocks
      json.dump(blocks, open(os.path.join(d, f'{i}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    catalog[slug] = [[c['t'], words(c['b'])] for c in chs]
    print(f"{slug}: {len(chs)} chapters, {sum(w for _, w in catalog[slug]):,} words")
  json.dump(catalog, open(os.path.join(OUT, 'catalog.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
  main(sys.argv[1])
