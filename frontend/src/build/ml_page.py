"""Add the archive tab to the web build using its compiled header, font and theme."""
import base64
import re
from pathlib import Path

ASSETS = Path(__file__).resolve().parent / 'ml'
TRAIN = ASSETS.parents[3] / 'backend/ml/train.py'
TAB = ('<a class="tab" style="text-decoration:none" href="cancellations.html">'
       '<span class="tt"><b>Отмены</b><small>Прогноз причин</small></span></a>')


def build(dist):
    dist = Path(dist)
    index = dist / 'index.html'
    site = index.read_text()
    if TAB not in site:
        site = site.replace('</nav>', TAB + '\n</nav>', 1)
    head = site.split('</head>', 1)[0].replace('<title>Мониторинг пунктуальности', '<title>Причины отмен · Мониторинг пунктуальности')
    sheet = re.search(r'<link rel="stylesheet" href="([^"]+)">', head)
    styles = (dist / sheet[1]).read_text() + (ASSETS / 'style.css').read_text()
    head = head.replace(sheet[0], '<style>' + styles + '</style>')
    header = site.split('<template id="tpl-head">', 1)[1].split('</template>', 1)[0]
    for key in ['Main', 'Road', 'Analyst']:
        header = re.sub(r'<button [^>]*class="tab {{ tab' + key + r'\.cls }}"[^>]*>(.*?)</button>',
                        r'<a class="tab" href="index.html#' + key.lower() + r'">\1</a>', header, count=1, flags=re.S)
    header = header.replace(TAB, TAB.replace('class="tab"', 'class="tab on" aria-current="page"'))
    header = re.sub(r'<button type="button" class="hbtn".*?</button>', '', header, flags=re.S)
    header = header.replace('onClick="{{ toggleTheme }}"', '').replace('{{ themeChecked }}', 'true')
    assert '{{' not in header and 'index.html#analyst' in header
    data = (ASSETS / 'archive.json').read_text().replace('<', r'\u003c')
    training = base64.b64encode(TRAIN.read_bytes()).decode()
    body = (ASSETS / 'body.html').read_text().replace('id="source"', 'id="source" href="data:text/plain;base64,' + training + '"')
    page = (head + '</head><body>' + header + body + '<script type="application/json" id="ml-data">' +
            data + '</script><script>' + (ASSETS / 'page.js').read_text() + '</script></body></html>')
    (dist / 'cancellations.html').write_text(page)
    index.write_text(site)


if __name__ == '__main__':
    import sys
    build(sys.argv[1])
