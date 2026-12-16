"""Add the archive tab to the web build using its compiled header, font and theme."""
import base64
import re
from pathlib import Path

ASSETS = Path(__file__).resolve().parent / 'ml'
BACKEND = ASSETS.parents[3] / 'backend'
TAB = ('<a class="tab" style="text-decoration:none" href="cancellations.html">'
       '<span class="tt"><b>Отмены</b><small>Прогноз причин</small></span></a>')


def build(dist, icons):
    dist = Path(dist)
    index = dist / 'index.html'
    site = index.read_text()
    if TAB not in site:
        marker = '<button type="button" class="tab {{ tabSchedule.cls }}"'
        site = site.replace(marker, TAB + '\n' + marker, 1)
    head = site.split('</head>', 1)[0].replace('<title>Мониторинг пунктуальности', '<title>Причины отмен · Мониторинг пунктуальности')
    header = site.split('<template id="tpl-head">', 1)[1].split('</template>', 1)[0]
    for key in ['Main', 'Road', 'Analyst', 'Schedule']:
        header = re.sub(r'<button [^>]*class="tab {{ tab' + key + r'\.cls }}"[^>]*>(.*?)</button>',
                        r'<a class="tab" href="index.html#' + key.lower() + r'">\1</a>', header, count=1, flags=re.S)
    header = header.replace(TAB, TAB.replace('class="tab"', 'class="tab on" aria-current="page"'))
    header = header.replace('onClick="{{ openAsk }}"', 'id="archive-search" disabled').replace('Найти: запрос словами', 'Найти поезд в архиве').replace('Запрос словами', 'Поиск по номеру')
    header = header.replace('onClick="{{ openReport }}"', 'id="archive-report" disabled')
    header = header.replace('onClick="{{ toggleTheme }}"', '').replace('{{ themeChecked }}', 'true')
    assert '{{' not in header and 'index.html#analyst' in header
    features = (BACKEND / 'app/cancellation_model.py').read_text()
    script = (BACKEND / 'ml/train_portable.py').read_text()
    script = script.replace('from app.cancellation_model import calendar, cause_features', features)
    training = base64.b64encode(script.encode()).decode()
    body = (ASSETS / 'body.html').read_text().replace('id="source"', 'id="source" href="data:text/plain;base64,' + training + '"')
    scripts = [ASSETS.parent / 'js' / name for name in ('graph_tabs.js', 'assist.js', 'report_ui.js')]
    scripts.append(ASSETS / 'page.js')
    code = icons('\n'.join(path.read_text(encoding='utf-8') for path in scripts))
    assert '</script' not in code.lower()
    page = (head + '</head><body><div id="app">' + header + icons(body) +
            '</div><script src="/password.js"></script><script>' + code + '</script></body></html>')
    (dist / 'cancellations.html').write_text(page)
    index.write_text(site)


if __name__ == '__main__':
    import sys
    from gen4 import icons
    build(sys.argv[1], icons)
