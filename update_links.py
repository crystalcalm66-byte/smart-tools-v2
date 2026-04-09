from pathlib import Path
root = Path('.')
root_files = ['index.html', 'about.html', 'privacy.html', 'sitemap.html']
root_replacements = [
    ('href="/"', 'href="./"'),
    ('href="/about.html"', 'href="about.html"'),
    ('href="/privacy.html"', 'href="privacy.html"'),
    ('href="/sitemap.html"', 'href="sitemap.html"'),
]
for relative_path in root_files:
    p = root / relative_path
    if not p.exists():
        continue
    text = p.read_text(encoding='utf-8')
    for old, new in root_replacements:
        text = text.replace(old, new)
    p.write_text(text, encoding='utf-8')

sitemap = root / 'sitemap.html'
if sitemap.exists():
    text = sitemap.read_text(encoding='utf-8')
    text = text.replace('href="/tools/', 'href="tools/')
    text = text.replace('href="/sitemap.xml"', 'href="sitemap.xml"')
    sitemap.write_text(text, encoding='utf-8')

root_tool_pages = ['sentiment-analyzer.html']
for page in root_tool_pages:
    p = root / page
    if not p.exists():
        continue
    text = p.read_text(encoding='utf-8')
    text = text.replace('href="/"', 'href="index.html"')
    text = text.replace('href="/privacy.html"', 'href="privacy.html"')
    text = text.replace('href="/#', 'href="index.html#')
    p.write_text(text, encoding='utf-8')

for tool_path in sorted((root / 'tools').glob('*.html')):
    text = tool_path.read_text(encoding='utf-8')
    text = text.replace('href="/"', 'href="../index.html"')
    text = text.replace('href="/privacy.html"', 'href="../privacy.html"')
    text = text.replace('href="/#', 'href="../index.html#')
    tool_path.write_text(text, encoding='utf-8')
