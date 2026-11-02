"""Inline the CSS and JS into site/index.html, the page that gets published."""
import pathlib
import shutil

src = pathlib.Path(__file__).parent
css = (src / 'style.css').read_text(encoding='utf-8')
js = (src / 'content.js').read_text(encoding='utf-8') + '\n' + (src / 'topics.js').read_text(encoding='utf-8') + '\n' + (src / 'qa.js').read_text(encoding='utf-8') + '\n' + (src / 'app.js').read_text(encoding='utf-8')
fonts = ('https://fonts.googleapis.com/css2?family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400'
         '&family=Alegreya+Sans+SC:wght@500&family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400'
         '&family=EB+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Libre+Caslon+Display'
         '&family=Libre+Caslon+Text:ital,wght@0,400;1,400'
         '&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;1,7..72,400;1,7..72,500&display=swap')
html = f'''<title>Lamplight Study Bible</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{fonts}">
<style>
{css}
</style>
<script>
{js}
</script>
'''
site = src.parent / 'site'
(site / 'index.html').write_text(html, encoding='utf-8')
print(len(html.encode()), 'bytes')

# dist/ is the standalone copy for public hosting: a complete document, which
# the Claude viewer and src/serve.js otherwise wrap around the page.
reset = (':root{color-scheme:light;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}'
         'body{margin:0}img{max-width:100%}[hidden]{display:none!important}')
head, script = html.split('<script>', 1)
page = (f'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
        f'<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        f'<meta name="description" content="A free study Bible with notes, topics and reading plans.">\n'
        f'<style>{reset}</style>\n{head}</head>\n<body>\n<script>{script}</body>\n</html>\n')
dist = src.parent / 'dist'
dist.mkdir(exist_ok=True)
(dist / 'index.html').write_text(page, encoding='utf-8')
for name in ('art', 'data'):
    shutil.copytree(site / name, dist / name, dirs_exist_ok=True)
