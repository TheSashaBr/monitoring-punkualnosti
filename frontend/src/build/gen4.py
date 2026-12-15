# Простой вид: единый HTML, три вкладки, ползунок темы, меньше блоков и простые слова
import sys, os, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen as G
import gen3 as G3
import railbuild as RB
from html.parser import HTMLParser

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'punktualnost-dashboard.html')


def ic(m):
    return G.icon(m.group(1), int(m.group(2))).replace('<svg ', '<svg class="ic" ', 1)


def icons(s):
    return re.sub(r'\[\[ic:([a-z0-9-]+):(\d+)\]\]', ic, s)


def dd(key, label, icon='', width=280, search=False):
    s = ('<div class="ddwrap"><button type="button" class="btn" aria-expanded="{{ K.exp }}" onClick="{{ K.toggle }}" style="border-color:{{ K.border }}">' + icon +
         '<span class="k">' + label + '</span><span class="v">{{ K.value }}</span>[[ic:chevron-down:14]]</button>'
         '<sc-if value="{{ K.open }}"><div class="pop" data-sk="pop" style="width:%dpx">' % width)
    if search:
        s += ('<div class="search"><input type="text" value="{{ K.q }}" onChange="{{ K.onQ }}" autoFocus="{{ true }}" aria-label="Поиск станции" placeholder="Начните вводить название"></div>')
    s += ('<sc-for list="{{ K.options }}" as="o"><button type="button" class="opt" onClick="{{ o.pick }}" style="background:{{ o.bg }}; font-weight:{{ o.fw }}">'
          '<span>{{ o.label }}</span><span class="h">{{ o.hint }}</span></button></sc-for>')
    if search:
        s += '<sc-if value="{{ K.hasMore }}"><div class="more">{{ K.more }}</div></sc-if>'
    return (s + '</div></sc-if></div>').replace('K.', key + '.')


def seg(keys):
    return '<div class="seg" role="group">' + ''.join(
        '<button type="button" aria-pressed="{{ %s.pressed }}" onClick="{{ %s.pick }}" style="background:{{ %s.bg }}; color:{{ %s.color }}; font-weight:{{ %s.fw }}">{{ %s.label }}</button>' % ((k,) * 6) for k in keys) + '</div>'


BACKDROP = '<sc-if value="{{ anyOpen }}"><button type="button" class="backdrop" aria-label="Закрыть список" onClick="{{ closeAll }}"></button></sc-if>'
PAGER = ('<span class="pager"><span>{{ pageLabel }}</span>'
         '<button type="button" class="btn icon sm" aria-label="Предыдущая страница" onClick="{{ prevPage }}" style="opacity:{{ prevPageOp }}">[[ic:chevron-left:16]]</button>'
         '<button type="button" class="btn icon sm" aria-label="Следующая страница" onClick="{{ nextPage }}" style="opacity:{{ nextPageOp }}">[[ic:chevron-right:16]]</button></span>')
def chips(key='chips'):
    return ('<sc-for list="{{ %s }}" as="c"><button type="button" class="fchip" onClick="{{ c.clear }}" title="Убрать фильтр"><span>{{ c.label }}</span>[[ic:x:14]]</button></sc-for>' % key)


VIEW = '<div class="viewsw" role="group" aria-label="Сколько показывать">' + seg(['viewA', 'viewB']) + '</div>'
LEG3 = '<div class="legend"><span><i class="sq crit"></i>сильное опоздание</span><span><i class="sq minor"></i>небольшое</span><span><i class="sq cancel"></i>отмена</span></div>'
HLEG2 = ''.join('<span><i class="hsw" style="background:var(--h%d)"></i>%s</span>' % (i, t) for i, t in enumerate(['до 15%', '15–25', '25–35', '35–45', '45–55', '55–70', 'от 70%']))
WHGRID = ('<div class="wh" role="img" aria-label="Доля рейсов не вовремя по дням недели и часам"><span></span><sc-for list="{{ whHours }}" as="h"><span class="whh">{{ h.label }}</span></sc-for><span class="whh r">вовремя</span>'
          '<sc-for list="{{ whRows }}" as="r"><span class="wl">{{ r.label }}</span><sc-for list="{{ r.cells }}" as="c"><span class="wc" data-tip="{{ c.tip }}" style="background:{{ c.bg }}"></span></sc-for>'
          '<span class="wp" data-tip="{{ r.tip }}">{{ r.pct }}</span></sc-for></div>'
          '<div class="legend hl"><span class="mut">не вовремя:</span>' + HLEG2 + '</div><p class="note">{{ whNote }}</p>')


def simple(t):
    return '<sc-if value="{{ isSimple }}">' + t + '</sc-if>'


def detail(t):
    return '<sc-if value="{{ isDetail }}">' + t + '</sc-if>'


def status(v, ok=False):
    s = ('<sc-if value="{{ V.isCrit }}"><span class="chip crit">[[ic:octagon-alert:14]]{{ V.delay }}</span></sc-if>'
         '<sc-if value="{{ V.isMinor }}"><span class="chip minor">[[ic:triangle-alert:14]]{{ V.delay }}</span></sc-if>'
         '<sc-if value="{{ V.isCancel }}"><span class="chip cancel">[[ic:ban:14]]{{ V.cancelLabel }}</span></sc-if>')
    s += ('<sc-if value="{{ V.isOk }}"><span class="okk">[[ic:check:14]]Без учтённого опоздания</span></sc-if>' if ok else
          '<sc-if value="{{ V.isReg }}"><span class="chip cancel">[[ic:info:14]]Отклонение</span></sc-if>')
    return s.replace('V.', v + '.')


HEAD = '''<header class="top">
<div class="brand">[[ic:train-front:22]]<span>Мониторинг пунктуальности</span></div>
<nav class="tabs" aria-label="Разделы">
<button type="button" class="tab {{ tabMain.cls }}" aria-pressed="{{ tabMain.cur }}" onClick="{{ tabMain.pick }}">[[ic:clock-3:20]]<span class="tt"><b>За день</b><small>Сводка за дату</small></span></button>
<button type="button" class="tab {{ tabRoad.cls }}" aria-pressed="{{ tabRoad.cur }}" onClick="{{ tabRoad.pick }}">[[ic:route:20]]<span class="tt"><b>По дороге</b><small>Итоги по неделям</small></span></button>
<button type="button" class="tab {{ tabAnalyst.cls }}" aria-pressed="{{ tabAnalyst.cur }}" onClick="{{ tabAnalyst.pick }}">[[ic:arrow-left-right:20]]<span class="tt"><b>Сравнение</b><small>Два месяца</small></span></button>
</nav>
<div class="hacts"><button type="button" class="hbtn" onClick="{{ openAsk }}" aria-label="Найти: запрос словами" title="Запрос словами — клавиша /">[[ic:search:17]]<span>Найти</span></button><button type="button" class="hbtn" onClick="{{ openReport }}" aria-label="Отчёт по текущему экрану" title="Готовый отчёт по текущему экрану">[[ic:file-text:17]]<span>Отчёт</span></button>
<button type="button" class="theme" role="switch" aria-checked="{{ themeChecked }}" aria-label="Тёмная тема" title="Тёмная или светлая тема" onClick="{{ toggleTheme }}"><span class="thumb"></span><span class="ico moon">[[ic:moon:17]]</span><span class="ico sun">[[ic:sun:17]]</span></button></div>
</header>'''

YEARS = ('<div class="calyears" role="group" aria-label="Год"><sc-for list="{{ K.years }}" as="y">'
         '<button type="button" class="yrc" onClick="{{ y.pick }}" style="background:{{ y.bg }}; font-weight:{{ y.fw }}">{{ y.label }}</button></sc-for></div>')


def cal(label, note):
    return ('<div class="ddwrap"><button type="button" class="btn" aria-expanded="{{ ddDate.exp }}" onClick="{{ ddDate.toggle }}">[[ic:calendar:16]]<span class="v">' + label + '</span>[[ic:chevron-down:14]]</button>'
            '<sc-if value="{{ ddDate.open }}"><div class="pop cal">' + YEARS.replace('K.', 'ddDate.') +
            '<div class="calhead"><button type="button" class="btn icon sm" aria-label="Предыдущий месяц" onClick="{{ ddDate.prevM }}" style="visibility:{{ ddDate.prevVis }}">[[ic:chevron-left:16]]</button>'
            '<strong>{{ ddDate.month }}</strong>'
            '<button type="button" class="btn icon sm" aria-label="Следующий месяц" onClick="{{ ddDate.nextM }}" style="visibility:{{ ddDate.nextVis }}">[[ic:chevron-right:16]]</button></div>'
            '<div class="calgrid wd"><span>пн</span><span>вт</span><span>ср</span><span>чт</span><span>пт</span><span>сб</span><span>вс</span></div>'
            '<div class="calgrid"><sc-for list="{{ ddDate.days }}" as="d"><span style="visibility:{{ d.vis }}"><button type="button" class="day" onClick="{{ d.pick }}" style="background:{{ d.bg }}; color:{{ d.color }}; font-weight:{{ d.fw }}">{{ d.label }}</button></span></sc-for></div>'
            '<p class="calnote">' + note + '</p></div></sc-if></div>')


def mpick(key, aria):
    return ('<div class="ddwrap"><button type="button" class="btn" aria-label="' + aria + '" aria-expanded="{{ K.exp }}" onClick="{{ K.toggle }}">[[ic:calendar:16]]<span class="v">{{ K.value }}</span>[[ic:chevron-down:14]]</button>'
            '<sc-if value="{{ K.open }}"><div class="pop cal">' + YEARS +
            '<div class="mgrid" role="group" aria-label="Месяц"><sc-for list="{{ K.months }}" as="m"><button type="button" class="day mo" onClick="{{ m.pick }}" style="background:{{ m.bg }}; color:{{ m.color }}; font-weight:{{ m.fw }}">{{ m.label }}</button></sc-for></div>'
            '<p class="calnote">Сначала год, затем месяц. Месяцы в архиве: {{ rangeMonths }}.</p></div></sc-if></div>').replace('K.', key + '.')


CAL = cal('{{ dateHuman }}', 'Даты в архиве: {{ rangeDays }}.')
WEEKNAV = ('<button type="button" class="btn icon" aria-label="На неделю раньше" onClick="{{ prevWeek }}" style="opacity:{{ prevWeekOp }}">[[ic:chevron-left:18]]</button>' +
           cal('{{ periodBtn }}', 'Выберите любой день — период закончится воскресеньем этой недели. Даты в архиве: {{ rangeDays }}.') +
           '<button type="button" class="btn icon" aria-label="На неделю позже" onClick="{{ nextWeek }}" style="opacity:{{ nextWeekOp }}">[[ic:chevron-right:18]]</button>')

RESET = '<sc-if value="{{ hasFilters }}"><button type="button" class="btn ghost" onClick="{{ reset }}">[[ic:rotate-ccw:16]]Сбросить</button></sc-if>'

ATT = '''<section class="card att"><div class="atth"><h2>Требует внимания</h2><span class="mut">{{ attSub }}</span></div>
<sc-if value="{{ hasAtt }}"><div class="attl"><sc-for list="{{ attention }}" as="a"><button type="button" class="atti" data-tip="{{ a.tip }}" onClick="{{ a.pick }}"><i class="{{ a.dot }}"></i><span class="at"><span class="am">{{ a.main }}</span><span class="au">{{ a.usual }}</span></span></button></sc-for></div></sc-if>
<sc-if value="{{ noAtt }}"><p class="attok">[[ic:circle-check:16]]<span>{{ attNote }}</span></p></sc-if></section>
'''

MAIN_S = '''<div class="rowf">
<section class="card" style="flex:6 1 460px">
<header class="split"><div><h2>Где были опоздания и отмены</h2><p>Каждая точка — станция. Нажмите на карту, чтобы увеличить её.</p></div><button type="button" class="btn sm2" onClick="{{ openMap }}">[[ic:maximize-2:15]]Увеличить</button></header>
<div class="mapbox"><svg viewBox="0 0 600 247" preserveAspectRatio="none" role="img" aria-label="Карта станций с опозданиями и отменами за выбранный день">
<path d="{{ map.pNone }}" class="m-none"></path><path d="{{ map.pOk }}" class="m-none"></path><path d="{{ map.pCancel }}" class="m-cancel"></path><path d="{{ map.pMinor }}" class="m-minor"></path><path d="{{ map.pCrit }}" class="m-crit"></path></svg>
<sc-for list="{{ map.labels }}" as="l"><span class="maplbl" style="left:{{ l.left }}; top:{{ l.top }}; transform:{{ l.tf }}">{{ l.name }}</span></sc-for>
<button type="button" class="mapzoom" aria-label="Увеличить карту" onClick="{{ openMap }}"></button></div>
<div class="legend"><span><i class="dot crit"></i>сильное опоздание, больше {{ hiMin }} мин: {{ map.cCrit }}</span><span><i class="dot minor"></i>небольшое, {{ lg.minor }}: {{ map.cMinor }}</span><span><i class="dot cancel"></i>только отмены: {{ map.cCancel }}</span></div>
</section>
<section class="card" style="flex:4 1 320px">
<header><h2>Дороги с самой низкой пунктуальностью</h2><p>В начале списка — дороги, где меньше всего рейсов отмечено как прошедшие вовремя. Выберите дорогу, чтобы посмотреть её рейсы.</p></header>
<div class="{{ roadsCls }}" data-sk="roads"><sc-for list="{{ roadsV }}" as="r"><button type="button" class="row" onClick="{{ r.pick }}" title="{{ r.tip }}" style="background:{{ r.bg }}; font-weight:{{ r.fw }}"><span class="nm">{{ r.name }}</span><span class="track"><span class="fill" style="width:{{ r.w }}"></span></span><span class="num">{{ r.pct }}</span></button></sc-for></div>
<sc-if value="{{ roadsHasMore }}"><button type="button" class="link" onClick="{{ toggleRoads }}">{{ roadsMore }}</button></sc-if>
</section>
</div>
<div class="rowf">
<section class="card" style="flex:7 1 520px">
<header class="split"><div><h2>Какие поезда опоздали или отменены</h2><p>Красный — опоздание больше {{ hiMin }} минут, жёлтый — {{ lg.minor }}.</p></div><div class="tools">''' + seg(['tabA', 'tabB', 'tabC']) + PAGER + '''</div></header>
<div class="tscroll" data-sk="trips"><div class="tbl t-main" role="table" aria-label="Поезда с опозданием или отменой">
<div class="tr th" role="row"><span>Что случилось</span><span>Поезд</span><span>Станция</span><span>По расписанию</span><span>Фактически</span><span>Причина</span></div>
<sc-for list="{{ trips }}" as="t"><div class="tr" role="row" style="background:{{ t.bg }}"><span>''' + status('t') + '''</span><span class="b">{{ t.train }}</span><span>{{ t.station }} <em>{{ t.road }}</em></span><span title="{{ t.event }}">{{ t.plan }}</span><span>{{ t.fact }}</span><span title="{{ t.causeFull }}" style="color:{{ t.causeColor }}">{{ t.cause }}</span></div></sc-for>
<sc-if value="{{ noTrips }}"><p class="empty">По выбранным условиям таких поездов нет.</p></sc-if>
</div></div>
</section>
<section class="card" style="flex:3 1 280px">
<header><h2>Какие причины указали диспетчеры</h2><p>Число рядом с причиной показывает, сколько раз её указали.</p></header>
<div class="list"><sc-for list="{{ causes }}" as="c"><button type="button" class="row c3" onClick="{{ c.pick }}" title="{{ c.full }}" style="background:{{ c.bg }}; font-weight:{{ c.fw }}"><span class="nm">{{ c.name }}</span><span class="track"><span class="fill mute" style="width:{{ c.w }}"></span></span><span class="num">{{ c.n }}</span></button></sc-for></div>
<sc-if value="{{ noCauses }}"><p class="empty">За этот день причин не записано.</p></sc-if>
<sc-if value="{{ hasCauseNote }}"><p class="note">{{ causeNote }}</p></sc-if>
</section>
</div>'''

MAIN_D = '''<div class="rowf">
<section class="card" style="flex:1 1 380px">
<header><h2>В какие часы были сбои</h2><p>Опоздания и отмены по часам расписания.</p></header>
<div class="bars" role="img" aria-label="Опоздания и отмены по часам суток"><sc-for list="{{ hours }}" as="h"><span class="bcol" data-tip="{{ h.tip }}"><b>{{ h.top }}</b><i class="s-crit" style="height:{{ h.hC }}; display:{{ h.dC }}"></i><i class="s-minor" style="height:{{ h.hM }}; display:{{ h.dM }}"></i><i class="s-cancel" style="height:{{ h.hX }}; display:{{ h.dX }}"></i></span></sc-for></div>
<div class="bax"><sc-for list="{{ hours }}" as="h"><span>{{ h.label }}</span></sc-for></div>
''' + LEG3 + '''
<p class="note">{{ hoursNote }}</p>
</section>
<section class="card" style="flex:1 1 380px">
<header><h2>Последние 14 дней</h2><p>Доля рейсов вовремя, %. Нажмите на день, чтобы открыть его.</p></header>
<div class="chart"><div class="plot sm">
<sc-for list="{{ trend.ticks }}" as="t"><div class="tick" style="top:{{ t.top }}"><span>{{ t.label }}</span></div></sc-for>
<svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Доля рейсов вовремя за 14 дней"><path d="{{ trend.band }}" class="nband"></path><polyline points="{{ trend.pts }}" class="l-road thin"></polyline></svg>
<sc-for list="{{ trend.days }}" as="d"><button type="button" class="strip" data-tip="{{ d.tip }}" aria-label="{{ d.tip }}" onClick="{{ d.pick }}" style="left:{{ d.sl }}; width:{{ d.sw }}"><span class="{{ d.cls }}" style="top:{{ d.top }}; display:{{ d.dd }}"></span></button></sc-for>
</div>
<div class="xax sm"><sc-for list="{{ trend.xl }}" as="x"><span class="wk" style="left:{{ x.left }}">{{ x.label }}</span></sc-for></div></div>
<div class="legend"><span><i class="ln"></i>доля вовремя</span><span><i class="bsw"></i>обычно в этот день недели</span></div>
<p class="note">{{ trendNote }}</p>
</section>
<section class="card" style="flex:1 1 380px">
<header><h2>Станции, где сбоев больше всего</h2><p>Нажмите на станцию, чтобы оставить только её.</p></header>
<div class="list"><sc-for list="{{ stations }}" as="s"><button type="button" class="row c3s" onClick="{{ s.pick }}" data-tip="{{ s.tip }}" style="background:{{ s.bg }}; font-weight:{{ s.fw }}"><span class="nm">{{ s.name }} <em>{{ s.road }}</em></span><span class="stack"><i class="s-crit" style="width:{{ s.wC }}; display:{{ s.dC }}"></i><i class="s-minor" style="width:{{ s.wM }}; display:{{ s.dM }}"></i><i class="s-cancel" style="width:{{ s.wX }}; display:{{ s.dX }}"></i></span><span class="num">{{ s.total }}</span></button></sc-for></div>
<sc-if value="{{ noStations }}"><p class="empty">Сбоев по выбранным условиям нет.</p></sc-if>
''' + LEG3 + '''
</section>
</div>
<div class="rowf">
<section class="card" style="flex:1 1 380px">
<header><h2>Насколько опаздывали</h2><p>{{ ladderSub }}</p></header>
<div class="list"><sc-for list="{{ ladder }}" as="l"><div class="row c4n" data-tip="{{ l.tip }}"><span class="nm">{{ l.name }}</span><span class="track"><span class="fill" style="width:{{ l.w }}; background:{{ l.color }}"></span></span><span class="num">{{ l.n }}</span><span class="avg mut">{{ l.pct }}</span></div></sc-for></div>
<p class="note" data-tip="{{ sevTip }}">{{ ladderNote }}</p>
</section>
<section class="card" style="flex:1 1 380px">
<header><h2>Пунктуальность по типам поездов</h2><p>Доля рейсов вовремя. Выберите тип поезда, чтобы посмотреть его рейсы.</p></header>
<div class="list"><sc-for list="{{ types }}" as="c"><button type="button" class="row c4t" onClick="{{ c.pick }}" data-tip="{{ c.tip }}" style="background:{{ c.bg }}; font-weight:{{ c.fw }}"><span class="nm">{{ c.name }}</span><span class="track"><span class="fill" style="width:{{ c.w }}"></span></span><span class="num">{{ c.pct }}</span><span class="avg mut">{{ c.sub }}</span></button></sc-for></div>
<h3>Отправление и прибытие</h3>
<div class="list"><sc-for list="{{ kinds }}" as="c"><div class="row c4t" data-tip="{{ c.tip }}"><span class="nm">{{ c.name }}</span><span class="track"><span class="fill" style="width:{{ c.w }}"></span></span><span class="num">{{ c.pct }}</span><span class="avg mut">{{ c.sub }}</span></div></sc-for></div>
</section>
<section class="card" style="flex:1 1 380px">
<header><h2>Перевозчики за день</h2><p>Выберите перевозчика, чтобы посмотреть его рейсы. Рядом с названием указана доля рейсов вовремя.</p></header>
<div class="list"><sc-for list="{{ coDay }}" as="c"><button type="button" class="row c4k" onClick="{{ c.pick }}" data-tip="{{ c.tip }}" style="background:{{ c.bg }}; font-weight:{{ c.fw }}"><span class="nm">{{ c.name }}</span><span class="track"><span class="fill" style="width:{{ c.w }}"></span></span><span class="num">{{ c.pct }}</span><span class="avg mut">{{ c.sub }}</span></button></sc-for></div>
<sc-if value="{{ noCoDay }}"><p class="empty">По выбранным условиям рейсов нет.</p></sc-if>
</section>
</div>'''

MODAL = '''<sc-if value="{{ mapOpen }}"><div class="modal" role="dialog" aria-modal="true" aria-label="Карта станций">
<button type="button" class="modal-bg" aria-label="Закрыть карту" onClick="{{ closeMap }}"></button>
<div class="modal-box">
<header class="split"><div><h2>Где были опоздания и отмены: {{ dateHuman }}</h2><p>Наведите на цветную точку, чтобы увидеть станцию. Нажмите — и останутся только её поезда.</p></div>
<button type="button" class="btn" autoFocus="{{ true }}" onClick="{{ closeMap }}">[[ic:x:16]]Закрыть</button></header>
<div class="mapscroll"><div class="mapbox big"><svg viewBox="0 0 600 247" preserveAspectRatio="none" aria-hidden="true"><path d="{{ map.pNoneB }}" class="m-none"></path><path d="{{ map.pOkB }}" class="m-none"></path></svg>
<sc-for list="{{ map.bigPts }}" as="p"><button type="button" class="mpt {{ p.cls }}" data-tip="{{ p.tip }}" aria-label="{{ p.tip }}" onClick="{{ p.pick }}" style="left:{{ p.left }}; top:{{ p.top }}"></button></sc-for>
<sc-for list="{{ map.bigLabels }}" as="l"><span class="maplbl" style="left:{{ l.left }}; top:{{ l.top }}; transform:{{ l.tf }}">{{ l.name }}</span></sc-for></div></div>
<div class="legend"><span><i class="dot crit"></i>сильное опоздание, больше {{ hiMin }} мин: {{ map.cCrit }}</span><span><i class="dot minor"></i>небольшое, {{ lg.minor }}: {{ map.cMinor }}</span><span><i class="dot cancel"></i>только отмены: {{ map.cCancel }}</span><span><i class="dot none"></i>станция без сбоев</span></div>
</div></div></sc-if>'''

MAIN = BACKDROP + '''<div class="controls" role="group" aria-label="Что показать">
<button type="button" class="btn icon" aria-label="Предыдущий день" onClick="{{ prevDay }}" style="opacity:{{ prevDayOp }}">[[ic:chevron-left:18]]</button>
''' + CAL + '''
<button type="button" class="btn icon" aria-label="Следующий день" onClick="{{ nextDay }}" style="opacity:{{ nextDayOp }}">[[ic:chevron-right:18]]</button>
''' + dd('ddRoad', 'Дорога', '', 260) + dd('ddSt', 'Станция', '', 300, search=True) + dd('ddCause', 'Причина', '', 290) + detail(dd('ddType', 'Поезда', '', 230) + dd('ddCo', 'Перевозчик', '', 320) + chips('chipsD')) + simple(chips()) + RESET + VIEW + '''
</div>
<main>
<section class="summary">
<div class="say"><p class="lead">{{ say.lead }}</p><p class="sub">{{ say.sub }}</p></div>
<div class="tiles">
<div class="tile"><div class="t-l">Вовремя</div><div class="t-v">{{ ti.ot }}<small>%</small></div><div class="t-s">По журналу: рейс выполнен, причина отклонения не указана. Сюда входят и опоздания без записанной причины.</div><div class="t-s">{{ ti.otSub }}</div><div class="t-c">{{ ti.otCmp }}</div><sc-if value="{{ isDetail }}"><sc-if value="{{ ti.hasOtX }}"><div class="t-x" data-tip="{{ ti.otXTip }}">{{ ti.otX }}</div></sc-if></sc-if></div>
<div class="tile"><div class="t-l">Отменено</div><div class="t-v">{{ ti.canc }}<small>%</small></div><div class="t-s">{{ ti.cancSub }}</div><div class="t-c">{{ ti.cancCmp }}</div><sc-if value="{{ isDetail }}"><sc-if value="{{ ti.hasCancX }}"><div class="t-x" data-tip="{{ ti.cancXTip }}">{{ ti.cancX }}</div></sc-if></sc-if></div>
<div class="tile"><div class="t-l">Опоздания по времени</div><div class="t-v">{{ ti.late }}</div><div class="t-s"><span class="nw"><i class="dot crit"></i>сильно: {{ ti.crit }}</span> <span class="nw"><i class="dot minor"></i>немного: {{ ti.minor }}</span></div><div class="t-c">{{ ti.lateCmp }}</div></div>
</div>
</section>
''' + ATT + simple(MAIN_S) + detail(MAIN_D) + '''
</main><footer class="foot"><span>{{ dataLine }}</span><button type="button" class="link" onClick="{{ openMethod }}">[[ic:info:15]]Как считаются показатели</button></footer>''' + MODAL

ROAD_S = '''<div class="rowf">
<section class="card" style="flex:6 1 460px">
<header class="split"><div><h2>Пунктуальность по неделям</h2><p>Доля рейсов вовремя, в процентах. {{ periodLabel }}.</p></div>
<div class="legend inl"><span><i class="ln road"></i>{{ roadName }}</span><span><i class="ln net"></i>все дороги в среднем</span><sc-if value="{{ line.hasBand }}"><span><i class="bsw"></i>прошлые годы</span></sc-if></div></header>
<div class="chart"><div class="plot">
<sc-for list="{{ line.ticks }}" as="t"><div class="tick" style="top:{{ t.top }}"><span>{{ t.label }}</span></div></sc-for>
<svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Доля рейсов вовремя по неделям: выбранная дорога и сеть"><path d="{{ line.band }}" class="nband"></path><polyline points="{{ line.net }}" class="l-net"></polyline><polyline points="{{ line.road }}" class="l-road"></polyline></svg>
<sc-for list="{{ line.dots }}" as="d"><span class="pt" data-tip="{{ d.tip }}" style="left:{{ d.left }}; top:{{ d.top }}"></span></sc-for>
<span class="minlbl" style="display:{{ line.minShow }}; left:{{ line.minLeft }}; top:{{ line.minTop }}">{{ line.minVal }}</span>
<span class="endlbl b" style="left:{{ line.endLeft }}; top:{{ line.roadTop }}">{{ roadName }} {{ line.roadVal }}</span>
<span class="endlbl" style="left:{{ line.endLeft }}; top:{{ line.netTop }}">В среднем {{ line.netVal }}</span>
</div>
<div class="xax"><sc-for list="{{ line.bars }}" as="b"><span class="wk" style="left:{{ b.left }}">{{ b.week }}</span></sc-for><span class="wkcap">начало недели</span></div>
</div>
<p class="note">{{ line.bandNote }}</p>
</section>
<section class="card" style="flex:4 1 320px">
<header><h2>Место среди дорог</h2><p>Все дороги по доле рейсов вовремя. Нажмите, чтобы выбрать другую.</p></header>
<div class="list tight"><sc-for list="{{ rankV }}" as="r"><button type="button" class="row" onClick="{{ r.pick }}" title="{{ r.tip }}" style="background:{{ r.bg }}; font-weight:{{ r.fw }}"><span class="nm">{{ r.label }}</span><span class="track"><span class="fill" style="width:{{ r.w }}; background:{{ r.fill }}"></span></span><span class="num">{{ r.pct }}</span></button></sc-for></div>
</section>
</div>
<div class="rowf">
<section class="card" style="flex:5 1 380px">
<header><h2>Почему опаздывали</h2><p>Для каждой причины указаны число случаев и среднее опоздание в минутах. Нажмите на причину, чтобы выбрать её.</p></header>
<div class="list"><sc-for list="{{ causesV }}" as="c"><button type="button" class="row c4" onClick="{{ c.pick }}" title="{{ c.full }}" style="background:{{ c.bg }}; font-weight:{{ c.fw }}"><span class="nm">{{ c.name }}</span><span class="track"><span class="fill mute" style="width:{{ c.w }}"></span></span><span class="num wide">{{ c.times }}</span><span class="avg"><sc-if value="{{ c.isCrit }}"><span class="chip crit">{{ c.avg }} мин</span></sc-if><sc-if value="{{ c.isMinor }}"><span class="chip minor">{{ c.avg }} мин</span></sc-if><sc-if value="{{ c.isPlain }}">{{ c.avg }} мин</sc-if></span></button></sc-for></div>
<sc-if value="{{ noCauses }}"><p class="empty">За этот период причин не записано.</p></sc-if>
</section>
<section class="card" style="flex:5 1 380px">
<header><h2>Перевозчики на дороге</h2><p>У каждой компании показаны две доли: сколько рейсов прошло вовремя и сколько отменили. Выберите компанию, чтобы посмотреть её рейсы.</p></header>
<div class="list"><sc-for list="{{ carriersV }}" as="c"><button type="button" class="row c4b" onClick="{{ c.pick }}" title="{{ c.tip }}" style="background:{{ c.bg }}; font-weight:{{ c.fw }}"><span class="nm">{{ c.name }}</span><span class="track"><span class="fill" style="width:{{ c.w }}"></span></span><span class="num">{{ c.pct }}</span><span class="avg mut">{{ c.canc }}</span></button></sc-for></div>
</section>
</div>'''

ROAD_D = '''<div class="rowf">
<section class="card" style="flex:1 1 380px">
<header><h2>Опоздания по неделям</h2><p>Сколько раз поезда опоздали. Подпись — начало недели.</p></header>
<div class="bars wide" role="img" aria-label="Число опозданий по неделям"><sc-for list="{{ wbars }}" as="b"><span class="bcol" data-tip="{{ b.tip }}"><b>{{ b.top }}</b><i class="s-crit" style="height:{{ b.hC }}; display:{{ b.dC }}"></i><i class="s-minor" style="height:{{ b.hM }}; display:{{ b.dM }}"></i></span></sc-for></div>
<div class="bax"><sc-for list="{{ wbars }}" as="b"><span>{{ b.week }}</span></sc-for></div>
<div class="legend"><span><i class="sq crit"></i>сильное, больше {{ raw.hi }} мин</span><span><i class="sq minor"></i>небольшое, {{ lg.minor }}</span></div>
<p class="note" data-tip="{{ sevTip }}">{{ wbarsNote }}</p>
</section>
<section class="card" style="flex:1 1 380px">
<header><h2>В какие часы и дни чаще сбои</h2><p>Строки — дни недели, столбцы — часы. Чем ярче ячейка, тем выше доля рейсов со сбоями.</p></header>
''' + WHGRID + '''
</section>
<section class="card" style="flex:1 1 380px">
<header><h2>Какие группы причин встречались чаще</h2><p>Группы причин. Полоса — дорога, черта — все дороги в среднем.</p></header>
<div class="list"><sc-for list="{{ groups }}" as="g"><div class="row c4g" data-tip="{{ g.tip }}"><span class="nm">{{ g.name }}</span><span class="track mk"><span class="fill" style="width:{{ g.w }}"></span><span class="mark" style="left:{{ g.mark }}; display:{{ g.markShow }}"></span></span><span class="num">{{ g.pct }}</span><span class="avg mut">{{ g.sub }}</span></div></sc-for></div>
<sc-if value="{{ noGroups }}"><p class="empty">За этот период причин не записано.</p></sc-if>
<p class="note">{{ groupsNote }}</p>
</section>
</div>
<div class="rowf">
<section class="card" style="flex:5 1 440px">
<header><h2>Причины по неделям</h2><p>Число в ячейке показывает, сколько раз за неделю указали эту причину. Нажмите на строку, чтобы выбрать причину.</p></header>
<div class="cwbox"><div class="cw" style="grid-template-columns:minmax(130px,36%) repeat({{ weeksN }},minmax(0,1fr)) 38px"><span></span><sc-for list="{{ cwHead }}" as="h"><span class="cwh">{{ h.label }}</span></sc-for><span class="cwh r">всего</span>
<sc-for list="{{ cwRows }}" as="r"><button type="button" class="cwn" onClick="{{ r.pick }}" title="{{ r.full }}" style="background:{{ r.bg }}; font-weight:{{ r.fw }}">{{ r.name }}</button><sc-for list="{{ r.cells }}" as="c"><span class="cwc" data-tip="{{ c.tip }}" style="background:{{ c.bg }}; color:{{ c.fg }}">{{ c.t }}</span></sc-for><span class="cwt">{{ r.total }}</span></sc-for></div></div>
<sc-if value="{{ noCw }}"><p class="empty">За этот период причин не записано.</p></sc-if>
</section>
<section class="card" style="flex:3 1 320px">
<header><h2>Отмены по месяцам</h2><p>Процент отмен за год. Столбик — дорога, черта — все дороги.</p></header>
<div class="mb" role="img" aria-label="Процент отменённых рейсов по месяцам"><sc-for list="{{ mticks }}" as="t"><div class="mtick" style="bottom:{{ t.bottom }}"><span>{{ t.label }}</span></div></sc-for>
<sc-for list="{{ monthly }}" as="m"><span class="mcol" data-tip="{{ m.tip }}" style="left:{{ m.left }}"><i style="height:{{ m.h }}"></i><u style="bottom:{{ m.nb }}; display:{{ m.dn }}"></u><b style="bottom:{{ m.lb }}">{{ m.val }}</b></span></sc-for></div>
<div class="mbx"><sc-for list="{{ monthly }}" as="m"><span style="left:{{ m.left }}">{{ m.label }}<br>{{ m.year }}</span></sc-for></div>
</section>
<section class="card" style="flex:4 1 330px">
<header><div class="split"><h2>Кто опаздывал чаще</h2><div class="tools">''' + seg(['whoA', 'whoB']) + '''</div></div><p>{{ whoSub }}</p></header>
<sc-if value="{{ isTrains }}"><div class="list"><sc-for list="{{ trains }}" as="t"><div class="row c3t" data-tip="{{ t.tip }}"><span class="nm">{{ t.name }} <em>{{ t.kind }}</em></span><span class="stack"><i class="s-crit" style="width:{{ t.wC }}; display:{{ t.dC }}"></i><i class="s-minor" style="width:{{ t.wM }}; display:{{ t.dM }}"></i></span><span class="num wide">{{ t.total }}</span></div></sc-for></div>
<sc-if value="{{ noTrains }}"><p class="empty">За этот период опозданий нет.</p></sc-if></sc-if>
<sc-if value="{{ isStations }}"><div class="list"><sc-for list="{{ stations }}" as="s"><div class="row c3s" data-tip="{{ s.tip }}"><span class="nm">{{ s.name }}</span><span class="stack"><i class="s-crit" style="width:{{ s.wC }}; display:{{ s.dC }}"></i><i class="s-minor" style="width:{{ s.wM }}; display:{{ s.dM }}"></i></span><span class="num">{{ s.total }}</span></div></sc-for></div>
<sc-if value="{{ noStations }}"><p class="empty">На станциях дороги рейсов нет.</p></sc-if></sc-if>
</section>
</div>'''

ROAD = BACKDROP + '''<div class="controls" role="group" aria-label="Что показать">
''' + dd('ddRoad', 'Дорога', '', 260) + '<span class="lbl">Период</span>' + seg(['w4', 'w8']) + WEEKNAV + detail(dd('ddCarrier', 'Перевозчик', '', 320) + dd('ddCause', 'Причина', '', 290) + dd('ddType', 'Поезда', '', 230) + RESET) + simple(chips()) + VIEW + '''
</div>
<main>
<section class="summary">
<div class="say"><p class="lead">{{ say.lead }}</p><p class="sub">{{ say.sub }}</p></div>
<div class="tiles">
<div class="tile"><div class="t-l">Вовремя</div><div class="t-v">{{ ti.ot }}<small>%</small></div><div class="t-s">По журналу: рейс выполнен, причина отклонения не указана. Сюда входят и опоздания без записанной причины.</div><div class="t-s">{{ ti.otSub }}</div><div class="t-c">{{ ti.otCmp }}</div><sc-if value="{{ isDetail }}"><sc-if value="{{ ti.hasOtX }}"><div class="t-x" data-tip="{{ ti.otXTip }}">{{ ti.otX }}</div></sc-if></sc-if></div>
<div class="tile"><div class="t-l">Место среди дорог</div><div class="t-v">{{ ti.rank }}</div><div class="t-s">{{ ti.rankSub }}</div><div class="t-c">{{ ti.rankCmp }}</div></div>
<div class="tile"><div class="t-l">Отменено</div><div class="t-v">{{ ti.canc }}<small>%</small></div><div class="t-s">{{ ti.cancSub }}</div><div class="t-c">{{ ti.cancCmp }}</div><sc-if value="{{ isDetail }}"><sc-if value="{{ ti.hasCancX }}"><div class="t-x" data-tip="{{ ti.cancXTip }}">{{ ti.cancX }}</div></sc-if></sc-if></div>
</div>
</section>
''' + simple(ROAD_S) + detail(ROAD_D) + '''
</main><footer class="foot"><span>{{ dataLine }}</span><button type="button" class="link" onClick="{{ openMethod }}">[[ic:info:15]]Как считаются показатели</button></footer>'''

MONTHS = ''.join('<span>%s</span>' % m for m in ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'])
HLEG = ''.join('<span><i class="hsw" style="background:var(--h%d)"></i>%s</span>' % (i, t) for i, t in enumerate(['до 5', '5–10', '10–20', '20–30', '30–45', '45–55', 'от 55']))

ANALYST_S = '''<div class="rowf">
<section class="card" style="flex:5 1 420px">
<header class="split"><div><h2>Что изменило общую долю рейсов вовремя</h2><p>Сравниваем {{ aShort }} с {{ bShort }}. Полоса вправо показывает вклад в рост показателя, влево — в его снижение. Нажмите на строку, чтобы увидеть рейсы.</p></div><div class="tools">''' + seg(['dimA', 'dimB', 'dimC']) + '''</div></header>
<div class="list"><sc-for list="{{ partsV }}" as="p"><button type="button" class="row cdiv" onClick="{{ p.pick }}" style="background:{{ p.bg }}; font-weight:{{ p.fw }}"><span class="nm" title="{{ p.name }}">{{ p.name }}</span><span class="dtrack"><span class="dfill" style="left:{{ p.left }}; width:{{ p.width }}; background:{{ p.color }}"></span></span><span class="num">{{ p.val }}</span></button></sc-for></div>
<sc-if value="{{ noParts }}"><p class="empty">Различий между месяцами нет.</p></sc-if>
<p class="note">Числа даны в процентных пунктах. Например, рост с 80% до 83% — это 3 процентных пункта.</p>
</section>
<section class="card" style="flex:5 1 420px">
<header><h2>Доля отмен по месяцам</h2><p>Чем ярче ячейка, тем выше доля отменённых рейсов в этом месяце. Рамкой отмечены два выбранных месяца.</p></header>
<div class="hmonths">''' + MONTHS + '''</div>
<div class="heat"><sc-for list="{{ years }}" as="y"><span class="hy" style="top:{{ y.top }}">{{ y.label }}</span></sc-for><sc-for list="{{ cells }}" as="c"><button type="button" class="hc" data-tip="{{ c.tip }}" onClick="{{ c.pick }}" style="left:{{ c.left }}; top:{{ c.top }}; background:{{ c.bg }}; color:{{ c.fg }}; outline:{{ c.outline }}; z-index:{{ c.z }}">{{ c.t }}</button></sc-for></div>
<div class="legend hl">''' + HLEG + '''</div>
</section>
</div>
<div class="rowf">
<section class="card" style="flex:1 1 100%">
<header class="split"><div><h2>{{ listTitle }}</h2><p>Красный — опоздание больше {{ raw.hi }} минут, жёлтый — {{ lg.minor }}.</p></div><div class="tools">''' + seg(['dA', 'dB', 'dC', 'dD']) + PAGER + '''</div></header>
<div class="tscroll" data-sk="drill"><div class="tbl t-drill" role="table" aria-label="Рейсы выбранного месяца">
<div class="tr th" role="row"><span>Что случилось</span><span>Дата</span><span>Поезд</span><span>Станция</span><span>Перевозчик</span><span>По расписанию</span><span>Фактически</span><span>Причина</span></div>
<sc-for list="{{ rows }}" as="t"><div class="tr" role="row" style="background:{{ t.bg }}"><span>''' + status('t', ok=True) + '''</span><span>{{ t.date }}</span><span class="b">{{ t.train }}</span><span>{{ t.station }}</span><span title="{{ t.company }}">{{ t.company }}</span><span><em>{{ t.kind }}</em> {{ t.plan }}</span><span>{{ t.fact }}</span><span title="{{ t.causeFull }}" style="color:{{ t.causeColor }}">{{ t.cause }}</span></div></sc-for>
<sc-if value="{{ noRows }}"><p class="empty">По выбранным условиям рейсов нет.</p></sc-if>
</div></div>
</section>
</div>'''

ANALYST_D = '''<div class="rowf">
<section class="card" style="flex:6 1 520px">
<header><h2>Как менялась доля рейсов вовремя за {{ yearsTxt }}</h2><p>По месяцам, в процентах: {{ yr.scope }}. Нажмите на график, чтобы выбрать месяц.</p></header>
<div class="chart"><div class="plot yr">
<sc-for list="{{ yr.ticks }}" as="t"><div class="tick" style="top:{{ t.top }}"><span>{{ t.label }}</span></div></sc-for>
<sc-for list="{{ yr.years }}" as="y"><i class="yline" style="left:{{ y.left }}"></i></sc-for>
<svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Доля рейсов вовремя по месяцам, {{ rangeYears }}"><polyline points="{{ yr.pts }}" class="l-yr"></polyline></svg>
<sc-for list="{{ yr.strips }}" as="d"><button type="button" class="strip" data-tip="{{ d.tip }}" aria-label="{{ d.tip }}" onClick="{{ d.pick }}" style="left:{{ d.sl }}; width:{{ d.sw }}"></button></sc-for>
<span class="pt hollow" style="left:{{ yr.b.left }}; top:{{ yr.b.top }}; display:{{ yr.b.show }}"></span><span class="pt" style="left:{{ yr.a.left }}; top:{{ yr.a.top }}; display:{{ yr.a.show }}"></span>
</div>
<div class="xax yr"><sc-for list="{{ yr.years }}" as="y"><span style="left:{{ y.left }}">{{ y.label }}</span></sc-for></div></div>
<div class="legend"><span><i class="dot a"></i>{{ yr.aLbl }}</span><span><i class="dot b"></i>{{ yr.bLbl }}</span></div>
<p class="note">{{ yr.note }}</p>
</section>
<section class="card" style="flex:5 1 420px">
<header class="split"><div><h2>Пунктуальность по дням месяца</h2><p>Доля рейсов вовремя по числам месяца, в процентах.</p></div><div class="legend inl"><span><i class="ln road"></i>{{ aShort }}</span><span><i class="ln net"></i>{{ bShort }}</span></div></header>
<div class="chart"><div class="plot yr">
<sc-for list="{{ daily.ticks }}" as="t"><div class="tick" style="top:{{ t.top }}"><span>{{ t.label }}</span></div></sc-for>
<svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Доля рейсов вовремя по дням двух месяцев"><polyline points="{{ daily.b }}" class="l-net"></polyline><polyline points="{{ daily.a }}" class="l-road thin"></polyline></svg>
<sc-for list="{{ daily.strips }}" as="d"><span class="strip" data-tip="{{ d.tip }}" style="left:{{ d.sl }}; width:{{ d.sw }}"></span></sc-for>
<span class="pt sm" style="left:{{ daily.wLeft }}; top:{{ daily.wTop }}; display:{{ daily.wShow }}"></span><span class="minlbl" style="left:{{ daily.wLeft }}; top:{{ daily.wTop }}; display:{{ daily.wShow }}">{{ daily.wLbl }}</span>
</div>
<div class="xax sm"><sc-for list="{{ daily.xl }}" as="x"><span class="wk" style="left:{{ x.left }}">{{ x.label }}</span></sc-for></div></div>
<p class="note">{{ daily.note }}</p>
</section>
</div>
<div class="rowf">
<section class="card" style="flex:1 1 380px">
<header><h2>Дороги: {{ aShort }} и {{ bShort }}</h2><p>Доля рейсов вовремя. Закрашенная точка — {{ aShort }}, пустая — {{ bShort }}. Нажмите, чтобы выбрать дорогу.</p></header>
<div class="list"><sc-for list="{{ roadsAB }}" as="r"><button type="button" class="row cab" onClick="{{ r.pick }}" data-tip="{{ r.tip }}" style="background:{{ r.bg }}; font-weight:{{ r.fw }}"><span class="nm">{{ r.name }}</span><span class="db"><i class="dseg" style="left:{{ r.sLeft }}; width:{{ r.sW }}; background:{{ r.color }}"></i><i class="dbb" style="left:{{ r.bLeft }}"></i><i class="da" style="left:{{ r.aLeft }}; background:{{ r.color }}"></i></span><span class="num">{{ r.aTxt }}</span><span class="avg mut">{{ r.dTxt }}</span></button></sc-for>
<div class="row cab axisrow"><span></span><span class="dbax"><sc-for list="{{ abTicks }}" as="t"><span style="left:{{ t.left }}">{{ t.label }}</span></sc-for></span><span></span><span></span></div></div>
<sc-if value="{{ noRoadsAB }}"><p class="empty">По выбранным условиям рейсов нет.</p></sc-if>
</section>
<div class="col" style="flex:2 1 640px">
<div class="rowf grow">
<section class="card" style="flex:1 1 300px">
<header><h2>В какие часы и дни чаще сбои: {{ aShort }}</h2><p>Строки — дни недели, столбцы — часы. Чем ярче ячейка, тем выше доля рейсов со сбоями.</p></header>
''' + WHGRID + '''
</section>
<section class="card" style="flex:1 1 300px">
<header><h2>Насколько опаздывали</h2><p>Рейсы без отмен. Полоса — {{ aShort }}, черта — {{ bShort }}.</p></header>
<div class="list"><sc-for list="{{ ladder2 }}" as="l"><div class="row c4l" data-tip="{{ l.tip }}"><span class="nm">{{ l.name }}</span><span class="track mk"><span class="fill" style="width:{{ l.w }}; background:{{ l.color }}"></span><span class="mark" style="left:{{ l.mark }}; display:{{ l.markShow }}"></span></span><span class="num">{{ l.pct }}</span><span class="avg mut">{{ l.sub }}</span></div></sc-for></div>
<p class="note" data-tip="{{ sevTip }}">{{ ladderNote2 }}</p>
</section>
</div>
<section class="card">
<header><h2>Насколько полны данные: {{ aShort }}</h2><p>Рейс считается прошедшим вовремя, если у него нет ни отмены, ни записанной причины. Поэтому опоздание без причины попадает во «вовремя».</p></header>
<div class="dqh"><sc-for list="{{ dq }}" as="d"><div class="dqi" data-tip="{{ d.tip }}"><div class="dn">{{ d.name }}</div><div class="dvl"><b>{{ d.a }}</b><em>{{ bShort }}: {{ d.b }}</em></div><small>{{ d.sub }}</small></div></sc-for></div>
</section>
</div>
</div>'''

ANALYST = BACKDROP + '''<div class="controls" role="group" aria-label="Что показать">
<span class="lbl">Сравнить</span>''' + mpick('ddA', 'Первый месяц') + '<span class="lbl">с</span>' + mpick('ddB', 'Второй месяц') + dd('ddRoad', 'Дорога', '', 260) + detail(dd('ddCarrier', 'Перевозчик', '', 320) + dd('ddCause', 'Причина', '', 290) + chips()) + simple(chips('chipsS')) + '''
<sc-if value="{{ hasFilters2 }}"><button type="button" class="btn ghost" onClick="{{ reset2 }}">[[ic:rotate-ccw:16]]Сбросить</button></sc-if>''' + VIEW + '''
</div>
<main>
<section class="summary">
<div class="say"><p class="lead">{{ say.lead }}</p><p class="sub">{{ say.sub }}</p></div>
<div class="tiles">
<div class="tile"><div class="t-l">Вовремя, {{ ti.aTitle }}</div><div class="t-v">{{ ti.ot }}<small>%</small></div><div class="t-s">По журналу: рейс выполнен, причина отклонения не указана. Сюда входят и опоздания без записанной причины.</div><div class="t-s">{{ ti.otSub }}</div><sc-if value="{{ isDetail }}"><sc-if value="{{ ti.hasOtX }}"><div class="t-x" data-tip="{{ ti.otXTip }}">{{ ti.otX }}</div></sc-if></sc-if></div>
<div class="tile"><div class="t-l">Отменено, {{ ti.aTitle }}</div><div class="t-v">{{ ti.canc }}<small>%</small></div><div class="t-s">{{ ti.cancSub }}</div><sc-if value="{{ isDetail }}"><sc-if value="{{ ti.hasCancX }}"><div class="t-x" data-tip="{{ ti.cancXTip }}">{{ ti.cancX }}</div></sc-if></sc-if></div>
<div class="tile"><div class="t-l">Записей на станциях, {{ ti.aTitle }}</div><div class="t-v">{{ ti.n }}</div><div class="t-s">{{ ti.nSub }}</div></div>
</div>
</section>
''' + simple(ANALYST_S) + detail(ANALYST_D) + '''
</main><footer class="foot"><span>{{ dataLine }}</span><button type="button" class="link" onClick="{{ openMethod }}">[[ic:info:15]]Как считаются показатели</button></footer>'''

CSS = '''
:root{--band:rgba(27,37,48,.12);--dot-none:#B3BCC6;--dot-cancel:#6B7580;--veil:rgba(27,37,48,.06);--tip-bg:#1B2530;--tip-ink:#FFFFFF}
:root[data-theme="dark"]{--band:rgba(255,255,255,.10);--dot-none:#5F7286;--dot-cancel:#A6B1BD;--veil:rgba(255,255,255,.07);--tip-bg:#EEF1F4;--tip-ink:#11151A}
*{box-sizing:border-box}
html,body{margin:0;background:var(--ground)}
body{font-family:'Golos Text','Segoe UI',Roboto,Arial,sans-serif;font-size:14px;line-height:1.4;color:var(--ink);font-variant-numeric:tabular-nums;-webkit-text-size-adjust:100%}
#app{min-height:100vh;display:flex;flex-direction:column}
button{font:inherit;color:inherit;margin:0}
p{margin:0}
.ic{flex:none}
button:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

.top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 28px;padding:0 20px;min-height:60px;background:var(--panel);border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:10px;font-size:16px;font-weight:600;white-space:nowrap}
.brand .ic{color:var(--accent)}
.tabs{display:flex;align-self:stretch;gap:4px}
.tab{display:flex;align-items:center;gap:10px;padding:0 16px;min-height:60px;border:0;border-bottom:3px solid transparent;border-top:3px solid transparent;background:none;color:var(--ink2);cursor:pointer;text-align:left}
.tab .tt{display:flex;flex-direction:column;min-width:0}
.tab b{font-size:15px;line-height:19px;font-weight:500;white-space:nowrap}
.tab small{font-size:12px;line-height:15px;color:var(--muted);white-space:nowrap}
.tab:hover{color:var(--ink)}
.tab.on{color:var(--ink);border-bottom-color:var(--accent)}
.tab.on b{font-weight:600}
.tab.on small{color:var(--ink2)}
.tab.on .ic{color:var(--accent)}

.hacts{margin-left:auto;display:flex;align-items:center;gap:8px}
.hbtn{display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 14px;border:1px solid var(--ctl);border-radius:999px;background:var(--ground);color:var(--ink);font-size:14px;cursor:pointer;white-space:nowrap}
.hbtn:hover{border-color:var(--accent)}
.hbtn .ic{color:var(--ink2)}
@media (max-width:1320px){.hbtn{width:40px;padding:0;justify-content:center}.hbtn span{display:none}}
@media (max-width:1180px){.brand{order:0;flex:1 1 auto;min-width:0}.hacts{order:1}.tabs{order:2;width:100%}.top{padding-top:8px}}
@media (max-width:560px){.brand span{white-space:normal;font-size:15px;line-height:18px;max-width:140px}.hacts{gap:6px}}
@media (max-width:560px){.top{column-gap:12px}.brand{flex:1 1 0}}
@media (max-width:390px){.hbtn{width:36px;height:36px}.theme{width:70px;height:36px}.theme .thumb{width:28px;height:28px}:root[data-theme="light"] .theme .thumb{transform:translateX(34px)}.brand{gap:8px}}
.theme{position:relative;display:inline-flex;align-items:center;width:78px;height:40px;padding:3px;border:1px solid var(--ctl);border-radius:999px;background:var(--ground);cursor:pointer}
.theme .thumb{position:absolute;left:3px;top:3px;width:32px;height:32px;border-radius:50%;background:var(--accent-fill);transition:transform .24s cubic-bezier(.4,0,.2,1)}
:root[data-theme="light"] .theme .thumb{transform:translateX(38px)}
.theme .ico{position:relative;z-index:1;flex:1;display:flex;align-items:center;justify-content:center;color:var(--muted);transition:color .24s}
:root[data-theme="dark"] .theme .moon,:root[data-theme="light"] .theme .sun{color:#FFFFFF}
@media (prefers-reduced-motion:reduce){.theme .thumb,.theme .ico{transition:none}}

.controls{position:relative;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:14px 20px 6px}
.backdrop{position:absolute;left:0;top:0;width:100%;height:100%;z-index:4;padding:0;border:0;background:transparent;cursor:default}
.lbl{color:var(--ink2)}
.viewsw{margin-left:auto}
.btn.sm2{height:32px;padding:0 10px;font-size:13px;gap:6px}
.btn{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 12px;border:1px solid var(--ctl);border-radius:8px;background:var(--panel);color:var(--ink);cursor:pointer;white-space:nowrap}
.btn:hover{background:var(--hover)}
.btn .k{color:var(--muted)}
.btn .v{font-weight:600;max-width:200px;overflow:hidden;text-overflow:ellipsis}
.btn .ic{color:var(--muted)}
.btn.icon{width:40px;padding:0;justify-content:center}
.btn.sm{height:32px;width:32px;border-radius:6px}
.btn.ghost{border-color:transparent;background:none;color:var(--accent);font-weight:500}
.btn.ghost .ic{color:var(--accent)}
.ddwrap{position:relative}
.pop{position:absolute;top:46px;left:0;z-index:30;max-width:calc(100vw - 40px);max-height:360px;overflow-y:auto;padding:6px;background:var(--panel);border:1px solid var(--ctl);border-radius:10px;box-shadow:0 10px 28px var(--shadow)}
.opt{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:36px;padding:6px 10px;border:0;border-radius:6px;text-align:left;cursor:pointer}
.opt:hover{background:var(--hover) !important}
.opt .h{color:var(--muted);font-size:13px;font-weight:400;white-space:nowrap}
.search{padding:2px 2px 6px}
.search input{width:100%;height:38px;padding:0 10px;border:1px solid var(--ctl);border-radius:8px;background:var(--panel);color:var(--ink);font:inherit}
.search input::placeholder{color:var(--muted)}
.more{padding:8px 10px;color:var(--muted);font-size:13px}
.cal{width:296px;padding:12px;max-height:none}
.calyears{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--grid)}
.yrc{height:28px;padding:0;border:0;border-radius:6px;font-size:12.5px;cursor:pointer}
.yrc:hover{box-shadow:inset 0 0 0 1px var(--accent)}
.mgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
.day.mo{width:100%;height:36px}
.calhead{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
.calgrid{display:grid;grid-template-columns:repeat(7,1fr);text-align:center}
.calgrid.wd{color:var(--muted);font-size:12px;line-height:24px}
.day{width:34px;height:32px;padding:0;border:0;border-radius:8px;cursor:pointer}
.day:hover{box-shadow:inset 0 0 0 1px var(--accent)}
.calnote{margin-top:8px;color:var(--muted);font-size:12.5px}
.fchip{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 8px 0 12px;border:1px solid var(--accent);border-radius:16px;background:var(--sel);cursor:pointer;max-width:100%}
.fchip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

main{flex:1;display:flex;flex-direction:column;gap:16px;padding:8px 20px 20px}
.summary{display:flex;flex-wrap:wrap;align-items:stretch;gap:16px}
.say{flex:5 1 360px;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:6px}
.lead{font-size:21px;line-height:1.3;font-weight:600;text-wrap:balance}
.sub{font-size:15px;color:var(--ink2)}
.tiles{flex:6 1 520px;min-width:0;display:flex;flex-wrap:wrap;gap:12px}
.tile{flex:1 1 170px;min-width:0;padding:10px 16px;border:1px solid var(--line);border-radius:12px;background:var(--panel)}
.t-l{color:var(--ink2);font-size:13.5px}
.t-v{font-size:30px;line-height:36px;font-weight:600;white-space:nowrap}
.t-v small{margin-left:2px;font-size:18px;font-weight:500;color:var(--ink2)}
.t-s{font-size:13px;color:var(--ink2)}
.t-c{margin-top:2px;font-size:12.5px;color:var(--muted)}
.t-x{margin-top:7px;padding-top:6px;border-top:1px solid var(--grid);font-size:13px;color:var(--ink)}
.dot{display:inline-block;width:10px;height:10px;margin-right:6px;border-radius:50%;vertical-align:-1px}
.dot.crit{background:var(--red)}
.dot.minor{background:var(--yel)}
.dot.cancel{background:var(--dot-cancel)}
.dot.none{width:6px;height:6px;background:var(--dot-none);vertical-align:1px}
.dot.a{background:var(--accent)}
.dot.b{background:var(--panel);border:2px solid var(--accent)}
.nw{display:inline-block;white-space:nowrap;margin-right:10px}

.rowf{display:flex;flex-wrap:wrap;gap:16px}
.card{min-width:0;display:flex;flex-direction:column;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--panel)}
.card>header{margin-bottom:8px}
.card h2{margin:0;font-size:16px;line-height:22px;font-weight:600;overflow-wrap:anywhere}
.card header p{margin-top:1px;font-size:13px;color:var(--muted)}
.split{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:8px 16px}
.split>div{min-width:0;max-width:100%}
.tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.seg{display:inline-flex;max-width:100%;overflow-x:auto;border:1px solid var(--ctl);border-radius:8px;background:var(--panel)}
.seg button{flex:none;height:34px;padding:0 12px;border:0;border-left:1px solid var(--ctl);cursor:pointer;white-space:nowrap;font-size:13.5px}
.seg button:first-child{border-left:0}
.controls .seg button{height:38px}
.pager{display:inline-flex;align-items:center;gap:6px;color:var(--muted);font-size:13px;white-space:nowrap}
.note{margin-top:8px;padding-top:8px;border-top:1px solid var(--grid);font-size:13px;color:var(--ink2)}
.empty{padding:14px 2px;color:var(--muted)}
.link{align-self:flex-start;margin-top:6px;padding:4px 0;border:0;background:none;color:var(--accent);font-weight:500;cursor:pointer;text-align:left}
.link:hover{text-decoration:underline}
.legend{display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:8px;font-size:13px;color:var(--ink2)}
.legend.inl{margin-top:4px}
.ln{display:inline-block;width:18px;height:0;margin-right:6px;vertical-align:middle;border-top:3px solid var(--accent)}
.ln.net{border-top:2px dashed var(--neutral)}

.list{display:flex;flex-direction:column;gap:2px;min-width:0}
.row{display:grid;grid-template-columns:minmax(110px,40%) minmax(0,1fr) 44px;column-gap:10px;align-items:center;width:100%;min-height:25px;padding:1px 6px;border:0;border-radius:6px;text-align:left;cursor:pointer}
.row:hover{background:var(--hover) !important}
.row .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row .num{text-align:right;font-weight:600;white-space:nowrap}
.row.c3{grid-template-columns:minmax(110px,58%) minmax(0,1fr) 28px}
.row.c4{grid-template-columns:minmax(110px,34%) minmax(0,1fr) 88px 78px;min-height:28px}
.row.c4b{grid-template-columns:minmax(110px,40%) minmax(0,1fr) 44px 112px;min-height:28px}
.row .num.wide{font-weight:400;color:var(--ink2);font-size:13px}
.row .avg{text-align:right;white-space:nowrap;font-size:13px}
.row .avg.mut,.mut{color:var(--muted)}
.tight .row{min-height:17.5px;font-size:12.5px;line-height:16px;padding:0 6px}
.tight .track{height:8px}
.tight{gap:0}
.list.cap .row{min-height:24px}
.track{display:block;height:10px;border-radius:5px;background:var(--ground);overflow:hidden}
.fill{display:block;height:100%;border-radius:5px;background:var(--accent)}
.fill.mute{background:var(--ink2)}
.row.cdiv{grid-template-columns:minmax(120px,38%) minmax(0,1fr) 56px;min-height:28px}
.dtrack{position:relative;display:block;height:12px;background:linear-gradient(var(--axis),var(--axis)) center/1px 100% no-repeat}
.dfill{position:absolute;top:0;bottom:0;border-radius:3px}

.chip{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px 0 7px;border-radius:12px;font-size:12.5px;font-weight:600;white-space:nowrap}
.avg .chip{padding:0 9px}
.chip.crit{background:var(--red);color:#FFFFFF}
.chip.minor{background:var(--yel);color:#2B2100}
.chip.cancel{background:var(--can-bg);color:var(--can-ink)}
.okk{display:inline-flex;align-items:center;gap:5px;color:var(--muted);font-size:13px;white-space:nowrap}
.tscroll{overflow-x:auto;margin:0 -16px;padding:0 0 2px}
.tbl{font-size:13.5px}
.tr{display:grid;align-items:center;column-gap:12px;min-height:34px;padding:0 16px;border-top:1px solid var(--grid)}
.tr>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tr.th{min-height:28px;border-top:0;color:var(--muted);font-size:12.5px}
.tr .b{font-weight:600}
.tr em{font-style:normal;color:var(--muted);font-size:12.5px}
.t-main{min-width:760px}
.t-main .tr{grid-template-columns:150px 70px minmax(150px,1.4fr) 108px 96px minmax(120px,1fr)}
.t-drill{min-width:920px}
.t-drill .tr{grid-template-columns:166px 56px 64px minmax(110px,1fr) minmax(130px,1.2fr) 118px 92px minmax(130px,1.2fr)}

.mapbox{position:relative;width:100%;max-width:450px;margin:0 auto;aspect-ratio:600/247;container-type:inline-size}
.mapbox svg{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.m-none{fill:var(--dot-none)}
.m-cancel{fill:var(--dot-cancel);stroke:var(--panel);stroke-width:1}
.m-minor{fill:var(--yel);stroke:#2B2100;stroke-width:1.25}
.m-crit{fill:var(--red);stroke:var(--panel);stroke-width:1.5}
.maplbl{position:absolute;font-size:11.5px;line-height:13px;font-weight:500;white-space:nowrap;pointer-events:none;text-shadow:0 0 2px var(--panel),0 0 2px var(--panel),0 0 3px var(--panel)}
@container (max-width:380px){.maplbl{display:none}}
.mapzoom{position:absolute;left:0;top:0;width:100%;height:100%;padding:0;border:0;border-radius:8px;background:transparent;cursor:zoom-in}
.mapzoom:hover{background:var(--veil)}
.modal{position:fixed;left:0;top:0;width:100%;height:100%;z-index:100;display:flex;align-items:center;justify-content:center;padding:16px}
.modal-bg{position:absolute;left:0;top:0;width:100%;height:100%;padding:0;border:0;background:rgba(6,9,13,.66);cursor:zoom-out}
.modal-box{position:relative;display:flex;flex-direction:column;width:min(100%,calc((100vh - 200px)*2.43));min-width:min(100%,620px);max-height:100%;overflow:auto;padding:16px 18px;border:1px solid var(--line);border-radius:14px;background:var(--panel);box-shadow:0 24px 70px rgba(0,0,0,.5)}
.modal-box h2{margin:0;font-size:17px;line-height:23px;font-weight:600}
.modal-box header p{margin-top:2px;font-size:13px;color:var(--muted)}
.mapscroll{overflow-x:auto;margin-top:10px}
.mapbox.big{max-width:none;min-width:1000px}
.mapbox.big .maplbl{font-size:12.5px;line-height:14px}
.mpt{position:absolute;padding:0;border-radius:50%;transform:translate(-50%,-50%);cursor:pointer}
.mpt::after{content:'';position:absolute;left:-5px;top:-5px;right:-5px;bottom:-5px;border-radius:50%}
.mpt.cancel{width:10px;height:10px;background:var(--dot-cancel);border:1.5px solid var(--panel)}
.mpt.minor{width:14px;height:14px;background:var(--yel);border:1.5px solid #2B2100}
.mpt.crit{width:17px;height:17px;background:var(--red);border:2px solid var(--panel)}
.mpt:hover,.mpt:focus-visible{box-shadow:0 0 0 3px var(--accent);z-index:3;outline:0}
@container (max-width:700px){.mapbox.big .maplbl{display:none}}

.chart{container-type:inline-size}
.plot{position:relative;height:214px;margin:12px 150px 0 34px}
.plot svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}
.tick{position:absolute;left:0;right:-10px;height:0;border-top:1px solid var(--grid)}
.tick span{position:absolute;left:-34px;top:-9px;width:26px;text-align:right;font-size:12px;color:var(--muted)}
.l-net{fill:none;stroke:var(--neutral);stroke-width:2;stroke-dasharray:5 4;vector-effect:non-scaling-stroke}
.l-road{fill:none;stroke:var(--accent);stroke-width:3;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
.pt{position:absolute;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:var(--accent);border:2px solid var(--panel)}
.pt.sm{width:8px;height:8px;margin:-4px 0 0 -4px;border-width:1.5px}
.pt.hollow{background:var(--panel);border-color:var(--accent)}
.minlbl{position:absolute;transform:translate(-50%,9px);font-size:12px;font-weight:600;text-shadow:0 0 2px var(--panel),0 0 2px var(--panel)}
.endlbl{position:absolute;transform:translateY(-50%);margin-left:14px;white-space:nowrap;font-size:13px;color:var(--ink2)}
.endlbl.b{font-weight:600;color:var(--ink)}
.xax{position:relative;height:20px;margin:6px 150px 0 34px}
.wk{position:absolute;transform:translateX(-50%);font-size:12px;color:var(--muted)}
.wkcap{position:absolute;left:100%;margin-left:14px;white-space:nowrap;font-size:12px;color:var(--muted)}
@container (max-width:470px){.chart .plot,.chart .xax{margin-right:12px}.chart .endlbl,.chart .wkcap{display:none}.chart .xax:not(.sm) .wk:nth-child(even){display:none}.xax.yr span:nth-child(even){display:none}}

.hmonths{display:grid;grid-template-columns:repeat(12,1fr);margin-left:40px;text-align:center;font-size:12px;color:var(--muted)}
.heat{position:relative;height:207px;margin:2px 0 0 40px;font-size:11.5px}
.hy{position:absolute;left:-40px;width:34px;height:17px;line-height:17px;text-align:right;color:var(--muted)}
.hc{position:absolute;width:calc(8.3333% - 2px);height:17px;padding:0;border:0;font-size:11.5px;line-height:17px;text-align:center;border-radius:3px;outline-offset:1px;cursor:pointer}
.hc:hover{box-shadow:0 0 0 2px var(--accent)}
.legend.hl{gap:4px 12px;font-size:12.5px}
.hsw{display:inline-block;width:14px;height:10px;margin-right:5px;border-radius:2px;vertical-align:-1px}

h3{margin:10px 0 2px;font-size:13px;line-height:18px;font-weight:600;color:var(--ink2)}
.col{min-width:0;display:flex;flex-direction:column;gap:16px}
.col>.card{flex:1 1 auto}
.tip{position:fixed;left:0;top:0;z-index:200;display:none;max-width:320px;padding:7px 10px;border-radius:8px;background:var(--tip-bg);color:var(--tip-ink);font-size:12.5px;line-height:1.45;white-space:pre-line;pointer-events:none;box-shadow:0 6px 20px var(--shadow)}
.tip b{font-weight:600}

.bars{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);align-items:end;gap:2px;height:116px;margin-top:4px;border-bottom:1px solid var(--axis)}
.bcol{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2px;height:100%;min-width:0;border-radius:3px 3px 0 0}
.bcol:hover{background:var(--veil)}
.bcol b{font-size:11.5px;line-height:14px;font-weight:600}
.bcol i{display:block;flex:none;width:100%;border-radius:2px}
.bars.wide .bcol i{max-width:34px}
.s-crit{background:var(--red)}.s-minor{background:var(--yel)}.s-cancel{background:var(--dot-cancel)}
.bax{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:2px;margin-top:3px;font-size:11.5px;line-height:14px;color:var(--muted);text-align:center}
.bax span{justify-self:center;white-space:nowrap}
.sq{display:inline-block;width:10px;height:10px;margin-right:6px;border-radius:2px;vertical-align:-1px}
.sq.crit{background:var(--red)}.sq.minor{background:var(--yel)}.sq.cancel{background:var(--dot-cancel)}

.plot.sm{height:124px;margin:10px 12px 0 34px}
.plot.yr{height:168px;margin:10px 12px 0 34px}
.xax.sm,.xax.yr{margin:6px 12px 0 34px;height:16px}
.xax.yr span{position:absolute;font-size:11.5px;color:var(--muted);padding-left:3px}
.l-road.thin{stroke-width:2}
.l-yr{fill:none;stroke:var(--accent);stroke-width:1.75;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.avgl{position:absolute;left:0;right:0;height:0;border-top:2px dashed var(--neutral)}
.yline{position:absolute;top:0;bottom:-5px;width:0;border-left:1px solid var(--grid)}
.strip{position:absolute;top:0;height:100%;padding:0;border:0;background:transparent}
button.strip{cursor:pointer}
.strip:hover{background:var(--veil)}
.strip .pt{left:50%}
.plot .minlbl{white-space:nowrap}

.row.c3s{grid-template-columns:minmax(120px,46%) minmax(0,1fr) 28px}
.row.c3t{grid-template-columns:minmax(120px,44%) minmax(0,1fr) 62px}
.row.c4n{grid-template-columns:minmax(120px,48%) minmax(0,1fr) 38px 38px}
.row.c4t{grid-template-columns:minmax(100px,32%) minmax(0,1fr) 42px 132px;min-height:28px}
.row.c4k{grid-template-columns:minmax(120px,44%) minmax(0,1fr) 44px 92px;min-height:28px}
.row.c4g{grid-template-columns:minmax(120px,46%) minmax(0,1fr) 40px 64px;min-height:28px}
.row.c4l{grid-template-columns:minmax(120px,40%) minmax(0,1fr) 38px 92px}
div.row{cursor:default}
.row .nm em{font-style:normal;color:var(--muted);font-size:12.5px}
.stack{display:flex;gap:2px;height:10px;min-width:0}
.stack i{display:block;flex:none;height:100%;min-width:3px;border-radius:2px}
.track.mk{position:relative;overflow:visible}
.mark{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;border-radius:1px;background:var(--ink)}

.wh{display:grid;grid-template-columns:22px repeat(24,minmax(0,1fr)) 52px;gap:2px;align-items:center;margin-top:2px;font-size:11.5px}
.whh{justify-self:start;height:14px;line-height:14px;color:var(--muted);white-space:nowrap}
.whh.r{justify-self:end}
.wl{color:var(--muted)}
.wc{height:19px;border-radius:2px}
.wc:hover{outline:2px solid var(--ink);position:relative;z-index:1}
.wp{text-align:right;font-size:12.5px;font-weight:600}

.cw{display:grid;gap:2px;align-items:center;margin-top:2px}
.cwbox{container-type:inline-size}
.cwh{justify-self:center;font-size:10.5px;line-height:16px;color:var(--muted);white-space:nowrap}
.cwh.r{justify-self:end}
@container (max-width:440px){.cwh:nth-child(odd){visibility:hidden}}
.cwn{min-width:0;height:26px;padding:0 6px;border:0;border-radius:6px;text-align:left;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cwn:hover{background:var(--hover) !important}
.cwc{height:26px;line-height:26px;border-radius:3px;text-align:center;font-size:12.5px;font-weight:600}
.cwt{text-align:right;font-weight:600}

.mb{position:relative;height:128px;margin:16px 4px 0 30px;border-bottom:1px solid var(--axis)}
.mtick{position:absolute;left:0;right:0;height:0;border-top:1px solid var(--grid)}
.mtick span{position:absolute;left:-30px;top:-8px;width:24px;text-align:right;font-size:11.5px;color:var(--muted)}
.mcol{position:absolute;top:0;bottom:0;width:7%;margin-left:-3.5%}
.mcol:hover{background:var(--veil)}
.mcol i{position:absolute;left:16%;right:16%;bottom:0;border-radius:3px 3px 0 0;background:var(--accent)}
.mcol u{position:absolute;left:2%;right:2%;height:2px;margin-bottom:-1px;background:var(--ink)}
.mcol b{position:absolute;left:50%;transform:translateX(-50%);font-size:11.5px;line-height:14px;font-weight:600;white-space:nowrap}
.mbx{position:relative;height:28px;margin:4px 4px 0 30px;font-size:11.5px;line-height:13px;color:var(--muted)}
.mbx span{position:absolute;transform:translateX(-50%);text-align:center}

.row.cab{grid-template-columns:minmax(110px,34%) minmax(0,1fr) 40px 34px;min-height:21px;font-size:13px}
.db{position:relative;display:block;height:12px;margin:0 6px}
.db::before{content:'';position:absolute;left:-6px;right:-6px;top:5.5px;height:1px;background:var(--grid)}
.dseg{position:absolute;top:4.5px;height:3px}
.da,.dbb{position:absolute;top:1px;width:10px;height:10px;margin-left:-5px;border-radius:50%}
.dbb{background:var(--panel);border:2px solid var(--neutral)}
.axisrow{min-height:16px !important}
.axisrow:hover{background:transparent !important}
.dbax{position:relative;display:block;height:14px;margin:0 6px}
.dbax span{position:absolute;transform:translateX(-50%);font-size:11.5px;color:var(--muted)}

.rowf.grow{flex:1 1 auto}
.dqh{display:flex;flex-wrap:wrap;gap:12px 28px}
.dqi{flex:1 1 180px;min-width:0}
.dqi .dn{line-height:1.3}
.dvl{display:flex;align-items:baseline;gap:10px;margin-top:2px}
.dvl b{font-size:24px;line-height:30px;font-weight:600}
.dvl em{font-style:normal;font-size:13px;color:var(--ink2)}
.dqi small{display:block;font-size:12.5px;color:var(--muted)}

.modal.ask{align-items:flex-start;padding-top:min(14vh,120px)}
.askbox{width:min(100%,640px);min-width:0;padding:12px 14px 10px}
.askrow{display:flex;align-items:center;gap:10px}
.askrow>.ic{flex:none;color:var(--muted)}
.askin{flex:1;min-width:0;height:42px;padding:0 4px;border:0;background:transparent;color:var(--ink);font:inherit;font-size:16px;outline:0}
.askin::placeholder{color:var(--muted)}
.askbox .askin:focus,.askbox .askin:focus-visible{outline:none !important;box-shadow:none !important;border:0 !important}
.btn.primary{background:var(--accent-fill);border-color:var(--accent-fill);color:var(--on-fill);font-weight:600}
.btn.primary:disabled{opacity:.4;cursor:default}
.askprev{min-height:44px;margin-top:10px;padding-top:10px;border-top:1px solid var(--grid)}
.askhint{margin:0 0 8px;font-size:13.5px;color:var(--ink2)}
.askex{display:flex;flex-wrap:wrap;gap:6px}
.askx{height:30px;padding:0 10px;border:1px solid var(--ctl);border-radius:999px;background:transparent;color:var(--ink);font-size:13px;cursor:pointer}
.askx:hover{border-color:var(--accent)}
.askitems{display:flex;flex-wrap:wrap;gap:6px}
.qchip{display:inline-flex;align-items:baseline;gap:5px;max-width:100%;padding:5px 10px;border-radius:8px;background:var(--hover);font-size:13.5px;font-weight:600;overflow-wrap:anywhere}
.qchip .k{font-weight:400;color:var(--ink2)}
.qchip.off{opacity:.55;text-decoration:line-through}
.asknote{margin:8px 0 0;font-size:13px;color:var(--ink2)}
.askfoot{display:flex;align-items:center;gap:6px;margin:12px 0 0;font-size:12px;color:var(--muted)}
.askfoot kbd{padding:1px 6px;border:1px solid var(--ctl);border-radius:4px;font:inherit;font-size:11.5px;color:var(--ink2)}
.askfoot kbd+kbd,.askfoot kbd:nth-of-type(2){margin-left:10px}
.repbox{width:min(100%,760px);min-width:0;padding:0}
.rephead{position:sticky;top:0;z-index:1;display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:10px 16px;padding:16px 20px 12px;border-bottom:1px solid var(--grid);background:var(--panel)}
.rephead>div:first-child{min-width:0;flex:1 1 300px}
.rephead p{margin:3px 0 0;font-size:13px;color:var(--muted)}
.repact{display:flex;gap:8px}
.repbody{padding:6px 20px 18px}
.repbody section{margin-top:14px}
.repbody h3{margin:0 0 4px;font-size:14px;color:var(--ink)}
.repbody ul{margin:0;padding-left:18px}
.repbody li,.repbody p{font-size:14px;line-height:1.5;color:var(--ink2)}
.repbody p{margin:4px 0 0}
.repbody .repsrc{margin-top:18px;font-size:12.5px;color:var(--muted)}
.att{padding:12px 16px 10px}
.atth{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;margin-bottom:6px}
.atth h2{margin:0}
.atth .mut{font-size:13px}
.attl{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:2px 12px}
.atti{display:flex;align-items:flex-start;gap:9px;min-width:0;padding:6px 8px;border:0;border-radius:6px;background:transparent;color:var(--ink);text-align:left;cursor:pointer}
.atti:hover{background:var(--hover)}
.atti .dot{flex:none;margin-top:6px}
.at{display:flex;flex-direction:column;min-width:0}
.atti .am{font-weight:600;line-height:1.35}
.atti .au{color:var(--muted);font-size:13px;line-height:1.35}
.attok{display:flex;align-items:center;gap:8px;margin:2px 0 2px 8px;color:var(--ink2);font-size:14px}
.attok .ic{color:var(--accent)}
.nband{fill:var(--band);stroke:none}
.bsw{display:inline-block;width:14px;height:10px;margin-right:6px;border-radius:2px;background:var(--band);vertical-align:-1px}
.foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 16px;margin:0 20px;padding:14px 0 22px;border-top:1px solid var(--grid);font-size:13px;color:var(--muted)}
.foot .link{display:inline-flex;align-items:center;gap:6px;margin:0;font-size:13px}
.methbox dl{margin:0}
.methbox section{margin-top:0;padding:14px 0 4px;border-top:1px solid var(--grid)}
.methbox section:first-child{border-top:0}
.methbox h3{margin:0 0 2px;font-size:16px}
.methbox dt{margin-top:8px;font-size:13.5px;color:var(--ink2)}
.methbox dd{margin-top:1px}
.methbox dt{font-weight:600}
.methbox dd{margin:0;font-size:14px;line-height:1.5;color:var(--ink)}
.ctrl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:6px}
.ctrl div{padding:8px 10px;border:1px solid var(--grid);border-radius:8px}
.ctrl b{display:block;font-size:18px;color:var(--ink)}
.ctrl span{font-size:12.5px;color:var(--muted)}
@media (max-width:560px){.ctrl{grid-template-columns:repeat(2,minmax(0,1fr))}.attl{grid-template-columns:1fr}}
@media print{
html.printing,html.printing body{color-scheme:light !important;background:#fff !important;overflow:visible !important;height:auto !important}
html.printing body>*:not(.rep){display:none !important}
html.printing .rep{position:static;display:block !important;padding:0}
html.printing .rep .modal-bg,html.printing .repact{display:none !important}
html.printing .repbox{width:auto;min-width:0;max-height:none;overflow:visible;border:0;border-radius:0;box-shadow:none;background:#fff}
html.printing .rephead{position:static;background:#fff}
html.printing .repbox *{color:#000 !important}
}

@media (max-width:560px){.repact .btn span{display:none}.repact .btn{width:40px;padding:0;justify-content:center}.askgo{padding:0 12px}}
@media (max-width:760px){
.top{padding:8px 14px 0}
.tabs{width:100%}.tab{flex:1 1 0;min-width:0;min-height:54px;justify-content:center;padding:4px 4px;text-align:center}.tab .ic{display:none}.tab .tt{align-items:center}.tab b{font-size:14px}.tab small{white-space:normal;font-size:11px;line-height:13px}
.viewsw{margin-left:0}
.controls{padding:12px 14px 4px}main{padding:8px 14px 16px}
.lead{font-size:19px}
.ddwrap{position:static}.pop{left:14px;right:14px;width:auto !important;max-width:none;top:auto;margin-top:4px}.cal{width:auto !important}
}
'''

RUNTIME = G3.RUNTIME


def runtime():
    r = RUNTIME

    def rep1(a, b):
        nonlocal r
        assert r.count(a) == 1, a[:60]
        r = r.replace(a, b)
    rep1("var LOGIC = { main: MainLogic, road: RoadLogic, analyst: AnalystLogic }",
         "var LOGIC = { main: MainLogic2, road: RoadLogic2, analyst: AnalystLogic2 }, PROPS = { main: { pageSize: 5 }, road: {}, analyst: { pageSize: 5, defaultDim: 'cause' } }, view = 'simple', tipEl = null")
    rep1("comps[t] = new LOGIC[t]({}, schedule)", "comps[t] = new LOGIC[t](PROPS[t], schedule)")
    rep1("return { cur: on ? 'true' : 'false', color:", "return { cls: on ? 'on' : '', cur: on ? 'true' : 'false', color:")
    a = r[r.index("themeLabel: theme === 'dark'"):r.index("var scope = [appv, vals]")]
    b = ("themeChecked: theme === 'dark' ? 'true' : 'false',\n      toggleTheme: function () { theme = theme === 'dark' ? 'light' : 'dark'; html.setAttribute('data-theme', theme); store.set('rail-theme', theme); "
         "var sw = root.querySelector('.theme'); if (sw) sw.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false'); },\n"
         "      openAsk: function () { openAsk(); }, openReport: function () { openReport(); }, openMethod: function () { openMethod(); }, dataLine: dataLine(),\n"
         "      rangeDays: railDB().rangeDays, rangeMonths: railDB().rangeMonths, yearsTxt: railDB().yearsTxt, rangeYears: railDB().rangeYears,\n"
         "      isSimple: view === 'simple', isDetail: view === 'detail', viewA: viewItem('Главное', 'simple'), viewB: viewItem('Подробно', 'detail') };\n"
         "    html.style.overflow = vals.mapOpen ? 'hidden' : '';\n    ")
    r = r.replace(a, b)
    rep1("  function draw() {", "  function viewItem(label, key) {\n    var on = view === key;\n"
         "    return { label: label, pressed: on ? 'true' : 'false', bg: on ? 'var(--accent-fill)' : 'var(--panel)', color: on ? 'var(--on-fill)' : 'var(--ink)', fw: on ? 600 : 400,\n"
         "      pick: function () { if (view === key) return; var c = comps[tab]; if (c && c.state.open) c.state = Object.assign({}, c.state, { open: null }); view = key; draw(); } };\n  }\n  function draw() {")
    rep1("root.innerHTML = out.join(''); handlers = ctx.handlers;", "if (tipEl) tipEl.style.display = 'none';\n    root.innerHTML = out.join(''); handlers = ctx.handlers;")
    rep1("if (c && c.state.open) c.setState({ open: null, stQuery: '' }); } });", "if (c && c.state.open) c.setState({ open: null, stQuery: '' }); else if (c && c.state.mapOpen) c.setState({ mapOpen: false }); } });")
    tip = icons(RB.rd('assist_ui.js')) + r"""
  tipEl = document.createElement('div'); tipEl.className = 'tip'; tipEl.setAttribute('role', 'tooltip'); document.body.appendChild(tipEl);
  function tipShow(el) {
    var parts = (el.getAttribute('data-tip') || '').split('\n'); if (!parts[0]) { tipEl.style.display = 'none'; return; }
    tipEl.innerHTML = '<b>' + esc(parts[0]) + '</b>' + (parts.length > 1 ? '\n' + esc(parts.slice(1).join('\n')) : '');
    tipEl.style.display = 'block';
    var r = el.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    var x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8), y = r.top - h - 8;
    if (y < 8) y = Math.min(r.bottom + 8, window.innerHeight - h - 8);
    tipEl.style.left = Math.round(x) + 'px'; tipEl.style.top = Math.round(y) + 'px';
  }
  function tipHide() { tipEl.style.display = 'none'; }
  root.addEventListener('mouseover', function (e) { var el = closest(e.target, 'data-tip'); if (el) tipShow(el); else tipHide(); });
  root.addEventListener('mouseleave', tipHide);
  root.addEventListener('focusin', function (e) { var el = closest(e.target, 'data-tip'); if (el) tipShow(el); else tipHide(); });
  root.addEventListener('focusout', tipHide);
  window.addEventListener('scroll', tipHide, true);
  draw();
})();
"""
    assert r.rstrip().endswith("draw();\n})();")
    r = r.rstrip()[:-len("draw();\n})();")].rstrip() + tip
    return r


class Bal(HTMLParser):
    VOID = {'input', 'br', 'img', 'hr'}

    def __init__(self):
        super().__init__(); self.st = []; self.err = []

    def handle_starttag(self, tag, attrs):
        if tag not in self.VOID:
            self.st.append(tag)

    def handle_startendtag(self, tag, attrs):
        self.err.append('self-closing ' + tag)

    def handle_endtag(self, tag):
        if tag in self.VOID:
            return
        if not self.st or self.st[-1] != tag:
            self.err.append('mismatch </%s> open %s' % (tag, self.st[-3:]))
        else:
            self.st.pop()


def logic4(name, cls):
    def one(x, a, b):
        assert x.count(a) == 1, (name, a[:60], x.count(a))
        return x.replace(a, b)

    def sp(shared):
        return one(shared, "bg: on ? '#1F5FA8' : '#FFFFFF', color: on ? '#FFFFFF' : '#1B2530'", "bg: on ? 'var(--accent-fill)' : 'var(--panel)', color: on ? 'var(--on-fill)' : 'var(--ink)'")

    def ap(src):
        a = src.index('const BINS = '); b = src.index('];', a) + 2
        src = src[:a] + ("const BINS = [[5, 'var(--h0)', 'var(--h0t)'], [10, 'var(--h1)', 'var(--h1t)'], [20, 'var(--h2)', 'var(--h2t)'], [30, 'var(--h3)', 'var(--h3t)'], "
                         "[45, 'var(--h4)', 'var(--h4t)'], [55, 'var(--h5)', 'var(--h5t)'], [1e9, 'var(--h6)', 'var(--h6t)']];") + src[b:]
        return one(src, "let bg = '#F1F3F5', fg = '#5E6872';", "let bg = 'var(--heat-empty)', fg = 'var(--muted)';")
    return G3.themify(RB.logic(name, cls, sp, ap if name == 'logic_analyst.js' else None), name)


BOOT = r"""
// ---------- запуск: данные забираются с сервера, затем открывается дашборд
(function () {
  var API = (window.RAIL_API || '/site-api').replace(/\/$/, ''), root = document.getElementById('app'), tries = 0;
  function e(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function screen(h) { root.innerHTML = '<div class="boot" role="status" aria-live="polite">' + h + '</div>'; }
  function fail(msg) {
    screen('<p class="boot-t">Не удалось загрузить данные</p><p class="boot-s">' + e(msg) + '</p><button type="button" class="btn" id="boot-retry">Повторить</button>');
    document.getElementById('boot-retry').onclick = load;
  }
  function load() {
    screen('<span class="boot-spin" aria-hidden="true"></span><p class="boot-t">Загружаю данные…</p>');
    (async function () {
      const meta = await protectedFetch(API + '/meta');
      if (!meta.ok) return [meta];
      return [meta, await protectedFetch(API + '/pack.bin')];
    })().then(function (rs) {
      for (var i = 0; i < 2; i++) if (!rs[i].ok) throw new Error(rs[i].status === 404 ? 'В базе пока нет данных: загрузите CSV-файлы.' : 'Сервер ответил ошибкой ' + rs[i].status + '. Попробуйте позже.');
      return Promise.all([rs[0].json(), rs[1].arrayBuffer(), rs[1].headers.get('ETag')]);
    }).then(function (x) {
      var meta = x[0];
      // загрузка новых данных могла пройти между двумя запросами: тогда пробуем ещё раз
      if ((x[2] && x[2] !== '"v' + meta.version + '"') || (meta.bytes && x[1].byteLength !== meta.bytes)) {
        if (++tries < 3) return load();
        throw new Error('Данные обновлялись во время загрузки. Обновите страницу.');
      }
      window.RAIL = meta; meta.bin = new Uint8Array(x[1]);
      startApp(); watch(meta.version);
    }).catch(function (err) { fail(err && err.message && !/fetch/i.test(err.message) ? err.message : 'Сервер недоступен. Проверьте подключение и попробуйте ещё раз.'); });
  }
  function watch(version) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'upd'; button.textContent = 'Проверить обновления';
    button.onclick = async function () {
      try {
        const response = await protectedFetch(API + '/health');
        if (!response.ok) throw new Error('Не удалось проверить обновления.');
        if ((await response.json()).version === version) button.textContent = 'Данные актуальны · Проверить снова';
        else { button.textContent = 'Данные обновились · Загрузить'; button.onclick = function () { location.reload(); }; }
      } catch (error) { button.textContent = error.message + ' Повторить'; }
    };
    document.body.appendChild(button);
  }
  load();
})();
"""

BOOT_CSS = """
.boot{min-height:60vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;text-align:center}
.boot-t{margin:0;font-size:16px;font-weight:600;color:var(--ink)}
.boot-s{margin:0;max-width:420px;font-size:14px;color:var(--ink2)}
.boot-spin{width:28px;height:28px;border:3px solid var(--grid);border-top-color:var(--accent);border-radius:50%;animation:spin .9s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.boot-spin{animation:none;border-top-color:var(--grid)}}
.upd{position:fixed;left:50%;bottom:20px;z-index:150;transform:translateX(-50%);height:40px;padding:0 18px;border:0;border-radius:999px;background:var(--accent-fill);color:var(--on-fill);font:inherit;font-size:14px;font-weight:600;box-shadow:0 8px 24px var(--shadow);cursor:pointer}
"""


def templates():
    tpls = {}
    for key, t in (('head', HEAD), ('main', MAIN), ('road', ROAD), ('analyst', ANALYST)):
        t = icons(t)
        assert '[[' not in t, key
        b = Bal(); b.feed(t); assert not b.err and not b.st, (key, b.err[:5], b.st[:5])
        tpls[key] = t
    return ('<template id="tpl-head">%s</template>\n<template id="tpl-main">%s</template>\n<template id="tpl-road">%s</template>\n<template id="tpl-analyst">%s</template>\n'
            % (tpls['head'], tpls['main'], tpls['road'], tpls['analyst']))


def app_js(embed):
    r = runtime(); cut = r.index('(function () {')
    app = r[cut:]
    if not embed:   # дашборд стартует после загрузки данных
        assert app.rstrip().endswith('})();')
        app = 'function startApp() {' + app[len('(function () {'):app.rstrip().rindex('})();')] + '}\n' + BOOT
    js = '\n'.join([r[:cut], RB.prelude(embed), logic4('logic_main.js', 'MainLogic'), logic4('logic_road.js', 'RoadLogic'), logic4('logic_analyst.js', 'AnalystLogic'),
                    RB.rd('v2.js'), RB.rd('assist.js'), app])
    assert '</script' not in js.lower()
    return js


LICENSES = '<!-- Иконки: Lucide (lucide.dev), лицензия ISC. Шрифт: Golos Text, SIL Open Font License 1.1. Распаковка данных: fflate, лицензия MIT. -->\n'
HEAD_HTML = '<!doctype html>\n<html lang="ru" data-theme="dark">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Мониторинг пунктуальности</title>\n'


def build(out=OUT):
    """Один файл со встроенными данными: работает без сервера."""
    html_ = (HEAD_HTML + LICENSES + '<style>\n%s%s%s</style>\n</head>\n<body>\n<div id="app"></div>\n%s<script>\n%s\n</script>\n</body>\n</html>\n') % (
        G3.font_css(), G3.THEME_CSS, CSS, templates(), app_js(True))
    open(out, 'w', encoding='utf-8').write(html_)
    print(out, len(html_.encode('utf-8')), 'bytes')


def build_web(dist):
    """Фронт для сервера: index.html, app.css, app.js; данные — с /api."""
    import hashlib
    os.makedirs(dist, exist_ok=True)
    css = G3.font_css() + G3.THEME_CSS + CSS + BOOT_CSS
    js = app_js(False)
    hc, hj = hashlib.sha1(css.encode()).hexdigest()[:10], hashlib.sha1(js.encode()).hexdigest()[:10]
    for f in os.listdir(dist):
        if f.startswith('app.') and (f.endswith('.css') or f.endswith('.js')):
            os.remove(os.path.join(dist, f))
    open(os.path.join(dist, 'app.%s.css' % hc), 'w', encoding='utf-8').write(css)
    open(os.path.join(dist, 'app.%s.js' % hj), 'w', encoding='utf-8').write(js)
    html_ = (HEAD_HTML + LICENSES + '<link rel="stylesheet" href="app.%s.css">\n<script>try{var t=localStorage.getItem("rail-theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>\n'
             '</head>\n<body>\n<script src="/password.js"></script><div id="app"></div>\n%s<script src="app.%s.js"></script>\n</body>\n</html>\n') % (hc, templates(), hj)
    open(os.path.join(dist, 'index.html'), 'w', encoding='utf-8').write(html_)
    from ml_page import build as build_ml_page
    import shutil
    from pathlib import Path
    # До входа доступны только login.html и password.js. Стили и графика встроены.
    source = Path(__file__).parent
    login = icons((source / 'login.html').read_text(encoding='utf-8'))
    login = login.replace('[[login-fonts]]', G3.font_css())
    login = login.replace('[[login-train]]', (source / 'login-train.svg').read_text(encoding='utf-8'))
    (Path(dist) / 'login.html').write_text(login, encoding='utf-8')
    shutil.copyfile(source / 'password.js', Path(dist) / 'password.js')
    build_ml_page(dist)
    print(dist, 'index.html', len(html_.encode()), 'app.css', len(css.encode()), 'app.js', len(js.encode()))


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'web':
        build_web(sys.argv[2])
    else:
        build(sys.argv[1] if len(sys.argv) > 1 else OUT)
