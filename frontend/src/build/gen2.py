# Рабочий прототип: шаблоны x-dc с привязками + логика с упакованными данными
import json, re, sys, os
from string import Template
from html.parser import HTMLParser
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen as G

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
JS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'js')
TEST = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
os.makedirs(TEST, exist_ok=True)

COL = dict(INK=G.INK, INK2=G.INK2, MUTED=G.MUTED, LINE=G.LINE, GRID=G.GRID, GROUND=G.GROUND, ACCENT=G.ACCENT, ATINT=G.ACCENT_TINT,
           YEL=G.YEL, YELINK=G.YEL_INK, YELTINT=G.YEL_TINT, YELEDGE=G.YEL_EDGE, RED=G.RED, REDTINT=G.RED_TINT, CAN=G.CAN, CANBG=G.CAN_BG,
           CANINK=G.CAN_INK, OKC=G.OKC, NEUTRAL=G.NEUTRAL, BTN=G.BTN)
IC = dict(chev=G.icon('chevron-down', 14, G.MUTED), chevL=G.icon('chevron-left', 16, G.INK2), chevR=G.icon('chevron-right', 16, G.INK2),
          chevLs=G.icon('chevron-left', 14, G.INK2), chevRs=G.icon('chevron-right', 14, G.INK2), cal=G.icon('calendar', 15, G.MUTED),
          calr=G.icon('calendar-range', 15, G.MUTED), pin=G.icon('map-pin', 15, G.MUTED), route=G.icon('route', 15, G.MUTED),
          reset=G.icon('rotate-ccw', 15, G.ACCENT), check=G.icon('check', 13), info=G.icon('info', 13), bld=G.icon('building-2', 15, G.MUTED),
          bCrit=G.badge('crit', 18), bMinor=G.badge('minor', 18), bCancel=G.badge('cancel', 18), bCrit15=G.badge('crit', 15), bMinor15=G.badge('minor', 15), bCancel15=G.badge('cancel', 15),
          oct12=G.icon('octagon-alert', 12), tri12=G.icon('triangle-alert', 12))


def T(tpl, **kw):
    for k, v in kw.items():
        tpl = tpl.replace('@' + k + '@', str(v))
    for k, v in IC.items():
        tpl = tpl.replace('@ic_' + k + '@', v)
    assert not re.search(r'@[A-Za-z_0-9]+@', tpl), re.findall(r'@[A-Za-z_0-9]+@', tpl)[:5]
    return Template(tpl).substitute(COL)


CELL = 'padding:0 6px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis'


def edge(i, n):
    return ('; padding-left:12px' if i == 0 else '') + ('; padding-right:12px' if i == n - 1 else '')
NO = 'hint-placeholder-val="{{ false }}"'


def chip_static(status, label):
    s = G.ST[status]
    return ('<span style="display:inline-flex; align-items:center; gap:5px; height:20px; padding:0 7px 0 5px; border-radius:3px; background:%s; color:%s; '
            'font-size:11.5px; font-weight:600; white-space:nowrap">%s%s</span>') % (s['bg'], s['ink'], G.icon(s['ic'], 13), label)


def status_cell(v, last):
    # last: ('isReg', html) или ('isOk', html)
    return ('<sc-if value="{{ %s.isCrit }}" %s>%s</sc-if><sc-if value="{{ %s.isMinor }}" %s>%s</sc-if><sc-if value="{{ %s.isCancel }}" %s>%s</sc-if>'
            '<sc-if value="{{ %s.%s }}" %s>%s</sc-if>') % (v, NO, chip_static('crit', 'Критично'), v, NO, chip_static('minor', 'Некритично'),
                                                       v, NO, chip_static('cancel', '{{ %s.cancelLabel }}' % v), v, last[0], NO, last[1])


CHIP_REG = ('<span style="display:inline-flex; align-items:center; gap:5px; height:20px; padding:0 7px 0 5px; border-radius:3px; background:%s; color:%s; '
            'font-size:11.5px; font-weight:600; white-space:nowrap">%sОтклонение</span>') % (G.CAN_BG, G.CAN_INK, G.icon('info', 13))
CHIP_OK = '<span style="display:inline-flex; align-items:center; gap:5px; color:%s; font-size:12px">%s В графике</span>' % (G.MUTED, G.icon('check', 13))


def topbar(active):
    tabs = ''
    for href, ic, t, sub in G.TABS:
        on = href == active
        tabs += ('<a href="%s"%s style="display:flex; align-items:center; gap:10px; padding:6px 16px 4px; text-decoration:none; color:%s; '
                 'border-bottom:3px solid %s">%s<span style="display:flex; flex-direction:column; gap:1px">'
                 '<span style="font-size:14px; font-weight:600; line-height:18px">%s</span>'
                 '<span style="font-size:11.5px; line-height:14px; color:%s">%s</span></span></a>'
                 % (href, ' aria-current="page"' if on else '', G.INK if on else G.INK2, G.ACCENT if on else 'transparent',
                    G.icon(ic, 18, G.ACCENT if on else G.MUTED), t, G.MUTED, sub))
    leg = ''
    for b, text in ((G.badge('minor', 18), 'Некритично: {{ lg.minor }}'), (G.badge('crit', 18), 'Критично: {{ lg.crit }}'), (G.badge('cancel', 18), 'Отменён')):
        leg += '<span style="display:inline-flex; align-items:center; gap:6px; white-space:nowrap">%s%s</span>' % (b, text)
    return ('<header style="display:flex; flex-wrap:wrap; align-items:stretch; gap:0 28px; background:#FFFFFF; border-bottom:1px solid %s; padding:0 16px; min-height:52px">'
            '<div style="display:flex; align-items:center; gap:9px; padding:8px 0">%s<span style="font-size:15px; font-weight:600; white-space:nowrap">Пунктуальность движения</span></div>'
            '<nav aria-label="Разделы" style="display:flex; flex-wrap:wrap; align-items:stretch; gap:2px">%s</nav>'
            '<div style="margin-left:auto; display:flex; flex-wrap:wrap; align-items:center; gap:6px 16px; padding:8px 0; font-size:12px; color:%s">%s</div>'
            '</header>\n') % (G.LINE, G.icon('train-front', 20, G.ACCENT), tabs, G.INK2, leg)


def filterbar(controls, right=''):
    return ('<div role="group" aria-label="Фильтры" style="position:relative; z-index:5; display:flex; flex-wrap:wrap; align-items:center; gap:8px 10px; padding:8px 16px; '
            'background:#F7F8F9; border-bottom:1px solid %s">%s<div style="margin-left:auto; display:flex; flex-wrap:wrap; align-items:center; gap:8px 10px; '
            'font-size:12px; color:%s">%s</div></div>\n') % (G.LINE, ''.join(controls), G.MUTED, right)


POP = ('position:absolute; top:40px; @side@:0; max-width:calc(100vw - 32px); z-index:30; width:@w@px; max-height:344px; overflow-y:auto; box-sizing:border-box; padding:4px; background:#FFFFFF; '
       'border:1px solid #C5CCD3; border-radius:4px; box-shadow:0 8px 20px rgba(27,37,48,0.16)')
OPTS = ('<sc-for list="{{ @k@.options }}" as="o" hint-placeholder-count="6">'
        '<button type="button" class="opt" onClick="{{ o.pick }}" style="display:flex; align-items:center; justify-content:space-between; gap:8px; width:100%; min-height:30px; '
        'box-sizing:border-box; padding:4px 8px; border:0; border-radius:3px; background:{{ o.bg }}; font:inherit; font-weight:{{ o.fw }}; color:$INK; text-align:left; cursor:pointer">'
        '<span>{{ o.label }}</span><span style="color:$MUTED; font-size:12px; font-weight:400; white-space:nowrap">{{ o.hint }}</span></button></sc-for>')


def dropdown(key, label, ic='', w=260, side='left', search=False):
    s = ('<div class="ddwrap" style="position:relative"><button type="button" aria-expanded="{{ @k@.exp }}" onClick="{{ @k@.toggle }}" style="$BTN; border-color:{{ @k@.border }}">@icon@'
         '<span style="color:$MUTED">@label@</span><span style="font-weight:500; max-width:170px; overflow:hidden; text-overflow:ellipsis">{{ @k@.value }}</span>@ic_chev@</button>'
         '<sc-if value="{{ @k@.open }}" ' + NO + '><div class="pop" data-sk="pop" style="' + POP + '">')
    if search:
        s += ('<div style="padding:2px 2px 6px"><input type="text" value="{{ @k@.q }}" onChange="{{ @k@.onQ }}" autoFocus="{{ true }}" aria-label="Поиск станции" '
              'placeholder="Начните вводить название" style="width:100%; height:32px; box-sizing:border-box; padding:0 8px; border:1px solid #C5CCD3; border-radius:4px; font:inherit; color:$INK"></div>')
    s += OPTS
    if search:
        s += '<sc-if value="{{ @k@.hasMore }}" ' + NO + '><div style="padding:6px 8px; font-size:12px; color:$MUTED">{{ @k@.more }}</div></sc-if>'
    s += '</div></sc-if></div>'
    return T(s, k=key, label=label, icon=ic, w=w, side=side)


def seg_static(keys, small=False):
    h = 26 if small else 36
    out = '<div role="group" class="seg" style="display:inline-flex; height:%dpx; box-sizing:content-box; max-width:100%%; min-width:0; border:1px solid #C5CCD3; border-radius:4px; overflow-x:auto; overflow-y:hidden; background:#FFFFFF">' % h
    for i, k in enumerate(keys):
        out += ('<button type="button" aria-pressed="{{ %s.pressed }}" onClick="{{ %s.pick }}" style="display:inline-flex; flex:none; align-items:center; height:100%%; padding:0 %dpx; border:0; %s'
                'background:{{ %s.bg }}; color:{{ %s.color }}; font:inherit; font-size:%s; font-weight:{{ %s.fw }}; cursor:pointer; white-space:nowrap">{{ %s.label }}</button>'
                % (k, k, 9 if small else 12, 'border-left:1px solid #C5CCD3; ' if i else '', k, k, '12px' if small else '13px', k, k))
    return out + '</div>'


RESET = T('<sc-if value="{{ hasFilters }}" ' + NO + '><button type="button" onClick="{{ reset }}" style="$BTN; border-color:transparent; background:transparent; color:$ACCENT">'
          '@ic_reset@<span style="font-weight:500">Сбросить</span></button></sc-if>')
BACKDROP = ('<sc-if value="{{ anyOpen }}" ' + NO + '><button type="button" aria-label="Закрыть список" onClick="{{ closeAll }}" '
            'style="position:absolute; left:0; top:0; width:100%; height:100%; z-index:4; padding:0; border:0; background:transparent; cursor:default"></button></sc-if>\n')
PAGER = T('<span style="font-size:12px; color:$MUTED; white-space:nowrap">{{ pageLabel }}</span><span style="display:inline-flex; gap:4px">'
          '<button type="button" aria-label="Предыдущая страница" onClick="{{ prevPage }}" style="$BTN; height:26px; width:28px; padding:0; justify-content:center; opacity:{{ prevPageOp }}">@ic_chevLs@</button>'
          '<button type="button" aria-label="Следующая страница" onClick="{{ nextPage }}" style="$BTN; height:26px; width:28px; padding:0; justify-content:center; opacity:{{ nextPageOp }}">@ic_chevRs@</button></span>')


def grid_table(cols, row_var, list_key, cells, minw, rowh=28, label='', empty_key=None, empty_text='', row_extra='', count=8):
    tracks = ' '.join(c[1] for c in cols)
    n = len(cols)
    head = ''.join('<span role="columnheader" style="%s; text-align:%s%s">%s</span>' % (CELL, c[2], edge(i, n), c[0]) for i, c in enumerate(cols))
    body = ''.join('<span role="cell" style="%s; text-align:%s%s%s">%s</span>' % (CELL, cols[i][2], cells[i][1], edge(i, n), cells[i][0]) for i in range(n))
    s = ('<div data-sk="%s" style="overflow-x:auto"><div role="table" aria-label="%s" style="min-width:%dpx; font-size:12.5px">'
         '<div role="row" style="display:grid; grid-template-columns:%s; align-items:center; height:27px; box-sizing:border-box; background:#F7F8F9; border-top:1px solid %s; border-bottom:1px solid %s; '
         'font-size:11.5px; font-weight:500; color:%s">%s</div>'
         '<sc-for list="{{ %s }}" as="%s" hint-placeholder-count="%d">'
         '<div role="row" style="display:grid; grid-template-columns:%s; align-items:center; height:%dpx; box-sizing:border-box; border-bottom:1px solid %s; background:{{ %s.bg }}%s">%s</div></sc-for>'
         ) % (list_key, label, minw, tracks, G.LINE, G.LINE, G.MUTED, head, list_key, row_var, count, tracks, rowh, G.GRID, row_var, row_extra, body)
    if empty_key:
        s += '<sc-if value="{{ %s }}" %s><div style="padding:18px 12px; font-size:12.5px; color:%s">%s</div></sc-if>' % (empty_key, NO, G.MUTED, empty_text)
    return s + '</div></div>'


def shell(active, title, inner, logic_js):
    return ('<!doctype html>\n<html lang="ru">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n<helmet>\n'
            '<link href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600&amp;display=swap" rel="stylesheet">\n'
            '<style>\nbody{margin:0}\na{color:#1F5FA8}a:hover{color:#174A84}\n.opt:hover{background:#EEF2F6 !important}\n.rowbtn:hover{background:#F1F4F7 !important}\n'
            '.day:hover{box-shadow:inset 0 0 0 1px #1F5FA8}\nbutton:focus-visible,input:focus-visible{outline:2px solid #1F5FA8;outline-offset:1px}\n</style>\n</helmet>\n'
            '<div style="position:relative; min-height:100vh; box-sizing:border-box; display:flex; flex-direction:column; background:%s; color:%s; '
            "font-family:'Golos Text', 'Segoe UI', Roboto, Arial, sans-serif; font-size:13px; line-height:1.35; font-variant-numeric:tabular-nums\">\n"
            '%s%s'
            '</div>\n</x-dc>\n'
            '<script type="text/x-dc" data-dc-script data-props=\'{"yellowFromMin":{"editor":"int","default":4,"min":1,"max":5,"section":"Пороги задержки, мин"},'
            '"redAboveMin":{"editor":"int","default":5,"min":1,"max":60,"section":"Пороги задержки, мин"},"$preview":{"width":1440,"height":900}}\'>\n'
            '%s</script>\n</body>\n</html>\n') % (G.esc(title), G.GROUND, G.INK, BACKDROP, inner, logic_js)


CAUSE_SHORT = dict(G.CAUSE_SHORT)
CAUSE_SHORT.update({
    'Неисправность электроснабжения / контактной сети': 'Электроснабжение',
    'Неисправность связи и передачи данных': 'Связь и передача данных',
    'Нехватка локомотивной/поездной бригады': 'Нехватка бригады',
    'Увеличенное время стоянки на станции': 'Увеличенная стоянка',
    'Причина зарегистрирована автоматически': 'Автоматическая регистрация',
    'Неисправность подвижного состава': 'Неисправность состава',
})


def build_logic(name, pack):
    D = json.load(open(os.path.join(os.environ.get('PACK_DIR', '.'), '%s.json' % pack), encoding='utf-8'))
    D['causeShort'] = [CAUSE_SHORT.get(c, c) for c in D['causes']]
    D['types'] = [G.short_type(t) for t in D['types']]
    for k in ('base',):
        D.pop(k, None)
    data = json.dumps(D, ensure_ascii=False, separators=(',', ':'))
    assert '</' not in data and '<!--' not in data
    src = open(os.path.join(JS, name), encoding='utf-8').read()
    shared = open(os.path.join(JS, 'shared.js'), encoding='utf-8').read()
    assert src.count('/*SHARED*/') == 1 and src.count('/*DATA*/') == 1
    return src.replace('/*SHARED*/', shared).replace('/*DATA*/', data)


# ============================================================ ЭКРАН 1
def board_main():
    date_dd = T('<div class="ddwrap" style="position:relative"><button type="button" aria-expanded="{{ ddDate.exp }}" onClick="{{ ddDate.toggle }}" style="$BTN">@ic_cal@'
                '<span style="color:$MUTED">Отчётная дата</span><span style="font-weight:500">{{ dateLabel }}</span>@ic_chev@</button>'
                '<sc-if value="{{ ddDate.open }}" ' + NO + '><div class="pop" style="position:absolute; top:40px; left:0; z-index:30; width:272px; max-width:calc(100vw - 32px); box-sizing:border-box; padding:10px; background:#FFFFFF; '
                'border:1px solid #C5CCD3; border-radius:4px; box-shadow:0 8px 20px rgba(27,37,48,0.16)">'
                '<div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px">'
                '<button type="button" aria-label="Предыдущий месяц" onClick="{{ ddDate.prevM }}" style="$BTN; height:28px; width:30px; padding:0; justify-content:center; visibility:{{ ddDate.prevVis }}">@ic_chevLs@</button>'
                '<span style="font-weight:600">{{ ddDate.month }}</span>'
                '<button type="button" aria-label="Следующий месяц" onClick="{{ ddDate.nextM }}" style="$BTN; height:28px; width:30px; padding:0; justify-content:center; visibility:{{ ddDate.nextVis }}">@ic_chevRs@</button></div>'
                '<div style="font-size:0">@wd@</div>'
                '<div style="font-size:0"><sc-for list="{{ ddDate.days }}" as="d" hint-placeholder-count="31">'
                '<span style="display:inline-block; width:14.2857%; text-align:center; visibility:{{ d.vis }}"><button type="button" class="day" onClick="{{ d.pick }}" '
                'style="width:32px; height:30px; padding:0; border:0; border-radius:4px; background:{{ d.bg }}; color:{{ d.color }}; font:inherit; font-size:13px; font-weight:{{ d.fw }}; cursor:pointer">{{ d.label }}</button></span>'
                '</sc-for></div>'
                '<div style="margin-top:8px; font-size:11.5px; line-height:15px; color:$MUTED">В прототип загружены даты с 01.10 по 31.12.2023</div>'
                '</div></sc-if></div>',
                wd=''.join('<span style="display:inline-block; width:14.2857%%; text-align:center; font-size:11px; line-height:22px; color:%s">%s</span>' % (G.MUTED, x) for x in ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс']))
    controls = [
        T('<button type="button" aria-label="Предыдущий день" onClick="{{ prevDay }}" style="$BTN; width:36px; padding:0; justify-content:center; opacity:{{ prevDayOp }}">@ic_chevL@</button>'),
        date_dd,
        T('<button type="button" aria-label="Следующий день" onClick="{{ nextDay }}" style="$BTN; width:36px; padding:0; justify-content:center; opacity:{{ nextDayOp }}">@ic_chevR@</button>'),
        T('<span title="День назад и тот же день неделю назад" style="color:$INK2; font-size:12.5px; white-space:nowrap; padding:0 6px">Сравнение: {{ d1 }} и {{ d7 }}</span>'),
        dropdown('ddRoad', 'Дорога', IC['route'], 250), dropdown('ddSt', 'Станция', IC['pin'], 300, search=True), dropdown('ddCause', 'Причина', '', 270), RESET]
    kpis = [
        G.kpi('Вовремя ({{ k.onCnt }} из {{ k.n }} рейсов)', '{{ k.ot }}' + G.unit('%'), [('к {{ d1 }}', '{{ k.otD1 }}'), ('к {{ d7 }}', '{{ k.otD7 }}')]),
        G.kpi('Отклонений зарегистрировано', '{{ k.dev }}', [('к {{ d1 }}', '{{ k.devD1 }}'), ('к {{ d7 }}', '{{ k.devD7 }}')]),
        G.kpi('Отменено рейсов ({{ k.canc }} из {{ k.n }})', '{{ k.cancP }}' + G.unit('%'), [('к {{ d1 }}', '{{ k.cancD1 }}'), ('к {{ d7 }}', '{{ k.cancD7 }}')]),
        G.kpi('Критичные задержки, {{ lg.crit }}', '{{ k.crit }}', [('к {{ d1 }}', '{{ k.critD1 }}'), ('к {{ d7 }}', '{{ k.critD7 }}')], lead=G.badge('crit', 18)),
        G.kpi('Некритичные задержки, {{ lg.minor }}', '{{ k.minor }}', [('к {{ d1 }}', '{{ k.minorD1 }}'), ('к {{ d7 }}', '{{ k.minorD7 }}')], lead=G.badge('minor', 18)),
    ]

    def dot(kind):
        f = {'crit': '<circle cx="6" cy="6" r="5" style="fill:%s"></circle>' % G.RED,
             'minor': '<circle cx="6" cy="6" r="4.5" style="fill:%s; stroke:%s; stroke-width:1.25"></circle>' % (G.YEL, G.YEL_INK),
             'cancel': '<circle cx="6" cy="6" r="3.5" style="fill:#FFFFFF; stroke:%s; stroke-width:1.5"></circle>' % G.CAN,
             'ok': '<circle cx="6" cy="6" r="2.5" style="fill:%s"></circle>' % G.NEUTRAL}[kind]
        return '<svg viewBox="0 0 12 12" aria-hidden="true" style="width:12px; height:12px; flex:none">%s</svg>' % f

    def li(kind, text):
        return '<span style="display:inline-flex; align-items:center; gap:5px; white-space:nowrap">%s%s</span>' % (dot(kind), text)

    map_body = T('<div class="mapbox" style="position:relative; width:100%; max-width:640px; margin:0 auto; aspect-ratio:600 / 247">'
                 '<svg viewBox="0 0 600 247" preserveAspectRatio="none" role="img" aria-label="Схема сети: станции по статусу рейсов за выбранный день" '
                 'style="position:absolute; left:0; top:0; width:100%; height:100%; display:block">'
                 '<path d="{{ map.pNone }}" style="fill:#C9CFD5"></path><path d="{{ map.pOk }}" style="fill:$NEUTRAL"></path>'
                 '<path d="{{ map.pCancel }}" style="fill:#FFFFFF; stroke:$CAN; stroke-width:1.5"></path>'
                 '<path d="{{ map.pMinor }}" style="fill:$YEL; stroke:$YELINK; stroke-width:1.25"></path>'
                 '<path d="{{ map.pCrit }}" style="fill:$RED; stroke:#FFFFFF; stroke-width:1.5"></path></svg>'
                 '<sc-for list="{{ map.labels }}" as="l" hint-placeholder-count="4"><span class="maplbl" style="position:absolute; left:{{ l.left }}; top:{{ l.top }}; transform:{{ l.tf }}; '
                 'font-size:11px; line-height:13px; font-weight:500; white-space:nowrap; color:$INK; text-shadow:0 0 2px #FFFFFF, 0 0 2px #FFFFFF, 0 0 3px #FFFFFF; pointer-events:none">{{ l.name }}</span></sc-for>'
                 '</div>'
                 '<div style="display:flex; flex-wrap:wrap; gap:2px 14px; font-size:12px; color:$INK2; padding-top:4px">@l1@@l2@@l3@@l4@</div>',
                 l1=li('crit', 'критичная задержка: {{ map.cCrit }}'), l2=li('minor', 'некритичная: {{ map.cMinor }}'),
                 l3=li('cancel', 'только отмены: {{ map.cCancel }}'), l4=li('ok', 'в графике: {{ map.cOk }}'))
    p_map = G.panel('Схема сети за {{ dateFull }}', map_body, '6.6 1 480px', 330,
                    aside='<span style="font-size:12px; color:%s">станций с рейсами: {{ map.withTrips }} из {{ map.total }}</span>' % G.MUTED)

    GR = 'display:grid; grid-template-columns:minmax(96px,37%) minmax(0,1fr) 30px 50px 46px; column-gap:6px; align-items:center'
    roads_body = T('<div style="@GR@; height:16px; font-size:11px; line-height:14px; color:$MUTED"><span>Дорога</span><span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis">состав рейсов</span>'
                   '<span style="text-align:right">всего</span><span style="text-align:right; white-space:nowrap">вовремя</span><span style="text-align:right; white-space:nowrap">к {{ d1 }}</span></div>'
                   '<sc-for list="{{ roads }}" as="r" hint-placeholder-count="16">'
                   '<button type="button" class="rowbtn" onClick="{{ r.pick }}" title="{{ r.tip }}" style="@GR@; width:100%; height:16.5px; box-sizing:border-box; padding:0; border:0; '
                   'background:{{ r.bg }}; font:inherit; font-size:12px; line-height:16px; color:$INK; text-align:left; cursor:pointer">'
                   '<span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-weight:{{ r.fw }}">{{ r.name }}</span>'
                   '<span style="display:flex; gap:2px; height:8px">'
                   '<span style="display:{{ r.dCrit }}; flex:{{ r.crit }} 1 0px; min-width:3px; background:$RED; border-radius:1px"></span>'
                   '<span style="display:{{ r.dMinor }}; flex:{{ r.minor }} 1 0px; min-width:3px; background:$YEL; border-radius:1px"></span>'
                   '<span style="display:{{ r.dCanc }}; flex:{{ r.canc }} 1 0px; min-width:3px; background:$CAN; border-radius:1px"></span>'
                   '<span style="display:{{ r.dOk }}; flex:{{ r.ok }} 1 0px; background:$OKC; border-radius:1px"></span></span>'
                   '<span style="text-align:right; color:$MUTED">{{ r.n }}</span><span style="text-align:right; font-weight:600">{{ r.ot }}</span>'
                   '<span style="text-align:right; color:$INK2">{{ r.dlt }}</span></button></sc-for>', GR=GR)
    sw = lambda c, tx: '<span style="display:inline-flex; align-items:center; gap:4px; white-space:nowrap"><span style="width:9px; height:9px; border-radius:1px; background:%s"></span>%s</span>' % (c, tx)
    p_roads = G.panel('Дороги за день, % вовремя', roads_body, '4 1 320px', 330,
                      aside='<span style="display:flex; flex-wrap:wrap; gap:2px 9px; font-size:11.5px; color:%s">%s%s%s%s</span>' % (
                          G.INK2, sw(G.RED, 'крит.'), sw(G.YEL, 'некрит.'), sw(G.CAN, 'отмена'), sw(G.OKC, 'прочие')))

    causes_body = T('<sc-for list="{{ causes }}" as="c" hint-placeholder-count="4">'
                    '<button type="button" class="rowbtn" onClick="{{ c.pick }}" title="{{ c.full }}" style="display:grid; grid-template-columns:minmax(0,1fr) 70px 18px; column-gap:8px; '
                    'align-items:center; width:100%; height:22px; box-sizing:border-box; padding:0; border:0; background:{{ c.bg }}; font:inherit; font-size:12.5px; color:$INK; text-align:left; cursor:pointer">'
                    '<span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-weight:{{ c.fw }}">{{ c.name }}</span>'
                    '<span style="height:8px; background:#EEF0F2; border-radius:1px"><span style="display:block; height:8px; width:{{ c.w }}; background:$INK2; border-radius:1px"></span></span>'
                    '<span style="text-align:right; font-weight:600">{{ c.n }}</span></button></sc-for>'
                    '<sc-if value="{{ noCauses }}" ' + NO + '><div style="font-size:12.5px; color:$MUTED; padding:2px 0">За день причин не зарегистрировано</div></sc-if>'
                    '<div style="margin-top:6px; padding-top:6px; border-top:1px solid $GRID; font-size:12px; line-height:16px; color:$INK2">'
                    'Причина указана у {{ note.withCause }} из {{ note.dev }} отклонений. Отмен без причины: {{ note.cancNo }} из {{ note.canc }}.</div>')
    p_causes = G.panel('Причины отклонений за день', causes_body, '1.15 1 0', 150, extra='; flex-basis:auto')

    st_body = T('<sc-for list="{{ stations }}" as="s" hint-placeholder-count="5">'
                '<button type="button" class="rowbtn" onClick="{{ s.pick }}" style="display:flex; align-items:center; justify-content:space-between; gap:8px; width:100%; height:20px; '
                'box-sizing:border-box; padding:0; border:0; background:{{ s.bg }}; font:inherit; font-size:12.5px; color:$INK; text-align:left; cursor:pointer">'
                '<span style="min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis"><span style="font-weight:{{ s.fw }}">{{ s.name }}</span> <span style="color:$MUTED; font-size:12px">{{ s.road }}</span></span>'
                '<span style="display:inline-flex; align-items:center; gap:8px; white-space:nowrap">'
                '<sc-if value="{{ s.hasCrit }}" ' + NO + '><span style="display:inline-flex; align-items:center; gap:4px">@ic_bCrit15@<span style="font-weight:600">{{ s.crit }}</span></span></sc-if>'
                '<sc-if value="{{ s.hasMinor }}" ' + NO + '><span style="display:inline-flex; align-items:center; gap:4px">@ic_bMinor15@<span style="font-weight:600">{{ s.minor }}</span></span></sc-if>'
                '<sc-if value="{{ s.hasCanc }}" ' + NO + '><span style="display:inline-flex; align-items:center; gap:4px">@ic_bCancel15@<span style="font-weight:600">{{ s.canc }}</span></span></sc-if>'
                '<span style="color:$MUTED; font-size:12px">из {{ s.n }}</span></span></button></sc-for>'
                '<sc-if value="{{ noStations }}" ' + NO + '><div style="font-size:12.5px; color:$MUTED; padding:2px 0">Станций с отклонениями нет</div></sc-if>')
    p_st = G.panel('Проблемные станции', st_body, '1 1 0', 130, extra='; flex-basis:auto', aside='<span style="font-size:12px; color:%s">по числу отклонений</span>' % G.MUTED)
    side = '<div style="flex:3.2 1 280px; min-width:0; display:flex; flex-direction:column; gap:12px">%s%s</div>\n' % (p_causes, p_st)

    cols = [('Статус', '156px', 'left'), ('Поезд', '70px', 'left'), ('Тип', '150px', 'left'), ('Станция', '150px', 'left'), ('Дорога', '150px', 'left'),
            ('Перевозчик', '200px', 'left'), ('Событие', '112px', 'left'), ('План', '56px', 'right'), ('Факт', '56px', 'right'), ('Отклонение', '112px', 'right'), ('Причина', 'minmax(130px,1fr)', 'left')]
    cells = [(status_cell('t', ('isReg', CHIP_REG)), ''), ('{{ t.train }}', '; font-weight:600'), ('{{ t.type }}', ''), ('{{ t.station }}', ''), ('{{ t.road }}', ''), ('{{ t.company }}', ''),
             ('{{ t.event }}', ''), ('{{ t.plan }}', ''), ('{{ t.fact }}', ''), ('{{ t.delay }}', '; font-weight:{{ t.dlW }}'),
             ('<span title="{{ t.causeFull }}" style="color:{{ t.causeColor }}">{{ t.cause }}</span>', '')]
    aside = '<div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px 12px">%s%s</div>' % (seg_static(['tab0', 'tab1', 'tab2'], small=True), PAGER)
    p_trips = G.panel('Рейсы с отклонениями', grid_table(cols, 't', 'trips', cells, 1340, label='Рейсы с отклонениями', empty_key='noTrips',
                                                         empty_text='По выбранным фильтрам рейсов с отклонениями нет'), '1 1 100%', 296, aside=aside, pad='0 0 6px')
    inner = topbar('Main.dc.html') + filterbar(controls) + G.main_wrap([
        G.row(kpis), G.row([p_map, p_roads, side]), G.row([p_trips])])
    return inner


# ============================================================ ЭКРАН 2
def board_road():
    controls = [dropdown('ddRoad', 'Дорога', IC['route'], 250), seg_static(['w4', 'w8']),
                T('<span style="color:$INK2; font-size:12.5px; white-space:nowrap; padding:0 6px">{{ periodLabel }}</span>'),
                dropdown('ddCarrier', 'Перевозчик', IC['bld'], 320), dropdown('ddCause', 'Причина', '', 270), RESET]
    two = ('<span style="display:inline-flex; align-items:center; gap:6px">%s{{ k.crit }}</span><span style="display:inline-flex; align-items:center; gap:6px; margin-left:12px">%s{{ k.minor }}</span>'
           % (G.badge('crit', 18), G.badge('minor', 18)))
    kpis = [
        G.kpi('Вовремя за {{ weeksN }} нед.', '{{ k.ot }}' + G.unit('%'), [('к сети', '{{ k.otNet }}'), ('к пред. периоду', '{{ k.otPrev }}')]),
        G.kpi('Место среди {{ k.rankOf }} дорог', '{{ k.rank }}', [('по % вовремя', ''), ('пред. период', '{{ k.rankPrev }}')]),
        G.kpi('Отменено рейсов ({{ k.canc }} из {{ k.n }})', '{{ k.cancP }}' + G.unit('%'), [('к сети', '{{ k.cancNet }}'), ('к пред. периоду', '{{ k.cancPrev }}')]),
        G.kpi('Средняя задержка, {{ k.avgCnt }} случаев', '{{ k.avg }}' + G.unit('мин'), [('сеть', '{{ k.avgNet }}'), ('к сети', '{{ k.avgD }}')]),
        G.kpi('Задержки: критичные и некритичные', two, [('пред. период', '{{ k.prevPair }}')]),
    ]
    ML = 'margin-left:30px; margin-right:112px'
    line_body = T('<div class="chartbox"><div style="font-size:11px; line-height:14px; color:$INK2">Вовремя, %</div>'
                  '<div class="plotbox" style="position:relative; height:138px; margin-top:6px; @ML@">'
                  '<sc-for list="{{ line.ticks }}" as="t" hint-placeholder-count="4"><div style="position:absolute; left:0; right:-8px; top:{{ t.top }}; height:0; border-top:1px solid {{ t.color }}">'
                  '<span style="position:absolute; left:-30px; top:-7px; width:24px; text-align:right; font-size:11px; line-height:14px; color:$MUTED">{{ t.label }}</span></div></sc-for>'
                  '<svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Доля рейсов вовремя по неделям: выбранная дорога и сеть" '
                  'style="position:absolute; left:0; top:0; width:100%; height:100%; overflow:visible">'
                  '<polyline points="{{ line.net }}" style="fill:none; stroke:$NEUTRAL; stroke-width:2; stroke-dasharray:5 4; vector-effect:non-scaling-stroke"></polyline>'
                  '<polyline points="{{ line.road }}" style="fill:none; stroke:$ACCENT; stroke-width:2.5; stroke-linejoin:round; stroke-linecap:round; vector-effect:non-scaling-stroke"></polyline></svg>'
                  '<sc-for list="{{ line.dots }}" as="d" hint-placeholder-count="8"><span title="{{ d.tip }}" style="position:absolute; left:{{ d.left }}; top:{{ d.top }}; width:8px; height:8px; '
                  'margin:-6px 0 0 -6px; border-radius:50%; background:$ACCENT; border:2px solid #FFFFFF"></span></sc-for>'
                  '<span style="display:{{ line.minShow }}; position:absolute; left:{{ line.minLeft }}; top:{{ line.minTop }}; transform:translate(-50%, 8px); font-size:11px; font-weight:500; '
                  'text-shadow:0 0 2px #FFFFFF, 0 0 2px #FFFFFF">{{ line.minVal }}</span>'
                  '<span class="endlbl" style="position:absolute; left:{{ line.endLeft }}; top:{{ line.roadTop }}; transform:translateY(-50%); margin-left:12px; white-space:nowrap; font-size:11.5px; font-weight:600">{{ roadName }} {{ line.roadVal }}</span>'
                  '<span class="endlbl" style="position:absolute; left:{{ line.endLeft }}; top:{{ line.netTop }}; transform:translateY(-50%); margin-left:12px; white-space:nowrap; font-size:11.5px; color:$INK2">Сеть {{ line.netVal }}</span>'
                  '</div>'
                  '<div style="font-size:11px; line-height:14px; color:$INK2; margin-top:12px">Задержки на дороге, рейсов</div>'
                  '<div class="plotbox" style="position:relative; height:56px; margin-top:2px; @ML@; border-bottom:1px solid #C3CAD1">'
                  '<sc-for list="{{ line.bars }}" as="b" hint-placeholder-count="8"><div title="{{ b.tip }}" style="position:absolute; left:{{ b.left }}; bottom:0; width:{{ b.w }}; transform:translateX(-50%); '
                  'display:flex; flex-direction:column; gap:2px"><span style="text-align:center; font-size:11px; font-weight:500; line-height:13px">{{ b.total }}</span>'
                  '<span style="display:{{ b.dM }}; height:{{ b.hM }}; background:$YEL; box-shadow:inset 0 0 0 0.75px $YELEDGE; border-radius:1.5px"></span>'
                  '<span style="display:{{ b.dC }}; height:{{ b.hC }}; background:$RED; border-radius:1.5px"></span></div></sc-for></div>'
                  '<div class="plotbox" style="position:relative; height:16px; margin-top:3px; @ML@">'
                  '<sc-for list="{{ line.bars }}" as="b" hint-placeholder-count="8"><span class="wk" style="position:absolute; left:{{ b.left }}; transform:translateX(-50%); font-size:11px; line-height:14px; color:$MUTED">{{ b.week }}</span></sc-for>'
                  '<span class="wkcap" style="position:absolute; left:100%; margin-left:10px; white-space:nowrap; font-size:11px; line-height:14px; color:$MUTED">начало недели</span></div></div>', ML=ML)
    lg = T('<span style="display:flex; flex-wrap:wrap; align-items:center; gap:2px 12px; font-size:12px; color:$INK2">'
           '<span style="display:inline-flex; align-items:center; gap:5px"><span style="width:16px; height:3px; background:$ACCENT; border-radius:1px"></span>{{ roadName }}</span>'
           '<span style="display:inline-flex; align-items:center; gap:5px"><span style="width:16px; height:0; border-top:2px dashed $NEUTRAL"></span>сеть</span>'
           '<span style="display:inline-flex; align-items:center; gap:5px"><span style="width:9px; height:9px; background:$RED; border-radius:1px"></span>критичные</span>'
           '<span style="display:inline-flex; align-items:center; gap:5px"><span style="width:9px; height:9px; background:$YEL; box-shadow:inset 0 0 0 1px $YELEDGE; border-radius:1px"></span>некритичные</span></span>')
    p_line = G.panel('Вовремя по неделям', line_body, '6 1 440px', 318, aside=lg, pad='0 12px 6px')

    GRK = 'display:grid; grid-template-columns:minmax(112px,38%) minmax(0,1fr) 34px; column-gap:10px; align-items:center'
    rank_body = T('<sc-for list="{{ ranking }}" as="r" hint-placeholder-count="16">'
                  '<button type="button" class="rowbtn" onClick="{{ r.pick }}" title="{{ r.tip }}" style="@GRK@; width:100%; height:16px; box-sizing:border-box; padding:0; border:0; background:{{ r.bg }}; '
                  'font:inherit; font-size:12px; line-height:16px; text-align:left; cursor:pointer; color:$INK">'
                  '<span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-weight:{{ r.fw }}; color:{{ r.color }}">{{ r.label }}</span>'
                  '<span style="position:relative; height:16px"><span style="position:absolute; left:0; right:0; top:7.5px; height:1px; background:$GRID"></span>'
                  '<span style="position:absolute; left:{{ netLeft }}; top:1px; width:1px; height:14px; background:$INK2"></span>'
                  '<span style="position:absolute; left:{{ r.left }}; top:3px; width:10px; height:10px; margin-left:-5px; border-radius:50%; background:{{ r.dot }}; box-sizing:border-box; border:2px solid #FFFFFF"></span></span>'
                  '<span style="text-align:right; font-weight:{{ r.fw }}">{{ r.val }}</span></button></sc-for>'
                  '<div style="@GRK@; height:14px; font-size:11px; line-height:14px; color:$MUTED"><span></span><span style="position:relative; height:14px">'
                  '<sc-for list="{{ rticks }}" as="t" hint-placeholder-count="3"><span style="position:absolute; left:{{ t.left }}; transform:translateX(-50%)">{{ t.label }}</span></sc-for></span><span></span></div>', GRK=GRK)
    p_rank = G.panel('Рейтинг дорог, % вовремя', rank_body, '4 1 320px', 318,
                     aside='<span style="display:inline-flex; align-items:center; gap:6px; font-size:12px; color:%s"><span style="width:1px; height:12px; background:%s"></span>сеть {{ netVal }}</span>' % (G.INK2, G.INK2))

    GS = 'display:grid; grid-template-columns:minmax(0,1fr) 92px 80px 46px; column-gap:10px; align-items:center'
    stn_body = T('<div style="@GS@; height:18px; font-size:11px; color:$MUTED"><span>Станция</span><span>задержки</span><span style="text-align:right; white-space:nowrap">крит. / некр.</span><span style="text-align:right">рейсов</span></div>'
                 '<sc-for list="{{ stations }}" as="s" hint-placeholder-count="8"><div title="{{ s.tip }}" style="@GS@; height:29px; font-size:12.5px; border-top:1px solid $GRID">'
                 '<span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis">{{ s.name }}</span>'
                 '<span style="display:flex; gap:2px; height:10px"><span style="display:{{ s.dC }}; width:{{ s.wC }}; min-width:3px; background:$RED; border-radius:1px"></span>'
                 '<span style="display:{{ s.dM }}; width:{{ s.wM }}; background:$YEL; box-shadow:inset 0 0 0 1px $YELEDGE; border-radius:1px"></span></span>'
                 '<span style="text-align:right"><span style="font-weight:600">{{ s.crit }}</span> / {{ s.minor }}</span><span style="text-align:right; color:$MUTED">{{ s.n }}</span></div></sc-for>'
                 '<sc-if value="{{ noStations }}" ' + NO + '><div style="font-size:12.5px; color:$MUTED; padding:8px 0">Нет рейсов по выбранным фильтрам</div></sc-if>', GS=GS)
    p_stn = G.panel('Станции с задержками', stn_body, '4 1 320px', 318, aside='<span style="font-size:12px; color:%s">{{ stShown }} из {{ stTotal }} станций дороги</span>' % G.MUTED)

    month_body = T('<div style="position:relative; height:190px; margin:16px 6px 38px 30px">'
                   '<sc-for list="{{ mticks }}" as="t" hint-placeholder-count="4"><div style="position:absolute; left:0; right:0; bottom:{{ t.bottom }}; height:0; border-top:1px solid {{ t.color }}">'
                   '<span style="position:absolute; left:-30px; top:-7px; width:24px; text-align:right; font-size:11px; line-height:14px; color:$MUTED">{{ t.label }}</span></div></sc-for>'
                   '<sc-for list="{{ monthly }}" as="m" hint-placeholder-count="12"><div title="{{ m.tip }}" style="position:absolute; left:{{ m.left }}; top:0; bottom:0; width:24px; margin-left:-12px">'
                   '<span style="position:absolute; left:4px; bottom:0; width:16px; height:{{ m.h }}; background:$ACCENT; border-radius:1.5px 1.5px 0 0"></span>'
                   '<span style="display:{{ m.dn }}; position:absolute; left:0; bottom:{{ m.nb }}; width:24px; height:0; border-top:2.5px solid $INK; margin-bottom:-1px"></span>'
                   '<span style="position:absolute; left:50%; bottom:{{ m.lb }}; transform:translateX(-50%); font-size:11px; line-height:13px; font-weight:600; white-space:nowrap">{{ m.val }}</span>'
                   '<span style="position:absolute; left:50%; top:100%; transform:translateX(-50%); margin-top:4px; font-size:11px; line-height:14px; color:$MUTED; text-align:center; white-space:nowrap">{{ m.label }}<br>{{ m.year }}</span>'
                   '</div></sc-for></div>')
    lg2 = T('<span style="display:flex; flex-wrap:wrap; align-items:center; gap:2px 12px; font-size:12px; color:$INK2">'
            '<span style="display:inline-flex; align-items:center; gap:5px"><span style="width:9px; height:9px; background:$ACCENT; border-radius:1px"></span>{{ roadName }}</span>'
            '<span style="display:inline-flex; align-items:center; gap:5px"><span style="width:14px; height:3px; background:$INK"></span>сеть</span></span>')
    p_month = G.panel('Отменено рейсов по месяцам, %', month_body, '4 1 320px', 294, aside=lg2, pad='0 12px 6px')

    def rowbtn_table(cols, var, lst, cells, minw, rowh, empty_key=None, empty_text=''):
        tracks = ' '.join(c[1] for c in cols)
        n = len(cols)
        head = ''.join('<span role="columnheader" style="%s; text-align:%s%s">%s</span>' % (CELL, c[2], edge(i, n), c[0]) for i, c in enumerate(cols))
        body = ''.join('<span style="%s; text-align:%s%s%s">%s</span>' % (CELL, cols[i][2], cells[i][1], edge(i, n), cells[i][0]) for i in range(n))
        s = ('<div data-sk="%s" style="overflow-x:auto"><div style="min-width:%dpx; font-size:12.5px">'
             '<div style="display:grid; grid-template-columns:%s; align-items:center; height:27px; background:#F7F8F9; border-top:1px solid %s; border-bottom:1px solid %s; font-size:11.5px; font-weight:500; color:%s">%s</div>'
             '<sc-for list="{{ %s }}" as="%s" hint-placeholder-count="7"><button type="button" class="rowbtn" onClick="{{ %s.pick }}" style="display:grid; grid-template-columns:%s; align-items:center; '
             'width:100%%; height:%dpx; box-sizing:border-box; padding:0; border:0; border-bottom:1px solid %s; background:{{ %s.bg }}; font:inherit; font-size:12.5px; color:%s; text-align:left; cursor:pointer">%s</button></sc-for>'
             ) % (lst, minw, tracks, G.LINE, G.LINE, G.MUTED, head, lst, var, var, tracks, rowh, G.GRID, var, G.INK, body)
        if empty_key:
            s += '<sc-if value="{{ %s }}" %s><div style="padding:14px 12px; font-size:12.5px; color:%s">%s</div></sc-if>' % (empty_key, NO, G.MUTED, empty_text)
        return s + '</div></div>'

    BAR = ('<span style="display:inline-flex; align-items:center; gap:7px; width:100%%"><span style="flex:none; width:%dpx; text-align:right; font-weight:600">%s</span>'
           '<span style="flex:1; height:8px; background:#EEF0F2; border-radius:1px"><span style="display:block; width:%s; height:8px; background:%s; border-radius:1px"></span></span></span>')
    avg = ('<sc-if value="{{ c.isCrit }}" %s><span style="display:inline-flex; align-items:center; gap:4px; height:20px; padding:0 6px 0 4px; border-radius:3px; background:%s; color:#FFFFFF; font-weight:600">%s{{ c.avg }}</span></sc-if>'
           '<sc-if value="{{ c.isMinor }}" %s><span style="display:inline-flex; align-items:center; gap:4px; height:20px; padding:0 6px 0 4px; border-radius:3px; background:%s; color:%s; font-weight:600">%s{{ c.avg }}</span></sc-if>'
           '<sc-if value="{{ c.isPlain }}" %s>{{ c.avg }}</sc-if>') % (NO, G.RED, IC['oct12'], NO, G.YEL, G.YEL_INK, IC['tri12'], NO)
    cols = [('Причина', 'minmax(0,1fr)', 'left'), ('Случаев', '100px', 'left'), ('Ср. задержка, мин', '124px', 'right'), ('Макс.', '60px', 'right')]
    cells = [('<span title="{{ c.full }}" style="font-weight:{{ c.fw }}">{{ c.name }}</span>', ''), (BAR % (22, '{{ c.n }}', '{{ c.w }}', G.INK2), ''), (avg, ''), ('{{ c.mx }}', '')]
    p_causes = G.panel('Причины на дороге', rowbtn_table(cols, 'c', 'causes', cells, 440, 30, 'noCauses', 'За период причин не зарегистрировано'), '5 1 380px', 294, pad='0 0 6px',
                       aside='<span style="font-size:12px; color:%s">{{ causesShown }} из {{ causesTotal }}, по числу случаев</span>' % G.MUTED)
    cols = [('Перевозчик', 'minmax(0,1fr)', 'left'), ('Рейсов', '58px', 'right'), ('Вовремя, %', '104px', 'left'), ('<span title="Отменено, %">Отм., %</span>', '64px', 'right'),
            ('<span role="img" aria-label="Критичные задержки" title="Критичные задержки">%s</span>' % G.badge('crit', 15), '44px', 'right'),
            ('<span role="img" aria-label="Некритичные задержки" title="Некритичные задержки">%s</span>' % G.badge('minor', 15), '50px', 'right')]
    cells = [('<span title="{{ c.name }}" style="font-weight:{{ c.fw }}">{{ c.name }}</span>', ''), ('{{ c.n }}', ''), (BAR % (32, '{{ c.ot }}', '{{ c.otW }}', G.INK2), ''),
             ('{{ c.cancP }}', ''), ('{{ c.crit }}', ''), ('{{ c.minor }}', '')]
    p_car = G.panel('Перевозчики на дороге', rowbtn_table(cols, 'c', 'carriers', cells, 430, 30), '5 1 380px', 294, pad='0 0 6px',
                    aside='<span style="font-size:12px; color:%s">{{ carriersShown }} из {{ carriersTotal }}, по числу рейсов</span>' % G.MUTED)
    inner = topbar('Road.dc.html') + filterbar(controls) + G.main_wrap([
        G.row(kpis), G.row([p_line, p_rank, p_stn]), G.row([p_month, p_causes, p_car])])
    return inner


# ============================================================ ЭКРАН 3
def board_analyst():
    controls = [dropdown('ddA', 'Период A', IC['calr'], 200), dropdown('ddB', 'Период B', IC['calr'], 200), dropdown('ddRoad', 'Дорога', IC['route'], 250),
                dropdown('ddCarrier', 'Перевозчик', IC['bld'], 320), dropdown('ddCause', 'Причина', '', 270), dropdown('ddMetric', 'Показатель', '', 200), RESET]
    kpis = [
        G.kpi('Вовремя, {{ aName }}', '{{ k.otA }}' + G.unit('%'), [('{{ bShort }}', '{{ k.otB }}'), ('изменение', '{{ k.otD }}')]),
        G.kpi('Отменено рейсов', '{{ k.cA }}' + G.unit('%'), [('{{ bShort }}', '{{ k.cB }}'), ('изменение', '{{ k.cD }}')]),
        G.kpi('Отмены без причины ({{ k.ncCnt }} из {{ k.ncAll }})', '{{ k.ncA }}' + G.unit('%'), [('{{ bShort }}', '{{ k.ncB }}'), ('изменение', '{{ k.ncD }}')]),
        G.kpi('Отклонения с причиной', '{{ k.crA }}', [('{{ bShort }}', '{{ k.crB }}'), ('изменение', '{{ k.crD }}')]),
        G.kpi('Рейсов в срезе', '{{ k.nA }}', [('{{ bShort }}', '{{ k.nB }}'), ('изменение', '{{ k.nD }}')]),
    ]
    GW = 'display:grid; grid-template-columns:minmax(110px,37%) minmax(0,1fr) 62px; column-gap:10px; align-items:center'
    wf_body = T('<sc-for list="{{ wf }}" as="w" hint-placeholder-count="8"><div style="@GW@; height:27px; font-size:12.5px">'
                '<span title="{{ w.name }}" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-weight:{{ w.fw }}">{{ w.name }}</span>'
                '<span style="position:relative; height:14px; border-left:1px solid #9AA3AC"><span style="position:absolute; left:{{ w.left }}; width:{{ w.width }}; min-width:3px; top:0; bottom:0; '
                'background:{{ w.color }}; border-radius:2px"></span></span><span style="text-align:right; font-weight:600">{{ w.val }}</span></div></sc-for>'
                '<div style="@GW@; height:16px; font-size:11px; line-height:16px; color:$MUTED"><span></span><span style="position:relative; height:16px">'
                '<sc-for list="{{ wticks }}" as="t" hint-placeholder-count="5"><span style="position:absolute; left:{{ t.left }}; transform:{{ t.tf }}">{{ t.label }}</span></sc-for></span><span></span></div>'
                '<div style="margin-top:6px; padding-top:6px; border-top:1px solid $GRID; font-size:12px; line-height:16px; color:$INK2">{{ wfNote }}</div>', GW=GW)
    lgw = T('<span style="display:flex; flex-wrap:wrap; align-items:center; gap:4px 10px">@seg@'
            '<span style="display:inline-flex; align-items:center; gap:5px; font-size:12px; color:$INK2"><span style="width:9px; height:9px; background:$CANINK; border-radius:1px"></span>снижение</span>'
            '<span style="display:inline-flex; align-items:center; gap:5px; font-size:12px; color:$INK2"><span style="width:9px; height:9px; background:$ACCENT; border-radius:1px"></span>рост</span></span>',
            seg=seg_static(['dim0', 'dim1', 'dim2'], small=True))
    p_wf = G.panel('{{ wfTitle }}', wf_body, '5 1 440px', 312, aside=lgw)

    bins = [('#EDF4FD', 'до 5'), ('#CDE2FB', '5–10'), ('#9EC5F4', '10–20'), ('#6DA7EC', '20–30'), ('#3987E5', '30–45'), ('#1C5CAB', '45–55'), ('#0D366B', 'от 55')]
    lgh = ''.join('<span style="display:inline-flex; align-items:center; gap:4px; white-space:nowrap"><span style="width:14px; height:10px; background:%s; border-radius:2px"></span>%s</span>' % b for b in bins)
    lgh += ('<span style="display:inline-flex; align-items:center; gap:5px; white-space:nowrap; margin-left:6px"><span style="width:12px; height:8px; outline:2px solid %s; border-radius:1px"></span>период A</span>'
            '<span style="display:inline-flex; align-items:center; gap:5px; white-space:nowrap; margin-left:4px"><span style="width:12px; height:8px; outline:2px dashed %s; border-radius:1px"></span>период B</span>') % (G.INK, G.INK)
    months = ''.join('<span style="flex:1; text-align:center">%s</span>' % m for m in ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'])
    heat_body = T('<div style="display:flex; margin-left:38px; font-size:11px; line-height:16px; color:$MUTED">@months@</div>'
                  '<div style="position:relative; height:209px; margin:2px 0 0 38px; font-size:11px">'
                  '<sc-for list="{{ years }}" as="y" hint-placeholder-count="11"><span style="position:absolute; left:-38px; top:{{ y.top }}; width:34px; height:17px; line-height:17px; text-align:right; color:$MUTED">{{ y.label }}</span></sc-for>'
                  '<sc-for list="{{ cells }}" as="c" hint-placeholder-count="24"><span title="{{ c.tip }}" style="position:absolute; left:{{ c.left }}; top:{{ c.top }}; width:calc(8.3333% - 2px); height:17px; line-height:17px; '
                  'text-align:center; background:{{ c.bg }}; color:{{ c.fg }}; border-radius:2px; outline:{{ c.outline }}; outline-offset:1px; z-index:{{ c.z }}">{{ c.t }}</span></sc-for></div>'
                  '<div style="display:flex; flex-wrap:wrap; align-items:center; gap:4px 10px; margin-top:8px; font-size:11.5px; color:$INK2">@lgh@</div>', months=months, lgh=lgh)
    p_heat = G.panel('Отменено рейсов по месяцам и годам, %', heat_body, '5 1 440px', 312, aside='<span style="font-size:12px; color:%s">{{ heatScope }}</span>' % G.MUTED)

    tracks = 'minmax(0,1fr) 60px 64px 64px 60px 100px'
    head = [('{{ segHead }}', 'left'), ('<span title="Рейсов в периоде A">Рейсов</span>', 'right'), ('{{ bShort }}, %', 'right'), ('{{ aShort }}, %', 'right'), ('Δ, п.п.', 'right'), ('Вклад, п.п.', 'left')]
    BAR = ('<span style="display:inline-flex; align-items:center; gap:7px; width:100%"><span style="flex:none; width:40px; text-align:right; font-weight:600">{{ g.c }}</span>'
           '<span style="flex:1; height:8px; background:#EEF0F2; border-radius:1px"><span style="display:block; width:{{ g.w }}; height:8px; background:{{ g.color }}; border-radius:1px"></span></span></span>')
    seg_cells = [('<span title="{{ g.name }}" style="font-weight:{{ g.fw }}">{{ g.name }}</span>', 'left'), ('{{ g.nA }}', 'right'), ('{{ g.pB }}', 'right'), ('{{ g.pA }}', 'right'), ('{{ g.d }}', 'right'), (BAR, 'left')]
    seg_body = ('<div style="overflow-x:auto"><div style="min-width:500px; font-size:12.5px">'
                '<div style="display:grid; grid-template-columns:%s; align-items:center; height:27px; background:#F7F8F9; border-top:1px solid %s; border-bottom:1px solid %s; font-size:11.5px; font-weight:500; color:%s">%s</div>'
                '<sc-for list="{{ segRows }}" as="g" hint-placeholder-count="8"><button type="button" class="rowbtn" onClick="{{ g.pick }}" style="display:grid; grid-template-columns:%s; align-items:center; '
                'width:100%%; height:28px; box-sizing:border-box; padding:0; border:0; border-bottom:1px solid %s; background:{{ g.bg }}; font:inherit; font-size:12.5px; color:%s; text-align:left; cursor:pointer">%s</button></sc-for>'
                '<sc-if value="{{ noSegs }}" %s><div style="padding:14px 12px; font-size:12.5px; color:%s">Нет рейсов по выбранным фильтрам</div></sc-if></div></div>'
                ) % (tracks, G.LINE, G.LINE, G.MUTED, ''.join('<span style="%s; text-align:%s%s">%s</span>' % (CELL, a, edge(i, 6), t) for i, (t, a) in enumerate(head)), tracks, G.GRID, G.INK,
                     ''.join('<span style="%s; text-align:%s%s">%s</span>' % (CELL, a, edge(i, 6), c) for i, (c, a) in enumerate(seg_cells)), NO, G.MUTED)
    p_seg = G.panel('{{ segTitle }}, % {{ segMetric }}', seg_body, '4 1 380px', 300, pad='0 0 6px',
                    aside='<span style="font-size:12px; color:%s">{{ segNote }}; строка открывает рейсы</span>' % G.MUTED)

    cols = [('Статус', '150px', 'left'), ('Дата', '52px', 'left'), ('Поезд', '58px', 'left'), ('Станция', '112px', 'left'), ('Перевозчик', '132px', 'left'),
            ('План', '94px', 'left'), ('Факт', '52px', 'right'), ('Отклонение', '92px', 'right'), ('Причина', 'minmax(112px,1fr)', 'left')]
    cells = [(status_cell('t', ('isOk', CHIP_OK)), ''), ('{{ t.date }}', ''), ('{{ t.train }}', '; font-weight:600'), ('{{ t.station }}', ''), ('<span title="{{ t.company }}">{{ t.company }}</span>', ''),
             ('<span style="color:%s">{{ t.kind }}</span> {{ t.plan }}' % G.MUTED, ''), ('{{ t.fact }}', ''), ('{{ t.delay }}', '; font-weight:{{ t.dlW }}'),
             ('<span title="{{ t.causeFull }}" style="color:{{ t.causeColor }}">{{ t.cause }}</span>', '')]
    aside = '<div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px 10px">%s%s</div>' % (seg_static(['t0', 't1', 't2', 't3'], small=True), PAGER)
    p_drill = G.panel('Рейсы: {{ drillTitle }}', grid_table(cols, 't', 'rows', cells, 860, label='Рейсы среза', empty_key='noRows', empty_text='По выбранным фильтрам рейсов нет'),
                      '9 1 580px', 300, aside=aside, pad='0 0 6px')
    inner = topbar('Analyst.dc.html') + filterbar(controls) + G.main_wrap([
        G.row(kpis), G.row([p_wf, p_heat]), G.row([p_seg, p_drill])])
    return inner


BOARDS = {'main': ('Main.dc.html', 'Смена: сводка дежурного руководителя', board_main, 'logic_main.js', 'pack_t1'),
          'road': ('Road.dc.html', 'Дорога: тренд по неделям', board_road, 'logic_road.js', 'pack_t2'),
          'analyst': ('Analyst.dc.html', 'Анализ: сравнение периодов и разбор рейсов', board_analyst, 'logic_analyst.js', 'pack_t3')}

VOID = {'meta', 'link', 'br', 'hr', 'img', 'input', 'col'}


class Chk(HTMLParser):
    """баланс тегов + сбор привязок с учётом областей sc-for"""
    def __init__(self):
        super().__init__(convert_charrefs=True); self.stack = []; self.err = []; self.scopes = []; self.holes = []

    def _holes(self, s):
        for m in re.finditer(r'\{\{\s*(.*?)\s*\}\}', s or ''):
            self.holes.append((m.group(1), [dict(x) for x in self.scopes]))

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for k, v in attrs:
            self._holes(v)
        if tag == 'sc-for':
            m = re.fullmatch(r'\{\{\s*(.*?)\s*\}\}', a['list'])
            self.scopes.append({'var': a['as'], 'list': m.group(1)})
            assert 'hint-placeholder-count' in a
        if tag == 'sc-if':
            assert 'hint-placeholder-val' in a and re.fullmatch(r'\{\{\s*(.*?)\s*\}\}', a['value'])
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
            if tag == 'sc-for':
                self.scopes.pop()

    def handle_data(self, data):
        if self.stack and self.stack[-1] in ('script', 'style'):
            return
        self._holes(data)


def resolve(path, scopes, root):
    """возвращает список значений (по всем элементам циклов), либо бросает KeyError"""
    if path in ('true', 'false') or re.fullmatch(r'-?\d+(\.\d+)?', path):
        return [path]
    parts = path.split('.')
    for sc in reversed(scopes):
        if sc['var'] == parts[0]:
            outer = scopes[:scopes.index(sc)]
            lists = resolve(sc['list'], outer, root)
            out = []
            for lst in lists:
                assert isinstance(lst, list), (path, type(lst))
                for item in lst:
                    v = item
                    for p in parts[1:]:
                        if not isinstance(v, dict) or p not in v:
                            raise KeyError(path)
                        v = v[p]
                    out.append(v)
            return out
    v = root
    for p in parts:
        if not isinstance(v, dict) or p not in v:
            raise KeyError(path)
        v = v[p]
    return [v]


def build(which, check_vals=None):
    name, title, fn, logic, pack = BOARDS[which]
    inner = fn()
    js = build_logic(logic, pack)
    html_ = shell(name, title, inner, js)
    tpl = html_[html_.index('<x-dc>'):html_.index('</x-dc>') + len('</x-dc>')]
    c = Chk(); c.feed(tpl)
    assert not c.err and not c.stack, (name, c.err[:5], c.stack[:5])
    if check_vals is not None:
        bad = []
        for path, scopes in c.holes:
            try:
                vals = resolve(path, scopes, check_vals)
                for v in vals:
                    if v is None or isinstance(v, (dict, list)) and path.split('.')[-1] not in ('options', 'days'):
                        if not (isinstance(v, list)):
                            bad.append((path, 'null/obj'))
            except KeyError:
                bad.append((path, 'missing'))
        assert not bad, (name, sorted(set(bad))[:20])
        print(name, 'holes ok:', len(c.holes))
    return name, html_, js


if __name__ == '__main__':
    mode, which = sys.argv[1], sys.argv[2]
    if mode == 'test':
        name, html_, js = build(which)
        stub = ('class DCLogic { constructor(p) { this.props = p || {}; this.state = undefined; }\n'
                ' setState(p) { this.state = Object.assign({}, this.state || {}, typeof p === "function" ? p(this.state || {}) : p); } forceUpdate() {} }\n')
        open(os.path.join(TEST, which + '.js'), 'w', encoding='utf-8').write(stub + js + '\nmodule.exports = Component;\n')
        print('test js', which, len(js))
    elif mode == 'write':
        vals = json.load(open(os.path.join(TEST, which + '.vals.json'), encoding='utf-8'))
        name, html_, js = build(which, vals)
        open(os.path.join(OUT, name), 'w', encoding='utf-8').write(html_)
        print(name, len(html_.encode('utf-8')), 'bytes')
