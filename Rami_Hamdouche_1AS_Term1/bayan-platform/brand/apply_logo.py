"""يطبّق شعار «الكتاب» (المفهوم 8) على كل صفحات المنصة والأيقونات."""
import io, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = lambda *a: os.path.join(ROOT, *a)

BOOK = ('<path d="M50 64 C40 54 28 50 14 52 L14 30 C28 28 40 32 50 42"/>'
        '<path d="M50 64 C60 54 72 50 86 52 L86 30 C72 28 60 32 50 42"/>')
MARK = ('<svg class="mk" viewBox="8 18 84 72" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="7" '
        f'stroke-linecap="round" stroke-linejoin="round">{BOOK}</g><circle class="dot" cx="50" cy="80" r="6.5"/></svg>')

# ملفات الشعار
io.open(P('img', 'logo-mark.svg'), 'w', encoding='utf-8').write(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="none" stroke="#0B2545" stroke-width="6" '
    f'stroke-linecap="round" stroke-linejoin="round">{BOOK}</g><circle cx="50" cy="80" r="6" fill="#E9A93B"/></svg>\n')
icon = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
        '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173a6b"/><stop offset="1" stop-color="#0B2545"/></linearGradient></defs>'
        '<rect width="512" height="512" rx="112" fill="url(#g)"/>'
        '<g transform="translate(76 62) scale(3.6)"><g fill="none" stroke="#ffffff" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round">'
        f'{BOOK}</g><circle cx="50" cy="80" r="6.6" fill="#E9A93B"/></g></svg>\n')
io.open(P('icons', 'icon.svg'), 'w', encoding='utf-8').write(icon)

# الصفحات
for f in ['index.html', '1as.html', 'bac.html', 'admin.html', '404.html']:
    s = io.open(P(f), encoding='utf-8').read()
    s2 = s.replace('<span class="logo">ب</span>', f'<span class="logo">{MARK}</span>')
    if s2 != s:
        io.open(P(f), 'w', encoding='utf-8', newline='\n').write(s2); print('logo ->', f)
# الختم
p = P('js', 'seal.js'); s = io.open(p, encoding='utf-8').read()
s = s.replace('<span class="seal-mark" aria-hidden="true">ب</span>', f'<span class="seal-mark" aria-hidden="true">{MARK}</span>'.replace("'", "\\'"))
io.open(p, 'w', encoding='utf-8', newline='\n').write(s); print('seal ok')
