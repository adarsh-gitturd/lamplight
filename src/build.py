"""Inline the CSS and JS into site/index.html, the page that gets published."""
import json
import pathlib
import shutil
import subprocess

src = pathlib.Path(__file__).parent
css = (src / 'style.css').read_text(encoding='utf-8')
js = '\n'.join((src / f).read_text(encoding='utf-8') for f in ('content.js', 'topics.js', 'qa.js', 'quiz.js', 'plans.js', 'shop.js', 'stories.js', 'faith.js', 'ages.js', 'accounts.js', 'journal.js', 'library.js', 'app.js'))
fonts = ('https://fonts.googleapis.com/css2?family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400'
         '&family=Alegreya+Sans+SC:wght@500&family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400'
         '&family=EB+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Libre+Caslon+Display'
         '&family=Libre+Caslon+Text:ital,wght@0,400;1,400'
         '&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;1,7..72,400;1,7..72,500&display=swap')
font_links = f'''<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{fonts}">'''
html = f'''<title>Lamplight Study Bible</title>
<meta name="claude:viewport-fit-sides" content="cover">
{font_links}
<style>
{css}
</style>
<script src="vendor/firebase.js"></script>
<script>
{js}
</script>
'''
site = src.parent / 'site'
# the Faith and life lessons. The local preview (site/) shows drafts; dist/ and www/, which are
# published, keep only the lessons a reviewer has signed off
lessons = [x for f in sorted((src / 'faith').glob('[a-d].json')) for x in json.loads(f.read_text(encoding='utf-8'))]
faith = lambda only_reviewed: json.dumps([x for x in lessons if x.get('reviewed') or not only_reviewed], ensure_ascii=False, separators=(',', ':'))
(site / 'data' / 'faith.json').write_text(faith(False), encoding='utf-8')
# accounts use Firebase, bundled once into vendor/firebase.js as window.FB
subprocess.run(['npx', 'esbuild', 'src/firebase-entry.mjs', '--bundle', '--minify', '--format=iife', '--global-name=FB',
                '--outfile=site/vendor/firebase.js', '--log-level=warning'], check=True, cwd=src.parent)
(site / 'index.html').write_text(html, encoding='utf-8')
print(len(html.encode()), 'bytes')

# dist/ is the standalone copy for public hosting: a complete document, which
# the Claude viewer and src/serve.js otherwise wrap around the page.
reset = (':root{color-scheme:light;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}'
         'body{margin:0}img{max-width:100%}[hidden]{display:none!important}')
head, script = html.split('<script>\n', 1)
page = (f'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
        f'<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        f'<meta name="description" content="A free study Bible with notes, topics and reading plans.">\n'
        f'<style>{reset}</style>\n{head}</head>\n<body>\n<script>{script}</body>\n</html>\n')
dist = src.parent / 'dist'
dist.mkdir(exist_ok=True)
(dist / 'index.html').write_text(page, encoding='utf-8')
for name in ('art', 'data', 'vendor'):
    shutil.copytree(site / name, dist / name, dirs_exist_ok=True)
(dist / 'data' / 'faith.json').write_text(faith(True), encoding='utf-8')
# the privacy policy and account deletion pages, linked from the app and the store listings
for name in ('privacy.html', 'delete-account.html'):
    shutil.copy(site / name, dist / name)

# www/ is the copy inside the Android and iOS apps. It is dist/ with the fonts
# bundled, so the apps look right with no connection.
www = src.parent / 'www'
faces = []
packages = src.parent / 'node_modules' / '@fontsource'
for package, family, weights in (
    ('alegreya-sans', 'Alegreya Sans', ('400', '500', '700', '400-italic')),
    ('alegreya-sans-sc', 'Alegreya Sans SC', ('500',)),
    ('atkinson-hyperlegible', 'Atkinson Hyperlegible', ('400', '700', '400-italic')),
    ('eb-garamond', 'EB Garamond', ('400', '500', '400-italic', '500-italic')),
    ('libre-caslon-display', 'Libre Caslon Display', ('400',)),
    ('libre-caslon-text', 'Libre Caslon Text', ('400', '400-italic')),
    ('literata', 'Literata', ('400', '500', '400-italic', '500-italic')),
):
    unicode = json.loads((packages / package / 'unicode.json').read_text())
    for subset in ('latin', 'latin-ext', 'greek'):
        for w in weights:
            weight, _, italic = w.partition('-')
            style = italic or 'normal'
            name = f'{package}-{subset}-{weight}-{style}.woff2'
            if subset not in unicode or not (packages / package / 'files' / name).exists():
                continue
            (www / 'fonts').mkdir(parents=True, exist_ok=True)
            shutil.copy(packages / package / 'files' / name, www / 'fonts' / name)
            faces.append(f"@font-face{{font-family:'{family}';font-style:{style};font-weight:{weight};font-display:swap;"
                         f"src:url({name}) format('woff2');unicode-range:{unicode[subset]}}}")
(www / 'fonts' / 'fonts.css').write_text('\n'.join(faces) + '\n', encoding='utf-8')
(www / 'index.html').write_text(page.replace(font_links, '<link rel="stylesheet" href="fonts/fonts.css">'), encoding='utf-8')
for name in ('art', 'data', 'vendor'):
    shutil.copytree(site / name, www / name, dirs_exist_ok=True)
(www / 'data' / 'faith.json').write_text(faith(True), encoding='utf-8')
