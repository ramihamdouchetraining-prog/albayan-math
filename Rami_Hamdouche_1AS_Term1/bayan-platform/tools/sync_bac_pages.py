"""مزامنة أرقام صفحات كتاب البكالوريا في المنصة مع فهرس الكتاب المترجم.

الاستعمال:
    python tools/sync_bac_pages.py <ملف .toc للكتاب> [--write]

يقرأ الفهرس ويحدّث js/bac/book.js: صفحات الوحدات (الدرس، اختبر فهمك، بنك الوحدة)،
صفحات المهارات (الدروس المرقّمة)، صفحات الاستراحة (مفتاح البيان)، والصفحات العامة.
بدون --write يعرض الفروق فقط.
"""
import io, re, sys, os

def parse_toc(path):
    rows = []
    for line in io.open(path, encoding='utf-8'):
        m = re.match(r'\\contentsline \{(\w+)\}\{(.*)\}\{(\d+)\}\{[^}]*\}%', line.strip())
        if m:
            rows.append((m.group(1), m.group(2), int(m.group(3))))
    return rows

def build_map(rows):
    out = {'units': {}, 'skills': {}, 'breaks': {}, 'global': {}}
    unit = None
    for lvl, title, page in rows:
        num = re.match(r'\\numberline \{(\d+)\}', title)
        if lvl == 'section' and num:
            unit = int(num.group(1)); out['units'].setdefault(unit, {})['lesson'] = page; continue
        b = re.search(r'استراحة (\d+)', title)
        if b:
            out['breaks'][int(b.group(1))] = page; continue
        bank = re.search(r'بنك الوحدة (\d+)', title)
        if bank:
            out['units'].setdefault(int(bank.group(1)), {})['bank'] = page; continue
        if lvl == 'subsection' and unit is not None and 'اختبر فهمك' in title:
            out['units'][unit]['qcm'] = page; continue
        if lvl == 'subsection' and unit is not None and num:
            out['skills'][f'b{unit}.{int(num.group(1))}'] = page; continue
        for key, pat in [('examsPage', 'مواضيع بكالوريا تجريبية'), ('keysPage', 'مفاتيح أجوبة'), ('checklistPage', 'قائمة التحقق'),
                         ('timePage', 'تنظيم الوقت'), ('glossaryPage', 'معجم المصطلحات'), ('bankPage', 'بنك التمارين:')]:
            if pat in title and key not in out['global']:
                out['global'][key] = page
        if lvl in ('section', 'part') and not num:
            unit = None if ('بنك' in title or 'مواضيع' in title) else unit
    return out

# صفحة كل سؤال مفتاح ← رقم الاستراحة (حسب الطبعة 12)
KEY_BREAK = {'البيروني': 1, 'غاوس': 4, 'شرف الدين الطوسي': 5, 'الخوارزمي': 8, 'ابن الهيثم': 9, 'رامانوجان': 10,
             'أبو الوفاء البوزجاني': 11, 'باسكال وفيرما': 12, 'أويلر': 13, 'ثابت بن قرة': 14}

def main():
    toc, write = sys.argv[1], '--write' in sys.argv
    here = os.path.dirname(os.path.abspath(__file__))
    book = os.path.join(here, '..', 'js', 'bac', 'book.js')
    s = io.open(book, encoding='utf-8').read(); orig = s
    mp = build_map(parse_toc(toc)); changes = []

    def sub(pattern, value, label):
        nonlocal s
        m = re.search(pattern, s)
        if not m:
            print('NOT FOUND:', label); return
        old = int(m.group(2))
        if old != value:
            changes.append(f'{label}: {old} -> {value}')
            s = s[:m.start(2)] + str(value) + s[m.end(2):]

    for key, page in mp['global'].items():
        sub(r'(%s: )(\d+)' % key, page, key)
    for u, d in sorted(mp['units'].items()):
        for k in ('lesson', 'bank', 'qcm'):
            if k in d:
                sub(r"(u%d: \{[^}]*?\b%s: )(\d+)" % (u, k), d[k], f'u{u}.{k}')
    for sk, page in mp['skills'].items():
        if f"'{sk}':" not in s:
            continue  # أقسام «تمارين محلولة» ليست مهارات
        sub(r"('%s': \{[^}]*?page: )(\d+)" % re.escape(sk), page, sk)
    for name, br in KEY_BREAK.items():
        if br in mp['breaks']:
            sub(r"(\{ page: )(\d+)(, a: '%s' \})" % re.escape(name), mp['breaks'][br], f'key {name}')
    print('\n'.join(changes) if changes else 'no page changes')
    if write and s != orig:
        io.open(book, 'w', encoding='utf-8', newline='\n').write(s); print('written', book)

if __name__ == '__main__':
    main()
