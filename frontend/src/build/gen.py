# Генератор артбордов макета: три экранные формы из data.json
import json, re, sys, os, datetime
from html.parser import HTMLParser

D = json.load(open(os.environ['DATA_JSON'])) if os.environ.get('DATA_JSON') else {}   # нужен только старым версиям макета
ICON_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'node_modules', 'lucide-static', 'icons')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
os.makedirs(OUT, exist_ok=True)

INK = '#1B2530'; INK2 = '#4A5560'; MUTED = '#5E6872'; LINE = '#D5DADF'; GRID = '#E6E9EC'
GROUND = '#EEF0F2'; ACCENT = '#1F5FA8'; ACCENT_TINT = '#E8F0FA'
YEL = '#F2B600'; YEL_INK = '#2B2100'; YEL_TINT = '#FFF4CC'; YEL_EDGE = '#A87E00'
RED = '#C9342C'; RED_TINT = '#FCE4E1'
CAN = '#6B7580'; CAN_BG = '#E3E7EA'; CAN_INK = '#3C4650'; OKC = '#D9DEE3'; NEUTRAL = '#8A949E'
NB = ' '; MINUS = '−'
TITLE = 'Пунктуальность движения поездов — макет дашборда'


def esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def num(v, d=1):
    s = ('%.' + str(d) + 'f') % abs(v)
    s = s.replace('.', ',')
    return (MINUS if v < 0 and float(s.replace(',', '.')) != 0 else '') + s


def sgn(v, d=1):
    s = ('%.' + str(d) + 'f') % abs(v)
    if float(s) == 0:
        return s.replace('.', ',')
    return ('+' if v > 0 else MINUS) + s.replace('.', ',')


def ints(n):
    return ('{:,}'.format(int(n))).replace(',', NB)


def sgni(n):
    if n == 0:
        return '0'
    return ('+' if n > 0 else MINUS) + ints(abs(n))


def dl(m):
    if m is None:
        return '—'
    if m == 0:
        return '0' + NB + 'мин'
    a = abs(m)
    s = (str(a // 60) + NB + 'ч' + NB + ('%02d' % (a % 60)) + NB + 'мин') if a >= 60 else (str(a) + NB + 'мин')
    return ('+' if m > 0 else MINUS) + s


_icon_cache = {}


def icon(name, size=16, color='currentColor', extra=''):
    if name not in _icon_cache:
        src = open(ICON_DIR + '/' + name + '.svg', encoding='utf-8').read()
        a = src.index('<svg'); a = src.index('>', a) + 1
        body = src[a:src.rindex('</svg>')]
        els = re.findall(r'<(path|circle|rect|line|polyline|polygon|ellipse)\s+([^>]*?)\s*/>', body, flags=re.S)
        assert els, name
        inner = ''
        for t, attrs in els:
            attrs = re.sub(r'\s+', ' ', attrs).strip()
            inner += '<' + t + ' ' + attrs + '></' + t + '>'
        _icon_cache[name] = inner
    return ('<svg viewBox="0 0 24 24" aria-hidden="true" style="width:%dpx; height:%dpx; flex:none; fill:none; stroke:%s; '
            'stroke-width:2; stroke-linecap:round; stroke-linejoin:round%s">%s</svg>') % (size, size, color, extra, _icon_cache[name])


ST = {
    'crit': dict(bg=RED, ink='#FFFFFF', ic='octagon-alert', label='Критично', tint=RED_TINT),
    'minor': dict(bg=YEL, ink=YEL_INK, ic='triangle-alert', label='Некритично', tint=YEL_TINT),
    'cancel': dict(bg=CAN_BG, ink=CAN_INK, ic='ban', label='Отменён', tint=None),
}


def badge(status, size=18):
    s = ST[status]
    return ('<span style="display:inline-flex; align-items:center; justify-content:center; flex:none; width:%dpx; height:%dpx; '
            'border-radius:3px; background:%s; color:%s">%s</span>') % (size, size, s['bg'], s['ink'], icon(s['ic'], size - 6))


def chip(status, label=None):
    if status == 'ok':
        return ('<span style="display:inline-flex; align-items:center; gap:5px; color:%s; font-size:12px">%s В графике</span>'
                % (MUTED, icon('check', 13)))
    s = ST[status]
    return ('<span style="display:inline-flex; align-items:center; gap:5px; height:20px; padding:0 7px 0 5px; border-radius:3px; '
            'background:%s; color:%s; font-size:11.5px; font-weight:600; white-space:nowrap">%s%s</span>'
            % (s['bg'], s['ink'], icon(s['ic'], 13), esc(label or s['label'])))


def status_label(t):
    if t['status'] == 'cancel':
        return 'Отменён' if t['fc'] == 'Y' else 'Отменён частично'
    return None


BTN = ('display:inline-flex; align-items:center; gap:7px; height:36px; padding:0 10px; background:#FFFFFF; border:1px solid #C5CCD3; '
       'border-radius:4px; font:inherit; color:%s; cursor:pointer; white-space:nowrap' % INK)


def fbtn(label, value, ic=None, chevron=True):
    return ('<button type="button" style="%s">%s<span style="color:%s">%s</span><span style="font-weight:500">%s</span>%s</button>'
            % (BTN, icon(ic, 15, MUTED) if ic else '', MUTED, esc(label), esc(value), icon('chevron-down', 14, MUTED) if chevron else ''))


def ibtn(ic, aria):
    return ('<button type="button" aria-label="%s" style="%s; width:36px; padding:0; justify-content:center">%s</button>'
            % (esc(aria), BTN, icon(ic, 16, INK2)))


def abtn(label, ic):
    return '<button type="button" style="%s">%s<span style="font-weight:500">%s</span></button>' % (BTN, icon(ic, 15, INK2), esc(label))


def seg(items, small=False):
    h = 26 if small else 36
    out = '<div role="group" style="display:inline-flex; height:%dpx; border:1px solid #C5CCD3; border-radius:4px; overflow:hidden; background:#FFFFFF">' % h
    for i, (label, on) in enumerate(items):
        out += ('<button type="button" aria-pressed="%s" style="display:inline-flex; align-items:center; height:100%%; padding:0 %dpx; border:0; %s'
                'background:%s; color:%s; font:inherit; font-size:%s; font-weight:%s; cursor:pointer; white-space:nowrap">%s</button>'
                % ('true' if on else 'false', 9 if small else 12, 'border-left:1px solid #C5CCD3; ' if i else '',
                   ACCENT if on else '#FFFFFF', '#FFFFFF' if on else INK, '12px' if small else '13px', '600' if on else '400', esc(label)))
    return out + '</div>'


TABS = [('Main.dc.html', 'clock-3', 'Смена', 'Дежурный руководитель'),
        ('Road.dc.html', 'route', 'Дорога', 'Руководитель по дороге'),
        ('Analyst.dc.html', 'chart-column', 'Анализ', 'Аналитик дирекции')]


def topbar(active):
    tabs = ''
    for href, ic, t, sub in TABS:
        on = href == active
        tabs += ('<a href="%s"%s style="display:flex; align-items:center; gap:10px; padding:6px 16px 4px; text-decoration:none; color:%s; '
                 'border-bottom:3px solid %s">%s<span style="display:flex; flex-direction:column; gap:1px">'
                 '<span style="font-size:14px; font-weight:600; line-height:18px">%s</span>'
                 '<span style="font-size:11.5px; line-height:14px; color:%s">%s</span></span></a>'
                 % (href, ' aria-current="page"' if on else '', INK if on else INK2, ACCENT if on else 'transparent',
                    icon(ic, 18, ACCENT if on else MUTED), t, MUTED, sub))
    leg = ''
    for st_, text in (('minor', 'Некритично: 4–14 мин'), ('crit', 'Критично: от 15 мин'), ('cancel', 'Отменён')):
        leg += '<span style="display:inline-flex; align-items:center; gap:6px; white-space:nowrap">%s%s</span>' % (badge(st_, 18), text)
    return ('<header style="display:flex; flex-wrap:wrap; align-items:stretch; gap:0 28px; background:#FFFFFF; border-bottom:1px solid %s; padding:0 16px; min-height:52px">'
            '<div style="display:flex; align-items:center; gap:9px; padding:8px 0">%s<span style="font-size:15px; font-weight:600; white-space:nowrap">Пунктуальность движения</span></div>'
            '<nav aria-label="Разделы" style="display:flex; flex-wrap:wrap; align-items:stretch; gap:2px">%s</nav>'
            '<div style="margin-left:auto; display:flex; flex-wrap:wrap; align-items:center; gap:6px 16px; padding:8px 0; font-size:12px; color:%s">%s</div>'
            '</header>\n') % (LINE, icon('train-front', 20, ACCENT), tabs, INK2, leg)


def filterbar(controls, right=''):
    return ('<div role="group" aria-label="Фильтры" style="display:flex; flex-wrap:wrap; align-items:center; gap:8px 10px; padding:8px 16px; '
            'background:#F7F8F9; border-bottom:1px solid %s">%s<div style="margin-left:auto; display:flex; flex-wrap:wrap; align-items:center; gap:8px 10px; '
            'font-size:12px; color:%s">%s</div></div>\n') % (LINE, ''.join(controls), MUTED, right)


DATASET_NOTE = '<span style="white-space:nowrap">Данные: 01.01.2013–31.12.2023</span>'


def panel(title, body, flex, minh, aside='', pad='0 12px 10px', extra=''):
    return ('<section style="flex:%s; min-width:0; min-height:%dpx; box-sizing:border-box; background:#FFFFFF; border:1px solid %s; border-radius:4px; '
            'display:flex; flex-direction:column%s">'
            '<div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:4px 12px; padding:7px 12px 5px; min-height:26px">'
            '<h2 style="margin:0; font-size:13.5px; line-height:18px; font-weight:600">%s</h2>%s</div>'
            '<div style="flex:1; min-height:0; padding:%s">%s</div></section>\n') % (flex, minh, LINE, extra, title, aside, pad, body)


def kpi(label, value_html, lines, lead=''):
    ln = ''
    for cap, val in lines:
        ln += '<div><span style="color:%s">%s</span>%s</div>' % (MUTED, esc(cap), (' <span style="font-weight:500">%s</span>' % esc(val)) if val else '')
    return ('<div style="flex:1 1 200px; min-width:0; min-height:84px; box-sizing:border-box; background:#FFFFFF; border:1px solid %s; border-radius:4px; '
            'padding:9px 12px 8px; display:flex; flex-direction:column; justify-content:space-between; gap:4px">'
            '<div style="display:flex; align-items:center; gap:7px; font-size:12.5px; line-height:18px; color:%s">%s<span>%s</span></div>'
            '<div style="display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:space-between; gap:2px 10px">'
            '<div style="display:flex; align-items:baseline; gap:3px; font-size:28px; line-height:32px; font-weight:600; white-space:nowrap">%s</div>'
            '<div style="display:flex; flex-direction:column; gap:1px; font-size:12px; line-height:15px; text-align:right; white-space:nowrap">%s</div>'
            '</div></div>') % (LINE, INK2, lead, label, value_html, ln)


def unit(u):
    return '<span style="font-size:15px; font-weight:500; color:%s">%s</span>' % (INK2, u)


def row(children, minh=None):
    return '<div style="display:flex; flex-wrap:wrap; gap:12px">%s</div>\n' % ''.join(children)


TH = 'text-align:%s; font-size:11.5px; font-weight:500; color:' + MUTED + '; height:27px; padding:0 8px; border-top:1px solid ' + LINE + '; border-bottom:1px solid ' + LINE + '; background:#F7F8F9; white-space:nowrap; overflow:hidden; text-overflow:ellipsis'
TD = 'text-align:%s; height:%dpx; padding:0 8px; border-bottom:1px solid ' + GRID + '; white-space:nowrap; overflow:hidden; text-overflow:ellipsis%s'


def table(cols, rows, minw, rowh=28):
    # cols: (title, width|None, align); rows: (bg|None, [cell_html...], [cell_title...]|None)
    out = '<div style="overflow-x:auto"><table style="width:100%%; min-width:%dpx; table-layout:fixed; border-collapse:collapse; font-size:12.5px"><colgroup>' % minw
    for _, w, _a in cols:
        out += '<col style="width:%s">' % (('%dpx' % w) if w else 'auto')
    out += '</colgroup><thead><tr>'
    for t, _w, a in cols:
        out += '<th scope="col" style="%s">%s</th>' % (TH % a, t)
    out += '</tr></thead><tbody>'
    for bg, cells, extra in rows:
        out += '<tr%s>' % ((' style="background:%s"' % bg) if bg else '')
        for i, c in enumerate(cells):
            ex = extra[i] if extra else ''
            out += '<td style="%s">%s</td>' % (TD % (cols[i][2], rowh, ex), c)
        out += '</tr>'
    return out + '</tbody></table></div>'


def stext(x, y, s, size=11, fill=MUTED, anchor='start', weight=400, halo=False):
    st = 'font-size:%spx; fill:%s; text-anchor:%s; font-weight:%d' % (size, fill, anchor, weight)
    if halo:
        st += '; paint-order:stroke; stroke:#FFFFFF; stroke-width:3px; stroke-linejoin:round'
    return '<text x="%.1f" y="%.1f" style="%s">%s</text>' % (x, y, st, esc(s))


def short_type(t):
    import re
    t = re.sub(r' поезд(?=$|[\s,)])', '', t.replace('Дополнительный', 'Доп.'))
    return t[0].upper() + t[1:]


CAUSE_SHORT = {
    'Плановые работы по обслуживанию инфраструктуры': 'Плановые работы',
    'Отказ устройств СЦБ, сигнализации и телеуправления': 'Отказ устройств СЦБ',
    'Несоответствие плановым условиям движения': 'Несоответствие плану',
    'Неисправность пути / инфраструктуры': 'Неисправность пути',
    'Внешние факторы (экстремальные погодные условия и т.п.)': 'Внешние факторы',
    'Задержка при передаче поезда из-за рубежа': 'Передача из-за рубежа',
    'Происшествие, наезд на препятствие': 'Происшествие, наезд',
    'Задержка подачи состава со станции отстоя': 'Подача состава',
    'Неисправный подвижной состав перекрыл путь/блок-участок': 'Состав перекрыл путь',
}


def cshort(name):
    return '<span title="%s">%s</span>' % (esc(name), esc(CAUSE_SHORT.get(name, name)))


def muted(s):
    return '<span style="color:%s">%s</span>' % (MUTED, s)


def shell(active, title, inner):
    return ('<!doctype html>\n<html lang="ru">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n<helmet>\n'
            '<link href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600&amp;display=swap" rel="stylesheet">\n'
            '<style>\nbody{margin:0}\na{color:#1F5FA8}a:hover{color:#174A84}\n</style>\n</helmet>\n'
            '<div style="min-height:100vh; box-sizing:border-box; display:flex; flex-direction:column; background:%s; color:%s; '
            "font-family:'Golos Text', 'Segoe UI', Roboto, Arial, sans-serif; font-size:13px; line-height:1.35; font-variant-numeric:tabular-nums\">\n"
            '%s'
            '</div>\n</x-dc>\n'
            '<script type="text/x-dc" data-dc-script data-props=\'{"$preview":{"width":1440,"height":900}}\'>\n'
            'class Component extends DCLogic {\nrenderVals() {\nreturn { };\n}\n}\n</script>\n</body>\n</html>\n') % (esc(title), GROUND, INK, inner)


def main_wrap(parts):
    return '<main style="flex:1; display:flex; flex-direction:column; gap:12px; padding:12px 16px">\n%s</main>\n' % ''.join(parts)


# ============================================================ ЭКРАН 1: СМЕНА
def board_main():
    t = D['t1']; k = t['kpi']; d0, d1, d7 = k['d'], k['d1'], k['d7']
    controls = [
        ibtn('chevron-left', 'Предыдущий день'),
        fbtn('Отчётная дата', '12.10.2023, чт', 'calendar'),
        ibtn('chevron-right', 'Следующий день'),
        '<span style="color:%s; font-size:12.5px; white-space:nowrap; padding:0 6px">Сравнение: 11.10 (день назад) и 05.10 (неделя назад)</span>' % INK2,
        fbtn('Дорога', 'Все'), fbtn('Станция', 'Все', 'map-pin'), fbtn('Причина', 'Все'),
    ]
    kpis = [
        kpi('Вовремя (%d из %d рейсов)' % (t['ontime_cnt'], d0['n']), num(d0['ot']) + unit('%'),
            [('к 11.10', sgn(d0['ot'] - d1['ot']) + NB + 'п.п.'), ('к 05.10', sgn(d0['ot'] - d7['ot']) + NB + 'п.п.')]),
        kpi('Отклонений зарегистрировано', ints(d0['dev']),
            [('к 11.10', sgni(d0['dev'] - d1['dev'])), ('к 05.10', sgni(d0['dev'] - d7['dev']))]),
        kpi('Отменено рейсов (%d из %d)' % (d0['canc'], d0['n']), num(d0['canc_p']) + unit('%'),
            [('к 11.10', sgn(d0['canc_p'] - d1['canc_p']) + NB + 'п.п.'), ('к 05.10', sgn(d0['canc_p'] - d7['canc_p']) + NB + 'п.п.')]),
        kpi('Критичные задержки, от 15 мин', ints(d0['crit']),
            [('к 11.10', sgni(d0['crit'] - d1['crit'])), ('к 05.10', sgni(d0['crit'] - d7['crit']))], lead=badge('crit', 18)),
        kpi('Некритичные задержки, 4–14 мин', ints(d0['minor']),
            [('к 11.10', sgni(d0['minor'] - d1['minor'])), ('к 05.10', sgni(d0['minor'] - d7['minor']))], lead=badge('minor', 18)),
    ]

    # ---- схема сети
    W = 600; PAD = 14; LON0 = 19.5; LAT1 = 70.0; K = 0.5
    S = (W - 2 * PAD) / ((166.6 - LON0) * K)
    H = int(round(2 * PAD + (LAT1 - 41.8) * S))

    def proj(m):
        return PAD + (m['lon'] - LON0) * K * S, PAD + (LAT1 - m['lat']) * S

    pts = []
    for m in t['map']:
        x, y = proj(m)
        kind = 'crit' if m['crit'] else 'minor' if m['minor'] else 'cancel' if m['canc'] else 'ok' if m['n'] else 'none'
        pts.append(dict(x=x, y=y, kind=kind, name=m['name']))
    cnt = {kk: sum(1 for p in pts if p['kind'] == kk) for kk in ('crit', 'minor', 'cancel', 'ok', 'none')}
    g = ''
    for p in pts:
        if p['kind'] == 'none':
            g += '<circle cx="%.1f" cy="%.1f" r="1.3" style="fill:#C9CFD5"></circle>' % (p['x'], p['y'])
    for p in pts:
        if p['kind'] == 'ok':
            g += '<circle cx="%.1f" cy="%.1f" r="2" style="fill:%s"></circle>' % (p['x'], p['y'], NEUTRAL)
    for p in pts:
        if p['kind'] == 'cancel':
            g += '<circle cx="%.1f" cy="%.1f" r="3" style="fill:#FFFFFF; stroke:%s; stroke-width:1.5"></circle>' % (p['x'], p['y'], CAN)
    for p in pts:
        if p['kind'] == 'minor':
            g += '<circle cx="%.1f" cy="%.1f" r="4.5" style="fill:%s; stroke:%s; stroke-width:1.25"></circle>' % (p['x'], p['y'], YEL, YEL_INK)
    for p in pts:
        if p['kind'] == 'crit':
            g += '<circle cx="%.1f" cy="%.1f" r="5.5" style="fill:%s; stroke:#FFFFFF; stroke-width:1.5"></circle>' % (p['x'], p['y'], RED)
    # подписи критичных станций: выбираем позицию с наименьшим числом наложений, при удалении рисуем выноску
    import math
    marks = [p for p in pts if p['kind'] in ('crit', 'minor')]
    small = [p for p in pts if p['kind'] in ('cancel', 'ok')]
    placed = []

    def hit(a, b):
        return not (a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1])

    labels = ''
    for p in sorted([p for p in pts if p['kind'] == 'crit'], key=lambda q: q['x']):
        w = len(p['name']) * 6.5 + 4
        best = None
        for rad in (11, 19, 28, 38, 50):
            for k in range(16):
                ang = k * math.pi / 8
                cx, sy = math.cos(ang), math.sin(ang)
                an = 'start' if cx > 0.3 else 'end' if cx < -0.3 else 'middle'
                tx = p['x'] + rad * cx
                ty = p['y'] + rad * sy + (4 if an != 'middle' else (-2 if sy < 0 else 10))
                x0 = tx if an == 'start' else tx - w if an == 'end' else tx - w / 2
                box = (x0 - 1, ty - 10, x0 + w + 1, ty + 3)
                if box[0] < 2 or box[2] > W - 2 or box[1] < 2 or box[3] > H - 2:
                    continue
                cost = rad
                cost += 1000 * sum(1 for bx in placed if hit(box, bx))
                cost += 1000 * sum(1 for q in marks if q is not p and hit(box, (q['x'] - 6, q['y'] - 6, q['x'] + 6, q['y'] + 6)))
                cost += 4 * sum(1 for q in small if hit(box, (q['x'] - 3, q['y'] - 3, q['x'] + 3, q['y'] + 3)))
                if best is None or cost < best[0]:
                    best = (cost, an, tx, ty, rad, cx, sy, box)
        cost, an, tx, ty, rad, cx, sy, box = best
        placed.append(box)
        if rad > 14:
            ex = tx - 2 if an == 'start' else tx + 2 if an == 'end' else tx
            ey = ty - 4 if an != 'middle' else (ty + 3 if sy < 0 else ty - 11)
            labels += '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" style="stroke:%s; stroke-width:1"></line>' % (p['x'] + 6 * cx, p['y'] + 6 * sy, ex, ey, INK2)
        labels += stext(tx, ty, p['name'], 11, INK, an, 500, halo=True)
        print('label', p['name'], an, round(tx), round(ty), 'rad', rad, 'cost', round(cost))
    g += labels
    map_svg = ('<svg viewBox="0 0 %d %d" role="img" aria-label="Схема сети: станции с критичными и некритичными задержками и отменами за 12.10.2023" '
               'style="display:block; width:100%%; height:250px">%s</svg>') % (W, H, g)

    def dot(kind):
        if kind == 'crit':
            return '<svg viewBox="0 0 12 12" aria-hidden="true" style="width:12px; height:12px; flex:none"><circle cx="6" cy="6" r="5" style="fill:%s"></circle></svg>' % RED
        if kind == 'minor':
            return '<svg viewBox="0 0 12 12" aria-hidden="true" style="width:12px; height:12px; flex:none"><circle cx="6" cy="6" r="4.5" style="fill:%s; stroke:%s; stroke-width:1.25"></circle></svg>' % (YEL, YEL_INK)
        if kind == 'cancel':
            return '<svg viewBox="0 0 12 12" aria-hidden="true" style="width:12px; height:12px; flex:none"><circle cx="6" cy="6" r="3.5" style="fill:#FFFFFF; stroke:%s; stroke-width:1.5"></circle></svg>' % CAN
        return '<svg viewBox="0 0 12 12" aria-hidden="true" style="width:12px; height:12px; flex:none"><circle cx="6" cy="6" r="2.5" style="fill:%s"></circle></svg>' % NEUTRAL

    def li(kind, text):
        return '<span style="display:inline-flex; align-items:center; gap:5px; white-space:nowrap">%s%s</span>' % (dot(kind), text)

    map_leg = ('<div style="display:flex; flex-wrap:wrap; gap:2px 14px; font-size:12px; color:%s; padding-top:4px">%s%s%s%s</div>'
               % (INK2, li('crit', 'критичная задержка: %d' % cnt['crit']), li('minor', 'некритичная: %d' % cnt['minor']),
                  li('cancel', 'только отмены: %d' % cnt['cancel']), li('ok', 'в графике: %d' % cnt['ok'])))
    p_map = panel('Схема сети за 12.10.2023', map_svg + map_leg, '6.6 1 480px', 336,
                  aside='<span style="font-size:12px; color:%s">станций с рейсами: %d из %d</span>' % (MUTED, len(pts) - cnt['none'], len(pts)))

    # ---- дороги за день
    roads = sorted(t['roads'], key=lambda r: (r['ot'], -r['n']))
    GR = 'display:grid; grid-template-columns:124px minmax(0,1fr) 34px 46px 50px; column-gap:8px; align-items:center'
    rb = ('<div style="%s; height:16px; font-size:11px; line-height:14px; color:%s"><span>Дорога</span><span>состав рейсов</span>'
          '<span style="text-align:right">всего</span><span style="text-align:right">вовремя</span><span style="text-align:right">к 11.10</span></div>') % (GR, MUTED)
    for r in roads:
        segs = ''
        for key, col in (('crit', RED), ('minor', YEL), ('canc', CAN), ('ok', OKC)):
            if r[key]:
                segs += '<span style="flex:%d 1 0; min-width:3px; background:%s; border-radius:1px"></span>' % (r[key], col)
        tip = '%s: критичных %d, некритичных %d, отменено %d, в графике %d' % (r['road'], r['crit'], r['minor'], r['canc'], r['ok'])
        dlt = sgn(r['ot'] - r['ot1']) if r['ot1'] is not None else '—'
        rb += ('<div style="%s; height:16.5px; font-size:12px; line-height:16px"><span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis">%s</span>'
               '<span title="%s" style="display:flex; gap:2px; height:8px">%s</span><span style="text-align:right; color:%s">%d</span>'
               '<span style="text-align:right; font-weight:600">%s</span><span style="text-align:right; color:%s">%s</span></div>'
               ) % (GR, esc(r['road']), esc(tip), segs, MUTED, r['n'], num(r['ot']), INK2, dlt)
    sw = lambda c, tx: '<span style="display:inline-flex; align-items:center; gap:4px; white-space:nowrap"><span style="width:9px; height:9px; border-radius:1px; background:%s"></span>%s</span>' % (c, tx)
    p_roads = panel('Дороги за день, % вовремя', rb, '4 1 320px', 336,
                    aside='<span style="display:flex; flex-wrap:wrap; gap:2px 9px; font-size:11.5px; color:%s">%s%s%s%s</span>' % (
                        INK2, sw(RED, 'крит.'), sw(YEL, 'некрит.'), sw(CAN, 'отмена'), sw(OKC, 'в графике')))

    # ---- причины
    mx = max(c['n'] for c in t['causes'])
    cb = ''
    for c in t['causes'][:5]:
        cb += ('<div title="%s" style="display:grid; grid-template-columns:minmax(0,1fr) 70px 18px; column-gap:8px; align-items:center; height:22px; font-size:12.5px">'
               '<span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis">%s</span>'
               '<span style="height:8px; background:%s; border-radius:1px"><span style="display:block; height:8px; width:%d%%; background:%s; border-radius:1px"></span></span>'
               '<span style="text-align:right; font-weight:600">%d</span></div>') % (esc(c['name']), esc(CAUSE_SHORT.get(c['name'], c['name'])), '#EEF0F2', round(c['n'] / mx * 100), INK2, c['n'])
    cb += ('<div style="margin-top:6px; padding-top:6px; border-top:1px solid %s; font-size:12px; line-height:16px; color:%s">Причина указана у %d из %d отклонений. '
           'Отмен без причины: %d из %d.</div>') % (GRID, INK2, d0['cause'], d0['dev'], d0['canc_nocause'], d0['canc'])
    p_causes = panel('Причины отклонений за день', cb, '1.15 1 0', 150, extra='; flex-basis:auto')

    # ---- проблемные станции
    sb = ''
    for s in t['stations'][:5]:
        cs = ''
        for key, st_ in (('crit', 'crit'), ('minor', 'minor'), ('canc', 'cancel')):
            if s[key]:
                cs += '<span style="display:inline-flex; align-items:center; gap:4px">%s<span style="font-weight:600">%d</span></span>' % (badge(st_, 15), s[key])
        sb += ('<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; height:20px; font-size:12.5px">'
               '<span style="min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">%s <span style="color:%s; font-size:12px">%s</span></span>'
               '<span style="display:inline-flex; align-items:center; gap:8px; white-space:nowrap">%s<span style="color:%s; font-size:12px">из %d</span></span></div>'
               ) % (esc(s['station_name']), MUTED, esc(s['road']), cs, MUTED, s['n'])
    p_st = panel('Проблемные станции', sb, '1 1 0', 130, extra='; flex-basis:auto',
                 aside='<span style="font-size:12px; color:%s">по числу отклонений</span>' % MUTED)
    side = '<div style="flex:3.2 1 280px; min-width:0; display:flex; flex-direction:column; gap:12px">%s%s</div>\n' % (p_causes, p_st)

    # ---- рейсы
    trips = [x for x in t['trips'] if x['status'] in ('crit', 'minor')]
    ncan = sum(1 for x in t['trips'] if x['status'] == 'cancel')
    cols = [('Статус', 150, 'left'), ('Поезд', 70, 'left'), ('Тип', 150, 'left'), ('Станция', 150, 'left'), ('Дорога', 150, 'left'),
            ('Перевозчик', 200, 'left'), ('Событие', 96, 'left'), ('План', 56, 'right'), ('Факт', 56, 'right'), ('Отклонение', 112, 'right'), ('Причина', None, 'left')]
    rows = []
    for x in trips[:8]:
        rows.append((ST[x['status']]['tint'], [
            chip(x['status'], status_label(x)), '<span style="font-weight:600">%s</span>' % esc(x['train']), esc(short_type(x['type'])), esc(x['station']),
            esc(x['road']), esc(x['company']), 'Отправление' if x['kind'] == 'отпр.' else 'Прибытие', x['plan'] or '—', x['fact'] or '—',
            '<span style="font-weight:600">%s</span>' % dl(x['delay']), cshort(x['cause']) if x['cause'] else muted('не указана')], None))
    aside = ('<div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px 12px">%s<span style="font-size:12px; color:%s; white-space:nowrap">1–8 из %d, по убыванию отклонения</span>'
             '<span style="display:inline-flex; gap:4px">%s%s</span></div>') % (
        seg([('Задержки %d' % len(trips), True), ('Отмены %d' % ncan, False), ('Все %d' % len(t['trips']), False)], small=True), MUTED, len(trips),
        '<button type="button" aria-label="Предыдущая страница" style="%s; height:26px; width:28px; padding:0; justify-content:center">%s</button>' % (BTN, icon('chevron-left', 14, INK2)),
        '<button type="button" aria-label="Следующая страница" style="%s; height:26px; width:28px; padding:0; justify-content:center">%s</button>' % (BTN, icon('chevron-right', 14, INK2)))
    p_trips = panel('Рейсы с отклонениями', table(cols, rows, 1340), '1 1 100%', 296, aside=aside, pad='0 0 6px')

    inner = topbar('Main.dc.html') + filterbar(controls, DATASET_NOTE) + main_wrap([
        row(kpis), row([p_map, p_roads, side]), row([p_trips])])
    return shell('Main.dc.html', 'Смена: сводка дежурного руководителя', inner)


# ============================================================ ЭКРАН 2: ДОРОГА
def board_road():
    t = D['t2']; rc, rp, net = t['road_cur'], t['road_prev'], t['net']
    controls = [fbtn('Дорога', 'Московская', 'route'),
                seg([('4 недели', False), ('8 недель', True)]),
                '<span style="color:%s; font-size:12.5px; white-space:nowrap; padding:0 6px">14.08–08.10.2023, сравнение с 19.06–13.08</span>' % INK2,
                fbtn('Перевозчик', 'Все'), fbtn('Причина', 'Все')]
    two = ('<span style="display:inline-flex; align-items:center; gap:6px">%s%s</span><span style="display:inline-flex; align-items:center; gap:6px; margin-left:12px">%s%s</span>'
           % (badge('crit', 18), ints(rc['crit']), badge('minor', 18), ints(rc['minor'])))
    kpis = [
        kpi('Вовремя за 8 недель', num(rc['ot']) + unit('%'),
            [('к сети', sgn(rc['ot'] - net['ot']) + NB + 'п.п.'), ('к пред. периоду', sgn(rc['ot'] - rp['ot']) + NB + 'п.п.')]),
        kpi('Место среди 16 дорог', str(t['rank_cur']), [('по % вовремя', ''), ('пред. период', '%d-е' % t['rank_prev'])]),
        kpi('Отменено рейсов (%s из %s)' % (ints(rc['canc']), ints(rc['n'])), num(rc['canc_p']) + unit('%'),
            [('к сети', sgn(rc['canc_p'] - net['canc_p']) + NB + 'п.п.'), ('к пред. периоду', sgn(rc['canc_p'] - rp['canc_p']) + NB + 'п.п.')]),
        kpi('Средняя задержка, %d случаев' % rc['cause'], num(t['avg_delay_road']) + unit('мин'),
            [('сеть', num(t['avg_delay_net']) + NB + 'мин'), ('к сети', sgn(t['avg_delay_road'] - t['avg_delay_net']) + NB + 'мин')]),
        kpi('Задержки: критичные и некритичные', two, [('пред. период', '%d и %d' % (rp['crit'], rp['minor']))]),
    ]

    # ---- линии по неделям + столбцы задержек
    W, H = 560, 264
    L, R = 34, 104
    y0, y1 = 20, 150          # область линий
    b0, b1 = 184, 236         # область столбцов
    wk = t['weekly']; n = len(wk)
    xs = [L + 22 + i * ((W - R - L - 44) / (n - 1)) for i in range(n)]
    lo, hi = 50, 80
    fy = lambda v: y1 - (v - lo) / (hi - lo) * (y1 - y0)
    g = stext(L - 30, 12, 'Вовремя, %', 11, INK2)
    for v in (50, 60, 70, 80):
        g += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" style="stroke:%s; stroke-width:1"></line>' % (L, fy(v), W - R + 8, fy(v), GRID if v != 50 else '#C3CAD1')
        g += stext(L - 6, fy(v) + 4, str(v), 11, MUTED, 'end')
    netp = ' '.join('%.1f,%.1f' % (xs[i], fy(wk[i]['net']['ot'])) for i in range(n))
    roadp = ' '.join('%.1f,%.1f' % (xs[i], fy(wk[i]['road']['ot'])) for i in range(n))
    g += '<polyline points="%s" style="fill:none; stroke:%s; stroke-width:2; stroke-dasharray:5 4; stroke-linejoin:round"></polyline>' % (netp, NEUTRAL)
    g += '<polyline points="%s" style="fill:none; stroke:%s; stroke-width:2.5; stroke-linejoin:round; stroke-linecap:round"></polyline>' % (roadp, ACCENT)
    for i in range(n):
        g += '<circle cx="%.1f" cy="%.1f" r="4" style="fill:%s; stroke:#FFFFFF; stroke-width:2"></circle>' % (xs[i], fy(wk[i]['road']['ot']), ACCENT)
    ry, ny = fy(wk[-1]['road']['ot']), fy(wk[-1]['net']['ot'])
    if abs(ry - ny) < 14:
        mid = (ry + ny) / 2
        if ry > ny:
            ry, ny = mid + 7, mid - 7
        else:
            ry, ny = mid - 7, mid + 7
    g += stext(xs[-1] + 10, ry + 4, 'Московская ' + num(wk[-1]['road']['ot']), 11.5, INK, 'start', 600)
    g += stext(xs[-1] + 10, ny + 4, 'Сеть ' + num(wk[-1]['net']['ot']), 11.5, INK2, 'start')
    # минимум дороги подпишем
    imin = min(range(n), key=lambda i: wk[i]['road']['ot'])
    g += stext(xs[imin], fy(wk[imin]['road']['ot']) + 17, num(wk[imin]['road']['ot']), 11, INK, 'middle', 500, halo=True)
    # столбцы задержек
    g += stext(L - 30, b0 - 12, 'Задержки на дороге, рейсов', 11, INK2)
    bmax = max(w_['road']['crit'] + w_['road']['minor'] for w_ in wk)
    fb = lambda v: v / bmax * (b1 - b0 - 12)
    g += '<line x1="%d" y1="%d" x2="%d" y2="%d" style="stroke:#C3CAD1; stroke-width:1"></line>' % (L, b1, W - R + 8, b1)
    bw = 26
    for i in range(n):
        c, m = wk[i]['road']['crit'], wk[i]['road']['minor']
        hc, hm = fb(c), fb(m)
        g += '<rect x="%.1f" y="%.1f" width="%d" height="%.1f" rx="1.5" style="fill:%s"></rect>' % (xs[i] - bw / 2, b1 - hc, bw, hc, RED)
        g += '<rect x="%.1f" y="%.1f" width="%d" height="%.1f" rx="1.5" style="fill:%s; stroke:%s; stroke-width:0.75"></rect>' % (xs[i] - bw / 2, b1 - hc - 2 - hm, bw, hm, YEL, YEL_EDGE)
        g += stext(xs[i], b1 - hc - 2 - hm - 4, str(c + m), 11, INK, 'middle', 500)
        g += stext(xs[i], H - 10, wk[i]['start'], 11, MUTED, 'middle')
    g += stext(xs[-1] + 24, H - 10, 'начало недели', 11, MUTED, 'start')
    chart = ('<svg viewBox="0 0 %d %d" role="img" aria-label="Доля рейсов вовремя по неделям: Московская дорога и сеть; число задержек на дороге по неделям" '
             'style="display:block; width:100%%; height:266px">%s</svg>') % (W, H, g)
    lg = ('<span style="display:flex; flex-wrap:wrap; align-items:center; gap:2px 12px; font-size:12px; color:%s">'
          '<span style="display:inline-flex; align-items:center; gap:5px"><span style="width:16px; height:3px; background:%s; border-radius:1px"></span>Московская</span>'
          '<span style="display:inline-flex; align-items:center; gap:5px"><span style="width:16px; height:0; border-top:2px dashed %s"></span>сеть</span>'
          '<span style="display:inline-flex; align-items:center; gap:5px"><span style="width:9px; height:9px; background:%s; border-radius:1px"></span>критичные</span>'
          '<span style="display:inline-flex; align-items:center; gap:5px"><span style="width:9px; height:9px; background:%s; border:1px solid %s; box-sizing:border-box; border-radius:1px"></span>некритичные</span></span>'
          ) % (INK2, ACCENT, NEUTRAL, RED, YEL, YEL_EDGE)
    p_line = panel('Вовремя по неделям', chart, '6 1 440px', 322, aside=lg, pad='0 12px 6px')

    # ---- рейтинг дорог (точечный)
    DLO, DHI = 55.0, 90.0
    pos = lambda v: (v - DLO) / (DHI - DLO) * 100
    GR = 'display:grid; grid-template-columns:142px minmax(0,1fr) 34px; column-gap:10px; align-items:center'
    rb = ''
    for i, r in enumerate(t['ranking']):
        me = r['road'] == t['road']
        rb += ('<div style="%s; height:16px; font-size:12px; line-height:16px">'
               '<span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-weight:%d; color:%s">%d. %s</span>'
               '<span style="position:relative; height:16px">'
               '<span style="position:absolute; left:0; right:0; top:7.5px; height:1px; background:%s"></span>'
               '<span style="position:absolute; left:%.1f%%; top:1px; width:1px; height:14px; background:%s"></span>'
               '<span title="%s: %s%%" style="position:absolute; left:%.1f%%; top:3px; width:10px; height:10px; margin-left:-5px; border-radius:50%%; background:%s; box-sizing:border-box; border:2px solid #FFFFFF"></span>'
               '</span><span style="text-align:right; font-weight:%d">%s</span></div>'
               ) % (GR, 600 if me else 400, ACCENT if me else INK, i + 1, esc(r['road']), GRID, pos(net['ot']), INK2,
                    esc(r['road']), num(r['ot']), pos(r['ot']), ACCENT if me else NEUTRAL, 600 if me else 400, num(r['ot']))
    ax = ''
    for v in (60, 70, 80, 90):
        ax += '<span style="position:absolute; left:%.1f%%; transform:translateX(-50%%)">%d</span>' % (pos(v), v)
    rb += ('<div style="%s; height:14px; font-size:11px; line-height:14px; color:%s"><span></span><span style="position:relative; height:14px">%s</span><span></span></div>' % (GR, MUTED, ax))
    p_rank = panel('Рейтинг дорог, % вовремя', rb, '4 1 320px', 322,
                   aside='<span style="display:inline-flex; align-items:center; gap:6px; font-size:12px; color:%s"><span style="width:1px; height:12px; background:%s"></span>сеть %s</span>' % (INK2, INK2, num(net['ot'])))

    # ---- станции с задержками
    stn = sorted(t['map'], key=lambda m: -(m['crit'] + m['minor']))[:8]
    smax = max(m['crit'] + m['minor'] for m in stn)
    GS = 'display:grid; grid-template-columns:minmax(0,1fr) 110px 58px 44px; column-gap:10px; align-items:center'
    sb = ('<div style="%s; height:18px; font-size:11px; color:%s"><span>Станция</span><span>задержки</span><span style="text-align:right">крит. / некр.</span><span style="text-align:right">рейсов</span></div>' % (GS, MUTED))
    for m in stn:
        sb += ('<div style="%s; height:29px; font-size:12.5px; border-top:1px solid %s"><span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis">%s</span>'
               '<span title="критичных %d, некритичных %d" style="display:flex; gap:2px; height:10px">'
               '<span style="width:%.1f%%; min-width:3px; background:%s; border-radius:1px"></span>'
               '<span style="width:%.1f%%; background:%s; border:1px solid %s; box-sizing:border-box; border-radius:1px"></span></span>'
               '<span style="text-align:right"><span style="font-weight:600">%d</span> / %d</span><span style="text-align:right; color:%s">%d</span></div>'
               ) % (GS, GRID, esc(m['name']), m['crit'], m['minor'], m['crit'] / smax * 100, RED, m['minor'] / smax * 100, YEL, YEL_EDGE, m['crit'], m['minor'], MUTED, m['n'])
    p_stn = panel('Станции с задержками', sb, '4 1 320px', 322, aside='<span style="font-size:12px; color:%s">8 из %d станций дороги</span>' % (MUTED, len(t['map'])))

    # ---- отмены по месяцам
    W2, H2 = 396, 250
    L2, R2, T2, B2 = 28, 8, 16, 38
    mo = t['monthly']; nm = len(mo)
    names = {'01': 'янв', '02': 'фев', '03': 'мар', '04': 'апр', '05': 'май', '06': 'июн', '07': 'июл', '08': 'авг', '09': 'сен', '10': 'окт', '11': 'ноя', '12': 'дек'}
    step = (W2 - L2 - R2) / nm
    fy2 = lambda v: H2 - B2 - v / 60.0 * (H2 - B2 - T2)
    g = ''
    for v in (0, 20, 40, 60):
        g += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" style="stroke:%s; stroke-width:1"></line>' % (L2, fy2(v), W2 - R2, fy2(v), GRID if v else '#C3CAD1')
        g += stext(L2 - 6, fy2(v) + 4, str(v), 11, MUTED, 'end')
    for i, m in enumerate(mo):
        cx = L2 + step * (i + 0.5)
        g += '<rect x="%.1f" y="%.1f" width="16" height="%.1f" rx="1.5" style="fill:%s"></rect>' % (cx - 8, fy2(m['road']), fy2(0) - fy2(m['road']), ACCENT)
        g += '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" style="stroke:%s; stroke-width:2.5"></line>' % (cx - 12, fy2(m['net']), cx + 12, fy2(m['net']), INK)
        yy, mm = m['ym'].split('-')
        g += stext(cx, H2 - B2 + 15, names[mm], 11, MUTED, 'middle')
        if i == 0 or mm == '01':
            g += stext(cx, H2 - B2 + 29, yy, 11, MUTED, 'middle')
    imax = max(range(nm), key=lambda i: mo[i]['road'])
    g += stext(L2 + step * (imax + 0.5), fy2(mo[imax]['road']) - 5, num(mo[imax]['road']), 11, INK, 'middle', 600)
    g += stext(L2 + step * (nm - 0.5), fy2(max(mo[-1]['road'], mo[-1]['net'])) - 6, num(mo[-1]['road']), 11, INK, 'middle', 600)
    chart2 = ('<svg viewBox="0 0 %d %d" role="img" aria-label="Доля отменённых рейсов по месяцам: Московская дорога и сеть" style="display:block; width:100%%; height:250px">%s</svg>') % (W2, H2, g)
    lg2 = ('<span style="display:flex; flex-wrap:wrap; align-items:center; gap:2px 12px; font-size:12px; color:%s">'
           '<span style="display:inline-flex; align-items:center; gap:5px"><span style="width:9px; height:9px; background:%s; border-radius:1px"></span>Московская</span>'
           '<span style="display:inline-flex; align-items:center; gap:5px"><span style="width:14px; height:3px; background:%s"></span>сеть</span></span>') % (INK2, ACCENT, INK)
    p_month = panel('Отменено рейсов по месяцам, %', chart2, '4 1 320px', 308, aside=lg2, pad='0 12px 6px')

    # ---- причины на дороге
    cs = t['causes'][:7]; cmx = max(c['n'] for c in cs)

    def avgcell(v):
        if v >= 15:
            return '<span style="display:inline-flex; align-items:center; gap:4px; height:20px; padding:0 6px 0 4px; border-radius:3px; background:%s; color:#FFFFFF; font-weight:600">%s%s</span>' % (RED, icon('octagon-alert', 12), num(v))
        if v >= 4:
            return '<span style="display:inline-flex; align-items:center; gap:4px; height:20px; padding:0 6px 0 4px; border-radius:3px; background:%s; color:%s; font-weight:600">%s%s</span>' % (YEL, YEL_INK, icon('triangle-alert', 12), num(v))
        return num(v)

    cols = [('Причина', None, 'left'), ('Случаев', 104, 'left'), ('Ср. задержка, мин', 122, 'right'), ('Макс.', 52, 'right')]
    rows = []
    for c in cs:
        bar = ('<span style="display:inline-flex; align-items:center; gap:7px; width:100%%"><span style="flex:none; width:22px; text-align:right; font-weight:600">%d</span>'
               '<span style="flex:1; height:8px; background:#EEF0F2; border-radius:1px"><span style="display:block; width:%d%%; height:8px; background:%s; border-radius:1px"></span></span></span>'
               ) % (c['n'], round(c['n'] / cmx * 100), INK2)
        rows.append((None, [cshort(c['name']), bar, avgcell(c['avg']), str(c['mx'])], None))
    p_causes = panel('Причины на дороге', table(cols, rows, 440, 30), '5 1 380px', 308, pad='0 0 6px',
                     aside='<span style="font-size:12px; color:%s">7 из %d причин, по числу случаев</span>' % (MUTED, len(t['causes'])))

    # ---- перевозчики
    cols = [('Перевозчик', None, 'left'), ('Рейсов', 54, 'right'), ('Вовремя, %', 100, 'left'), ('Отмены, %', 72, 'right'),
            ('<span role="img" aria-label="Критичные задержки" title="Критичные задержки">%s</span>' % badge('crit', 15), 38, 'right'),
            ('<span role="img" aria-label="Некритичные задержки" title="Некритичные задержки">%s</span>' % badge('minor', 15), 42, 'right')]
    rows = []
    for c in t['carriers'][:7]:
        bar = ('<span style="display:inline-flex; align-items:center; gap:7px; width:100%%"><span style="flex:none; width:32px; text-align:right; font-weight:600">%s</span>'
               '<span style="flex:1; height:8px; background:#EEF0F2; border-radius:1px"><span style="display:block; width:%d%%; height:8px; background:%s; border-radius:1px"></span></span></span>'
               ) % (num(c['ot']), round(c['ot']), INK2)
        rows.append((None, ['<span title="%s">%s</span>' % (esc(c['company']), esc(c['company'])), ints(c['n']), bar, num(c['canc_p']), str(c['crit']), str(c['minor'])], None))
    p_car = panel('Перевозчики на дороге', table(cols, rows, 430, 30), '5 1 380px', 308, pad='0 0 6px',
                  aside='<span style="font-size:12px; color:%s">7 из %d, по числу рейсов</span>' % (MUTED, len(t['carriers'])))

    inner = topbar('Road.dc.html') + filterbar(controls, DATASET_NOTE) + main_wrap([
        row(kpis), row([p_line, p_rank, p_stn]), row([p_month, p_causes, p_car])])
    return shell('Road.dc.html', 'Дорога: тренд за 8 недель', inner)


# ============================================================ ЭКРАН 3: АНАЛИЗ
def board_analyst():
    t = D['t3']; A, B = t['A'], t['B']
    controls = [fbtn('Период A', '01.07–31.07.2023', 'calendar-range'), fbtn('Период B', '01.06–30.06.2023', 'calendar-range'),
                fbtn('Дорога', 'Все'), fbtn('Перевозчик', 'Все'), fbtn('Причина', 'Все'), fbtn('Показатель', 'Вовремя, %')]
    right = abtn('Сбросить', 'rotate-ccw') + abtn('Выгрузить CSV', 'download')
    ncA, ncB = A['canc_nocause'] / A['canc'] * 100, B['canc_nocause'] / B['canc'] * 100
    kpis = [
        kpi('Вовремя, июль 2023', num(A['ot']) + unit('%'), [('июнь', num(B['ot']) + '%'), ('изменение', sgn(A['ot'] - B['ot']) + NB + 'п.п.')]),
        kpi('Отменено рейсов', num(A['canc_p']) + unit('%'), [('июнь', num(B['canc_p']) + '%'), ('изменение', sgn(A['canc_p'] - B['canc_p']) + NB + 'п.п.')]),
        kpi('Отмены без причины (%s из %s)' % (ints(A['canc_nocause']), ints(A['canc'])), num(ncA) + unit('%'),
            [('июнь', num(ncB) + '%'), ('изменение', sgn(ncA - ncB) + NB + 'п.п.')]),
        kpi('Отклонения с причиной', ints(A['cause']), [('июнь', ints(B['cause'])), ('изменение', sgni(A['cause'] - B['cause']))]),
        kpi('Рейсов в срезе', ints(A['n']), [('июнь', ints(B['n'])), ('изменение', sgni(A['n'] - B['n']))]),
    ]

    # ---- водопад по перевозчикам
    bt = {x['name']: x for x in t['by_type']}
    start, end = bt['Вовремя']['b'], bt['Вовремя']['a']
    comp = sorted(t['by_company'], key=lambda r: -abs(r['contrib']))
    shown = comp[:5]
    rest = round((end - start) - sum(r['contrib'] for r in shown), 2)
    items = [('Июнь 2023, вовремя', None, start)]
    for r in sorted(shown, key=lambda r: r['contrib']):
        items.append((r['name'], r['contrib'], None))
    items.append(('Остальные %d перевозчиков' % (len(comp) - 5), rest, None))
    items.append(('Июль 2023, вовремя', None, end))
    SC = 80.0
    GW = 'display:grid; grid-template-columns:250px minmax(0,1fr) 62px; column-gap:10px; align-items:center'
    wb = ''; cum = start
    for name, dv, total in items:
        if total is not None:
            left, width, col, val, bold = 0, total / SC * 100, '#AEB7C0', num(total, 2) + '%', True
            cum = total
        else:
            a, b = (cum + dv, cum) if dv < 0 else (cum, cum + dv)
            left, width, col, val, bold = a / SC * 100, (b - a) / SC * 100, (CAN_INK if dv < 0 else ACCENT), sgn(dv, 2), False
            cum = cum + dv
        wb += ('<div style="%s; height:27px; font-size:12.5px"><span title="%s" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-weight:%d">%s</span>'
               '<span style="position:relative; height:14px; border-left:1px solid #9AA3AC">'
               '<span style="position:absolute; left:%.2f%%; width:%.2f%%; min-width:3px; top:0; bottom:0; background:%s; border-radius:2px"></span></span>'
               '<span style="text-align:right; font-weight:600">%s</span></div>') % (GW, esc(name), 600 if bold else 400, esc(name), left, width, col, val)
    ax = ''
    for v in (0, 20, 40, 60, 80):
        tr = 'translateX(-50%)' if 0 < v < 80 else ('translateX(-100%)' if v == 80 else 'none')
        ax += '<span style="position:absolute; left:%.1f%%; transform:%s">%d%%</span>' % (v / SC * 100, tr, v)
    wb += '<div style="%s; height:16px; font-size:11px; line-height:16px; color:%s"><span></span><span style="position:relative; height:16px">%s</span><span></span></div>' % (GW, MUTED, ax)
    top = sorted(shown, key=lambda r: r['contrib'])[0]
    wb += ('<div style="margin-top:6px; padding-top:6px; border-top:1px solid %s; font-size:12px; line-height:16px; color:%s">%s: %s из %s п.п. снижения, это %d%%.</div>'
           ) % (GRID, INK2, esc(top['name']), num(abs(top['contrib']), 2), num(abs(end - start), 2), round(abs(top['contrib']) / abs(end - start) * 100))
    lgw = ('<span style="display:flex; flex-wrap:wrap; align-items:center; gap:4px 10px">%s'
           '<span style="display:inline-flex; align-items:center; gap:5px; font-size:12px; color:%s"><span style="width:9px; height:9px; background:%s; border-radius:1px"></span>снижение</span>'
           '<span style="display:inline-flex; align-items:center; gap:5px; font-size:12px; color:%s"><span style="width:9px; height:9px; background:%s; border-radius:1px"></span>рост</span></span>'
           ) % (seg([('Перевозчик', True), ('Дорога', False), ('Причина', False)], small=True), INK2, CAN_INK, INK2, ACCENT)
    p_wf = panel('Из чего сложилось изменение % вовремя, п.п.', wb, '5 1 440px', 316, aside=lgw)

    # ---- тепловая карта год × месяц
    bins = [(5, '#EDF4FD', INK), (10, '#CDE2FB', INK), (20, '#9EC5F4', INK), (30, '#6DA7EC', INK), (45, '#3987E5', '#0B141C'), (55, '#1C5CAB', '#FFFFFF'), (1000, '#0D366B', '#FFFFFF')]
    blabels = ['до 5', '5–10', '10–20', '20–30', '30–45', '45–55', 'от 55']

    def bcol(v):
        for lim, bg, fg in bins:
            if v < lim:
                return bg, fg
    hy = t['heat_year']
    GH = 'display:grid; grid-template-columns:38px repeat(12, minmax(0,1fr)); gap:2px'
    hb = '<div style="%s; font-size:11px; line-height:16px; color:%s"><span></span>%s</div>' % (
        GH, MUTED, ''.join('<span style="text-align:center">%s</span>' % m for m in ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']))
    hb += '<div style="%s; font-size:11px; margin-top:2px">' % GH
    for yi, y in enumerate(hy['years']):
        hb += '<span style="display:flex; align-items:center; justify-content:flex-end; padding-right:4px; height:17px; color:%s">%d</span>' % (MUTED, y)
        for mi, v in enumerate(hy['vals'][yi]):
            bg, fg = bcol(v)
            mark = ''
            if y == 2023 and mi == 6:
                mark = '; outline:2px solid %s; outline-offset:1px' % INK
            if y == 2023 and mi == 5:
                mark = '; outline:2px dashed %s; outline-offset:1px' % INK
            hb += '<span title="%d, %s: %s%%" style="display:flex; align-items:center; justify-content:center; height:17px; background:%s; color:%s; border-radius:2px%s">%d</span>' % (
                y, ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][mi], num(v), bg, fg, mark, round(v))
    hb += '</div>'
    lgh = ''
    for (lim, bg, fg), lab in zip(bins, blabels):
        lgh += '<span style="display:inline-flex; align-items:center; gap:4px; white-space:nowrap"><span style="width:14px; height:10px; background:%s; border-radius:2px"></span>%s</span>' % (bg, lab)
    lgh += ('<span style="display:inline-flex; align-items:center; gap:5px; white-space:nowrap; margin-left:6px"><span style="width:12px; height:8px; outline:2px solid %s; border-radius:1px"></span>период A</span>'
            '<span style="display:inline-flex; align-items:center; gap:5px; white-space:nowrap; margin-left:4px"><span style="width:12px; height:8px; outline:2px dashed %s; border-radius:1px"></span>период B</span>') % (INK, INK)
    hb += '<div style="display:flex; flex-wrap:wrap; align-items:center; gap:4px 10px; margin-top:9px; font-size:11.5px; color:%s">%s</div>' % (INK2, lgh)
    p_heat = panel('Отменено рейсов по месяцам и годам, %', hb, '5 1 440px', 316,
                   aside='<span style="font-size:12px; color:%s">вся сеть, 2013–2023</span>' % MUTED)

    # ---- сегменты по дорогам
    seg_rows = t['by_road'][:8]; cmax = max(abs(r['contrib']) for r in seg_rows)
    cols = [('Дорога', None, 'left'), ('Рейсов, июль', 86, 'right'), ('Июнь, %', 62, 'right'), ('Июль, %', 62, 'right'), ('Δ, п.п.', 62, 'right'), ('Вклад, п.п.', 122, 'left')]
    rows = []
    for i, r in enumerate(seg_rows):
        bar = ('<span style="display:inline-flex; align-items:center; gap:7px; width:100%%"><span style="flex:none; width:40px; text-align:right; font-weight:600">%s</span>'
               '<span style="flex:1; height:8px; background:#EEF0F2; border-radius:1px"><span style="display:block; width:%d%%; height:8px; background:%s; border-radius:1px"></span></span></span>'
               ) % (sgn(r['contrib'], 2), round(abs(r['contrib']) / cmax * 100), CAN_INK)
        rows.append((ACCENT_TINT if i == 0 else None,
                     ['<span style="font-weight:%d">%s</span>' % (600 if i == 0 else 400, esc(r['name'])), ints(r['nA']), num(r['otB']), num(r['otA']), sgn(r['otA'] - r['otB']), bar], None))
    p_seg = panel('Сегменты: дороги', table(cols, rows, 500), '5 1 400px', 314, pad='0 0 6px',
                  aside='<span style="font-size:12px; color:%s">1–8 из 16, выбрана Московская</span>' % MUTED)

    # ---- рейсы по срезу
    dc = t['drill_counts']
    cols = [('Статус', 146, 'left'), ('Дата', 50, 'left'), ('Поезд', 52, 'left'), ('Станция', 110, 'left'), ('Перевозчик', 136, 'left'),
            ('План', 84, 'left'), ('Факт', 48, 'right'), ('Отклонение', 80, 'right'), ('Причина', None, 'left')]
    rows = []
    for x in t['drill_window']:
        tint = ST[x['status']]['tint'] if x['status'] in ST else None
        strong = x['status'] in ('crit', 'minor')
        plan = (muted('приб.' if x['kind'] == 'приб.' else 'отпр.') + ' ' + x['plan']) if x['plan'] else '—'
        dv = dl(x['delay']) if x['delay'] is not None else muted('—')
        rows.append((tint, [chip(x['status'], status_label(x)), x['pdate'] or '', '<span style="font-weight:600">%s</span>' % esc(x['train']), esc(x['station']),
                            '<span title="%s">%s</span>' % (esc(x['company']), esc(x['company'])), plan, x['fact'] or muted('—'),
                            ('<span style="font-weight:600">%s</span>' % dv) if strong else dv,
                            cshort(x['cause']) if x['cause'] else muted('—' if x['status'] == 'ok' else 'не указана')], None))
    p0, p1 = t['drill_window_pos']
    aside = ('<div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px 12px">%s'
             '<span style="font-size:12px; color:%s; white-space:nowrap">%d–%d из %s</span></div>') % (
        seg([('Все %s' % ints(t['drill_total']), True), ('Критичные %d' % dc['crit'], False), ('Некритичные %d' % dc['minor'], False), ('Отменённые %d' % dc['cancel'], False)], small=True),
        MUTED, p0, p1, ints(t['drill_total']))
    p_drill = panel('Рейсы среза: Московская, июль 2023', table(cols, rows, 780), '8 1 560px', 314, aside=aside, pad='0 0 6px')

    inner = topbar('Analyst.dc.html') + filterbar(controls, right) + main_wrap([
        row(kpis), row([p_wf, p_heat]), row([p_seg, p_drill])])
    return shell('Analyst.dc.html', 'Анализ: сравнение периодов и разбор рейсов', inner)


# ============================================================ запись
VOID = {'meta', 'link', 'br', 'hr', 'img', 'input', 'col'}


class Chk(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.stack = []; self.err = []

    def handle_starttag(self, tag, attrs):
        if tag not in VOID:
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        self.err.append('self-closing ' + tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack or self.stack[-1] != tag:
            self.err.append('mismatch </%s>, open: %s' % (tag, self.stack[-3:]))
        else:
            self.stack.pop()


def write(name, html_):
    assert '{{' not in html_ and 'None' not in html_ and 'nan' not in html_.lower().replace('финанс', ''), name
    c = Chk(); c.feed(html_)
    assert not c.err and not c.stack, (name, c.err[:5], c.stack[:5])
    open(os.path.join(OUT, name), 'w', encoding='utf-8').write(html_)
    print(name, len(html_), 'bytes')


def canvas():
    now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    idx = {"v": 3, "createdOnFiles": {"v": 1, "at": now}, "title": TITLE, "launch": {"view": "canvas"}, "pages": [],
           "boards": {
               "Main.dc.html": {"x": 0, "y": 0, "w": 1440, "h": 900, "title": "1. Смена — дежурный руководитель", "expand": "fill", "is_interactive": True},
               "Road.dc.html": {"x": 1520, "y": 0, "w": 1440, "h": 900, "title": "2. Дорога — руководитель по дороге", "expand": "fill", "is_interactive": True},
               "Analyst.dc.html": {"x": 3040, "y": 0, "w": 1440, "h": 900, "title": "3. Анализ — аналитик дирекции", "expand": "fill", "is_interactive": True}},
           "order": ["Main.dc.html", "Road.dc.html", "Analyst.dc.html"], "notes": {}, "designSystems": []}
    json.dump(idx, open(os.path.join(OUT, 'canvas.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('canvas.json', now)


if __name__ == '__main__':
    what = sys.argv[1]
    if what == 'canvas':
        canvas()
    elif what == 'main':
        write('Main.dc.html', board_main())
    elif what == 'road':
        write('Road.dc.html', board_road())
    elif what == 'analyst':
        write('Analyst.dc.html', board_analyst())
