"""Проверки статичного сайта: ссылки, якоря, id, селекторы из script.js, неиспользуемые классы CSS.

Только стандартная библиотека. Ошибки — код выхода 1. Неиспользуемые классы CSS — храповик:
число не должно расти относительно checks/baseline.json (уменьшилось — обнови файл).
Запуск: python3 checks/check_site.py  (из корня репозитория; обычно через make check)
"""
import json
import pathlib
import re
import sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASELINE = ROOT / 'checks' / 'baseline.json'


class Collector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.classes, self.refs, self.anchors = [], set(), [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id'):
            self.ids.append(a['id'])
        self.classes.update((a.get('class') or '').split())
        for attr in ('href', 'src'):
            v = a.get(attr)
            if not v:
                continue
            if v.startswith('#'):
                if len(v) > 1:
                    self.anchors.append(v[1:])
            elif not re.match(r'^[a-z][a-z0-9+.-]*:', v, re.I) and not v.startswith('//'):
                self.refs.append(v.split('#')[0].split('?')[0])


def main():
    errors = []
    page = Collector()
    page.feed((ROOT / 'index.html').read_text(encoding='utf-8'))
    ids = set(page.ids)

    for i in sorted({i for i in page.ids if page.ids.count(i) > 1}):
        errors.append(f'index.html: id "{i}" повторяется')
    for ref in page.refs:
        if ref and not (ROOT / ref).exists():
            errors.append(f'index.html: нет файла "{ref}"')
    for a in page.anchors:
        if a not in ids:
            errors.append(f'index.html: ссылка на #{a}, а такого id нет')

    # Адреса нашего сайта (превью, карта сайта) и пути от корня в 404.html ведут на реальные файлы
    for name in ('index.html', '404.html', 'robots.txt', 'sitemap.xml'):
        text = (ROOT / name).read_text(encoding='utf-8')
        own = re.findall(r'https://bemfin\.ru/([^"<\s]*)', text)
        own += re.findall(r'(?:href|src)="/([^"/][^"]*)"', text)
        for ref in own:
            ref = ref.split('?')[0].split('#')[0]
            if ref and not (ROOT / ref).exists():
                errors.append(f'{name}: нет файла "{ref}"')

    js = (ROOT / 'script.js').read_text(encoding='utf-8')
    for m in re.finditer(r'getElementById\(\s*[\'"]([^\'"]+)', js):
        if m.group(1) not in ids:
            errors.append(f'script.js: getElementById("{m.group(1)}") — такого id нет в index.html')
    for m in re.finditer(r'querySelector(?:All)?\(\s*[\'"]([^\'"]+)', js):
        for kind, name in re.findall(r'([.#])([A-Za-z][\w-]*)', m.group(1)):
            if (kind == '.' and name not in page.classes) or (kind == '#' and name not in ids):
                errors.append(f'script.js: селектор "{kind}{name}" не найден в index.html')

    css = (ROOT / 'styles.css').read_text(encoding='utf-8')
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    css_classes = set(re.findall(r'\.([A-Za-z][\w-]*)(?=[^{}]*\{)', css))
    unused = sorted(css_classes - page.classes - {'active', 'error'})
    base = json.loads(BASELINE.read_text(encoding='utf-8')) if BASELINE.exists() else {}
    limit = base.get('unused_css_classes')
    if limit is not None and len(unused) > limit:
        errors.append(f'styles.css: неиспользуемых классов {len(unused)}, было {limit} '
                      f'(храповик checks/baseline.json): {", ".join(unused)}')

    if errors:
        print(f'FAIL site: {len(errors)} ошибок')
        for e in errors[:10]:
            print('  ' + e)
        return 1
    note = f', неиспользуемых классов CSS {len(unused)}' if unused else ''
    if limit is not None and len(unused) < limit:
        note += f' (меньше храповика {limit} — обнови checks/baseline.json)'
    print(f'OK   site: ссылки, якоря, id, селекторы{note}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
