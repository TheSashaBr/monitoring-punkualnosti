# Единый самостоятельный HTML: три вкладки, тёмная и светлая темы, без внешних зависимостей
import sys, os, re, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen as G
import gen2 as G2

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'punktualnost-dashboard.html')
JS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'js')
FONTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'node_modules', '@fontsource-variable', 'golos-text', 'files')

# ---------- цвета -> переменные темы
MAP = {
    '#1B2530': '--ink', '#4A5560': '--ink2', '#5E6872': '--muted', '#D5DADF': '--line', '#E6E9EC': '--grid', '#EEF0F2': '--ground',
    '#FFFFFF': '--panel', '#F7F8F9': '--bar', '#C5CCD3': '--ctl', '#C3CAD1': '--axis', '#9AA3AC': '--axis', '#1F5FA8': '--accent',
    '#E8F0FA': '--sel', '#F2B600': '--yel', '#FFF4CC': '--yel-tint', '#A87E00': '--yel-edge', '#C9342C': '--red', '#FCE4E1': '--red-tint',
    '#6B7580': '--can', '#E3E7EA': '--can-bg', '#3C4650': '--can-ink', '#D9DEE3': '--okc', '#8A949E': '--neutral', '#AEB7C0': '--total',
    '#C9CFD5': '--dot-none', '#F1F3F5': '--heat-empty',
    '#EDF4FD': '--h0', '#CDE2FB': '--h1', '#9EC5F4': '--h2', '#6DA7EC': '--h3', '#3987E5': '--h4', '#1C5CAB': '--h5', '#0D366B': '--h6',
}
KEEP = {'#2B2100'}


def themify(s, where):
    s = re.sub(r'(?<![-\w])color:\s*#FFFFFF', 'color:var(--on-fill)', s)
    s = s.replace('rgba(27,37,48,0.16)', 'var(--shadow)')
    for hx, var in MAP.items():
        s = re.sub(re.escape(hx), 'var(%s)' % var, s, flags=re.I)
    left = set(m.upper() for m in re.findall(r'#[0-9A-Fa-f]{6}\b', s)) - KEEP
    assert not left, (where, sorted(left))
    return s


THEME_CSS = '''
:root{color-scheme:light;--ground:#EEF0F2;--panel:#FFFFFF;--bar:#F7F8F9;--ink:#1B2530;--ink2:#4A5560;--muted:#5E6872;--line:#D5DADF;--grid:#E6E9EC;--axis:#C3CAD1;--ctl:#C5CCD3;
--accent:#1F5FA8;--accent-fill:#1F5FA8;--on-fill:#FFFFFF;--sel:#E8F0FA;--hover:#EEF2F6;--yel:#F2B600;--yel-tint:#FFF4CC;--yel-edge:#A87E00;--red:#C9342C;--red-tint:#FCE4E1;
--can:#6B7580;--can-bg:#E3E7EA;--can-ink:#3C4650;--okc:#D9DEE3;--neutral:#8A949E;--total:#AEB7C0;--dot-none:#C9CFD5;--heat-empty:#F1F3F5;--shadow:rgba(27,37,48,0.16);
--h0:#EDF4FD;--h1:#CDE2FB;--h2:#9EC5F4;--h3:#6DA7EC;--h4:#3987E5;--h5:#1C5CAB;--h6:#0D366B;--h0t:#1B2530;--h1t:#1B2530;--h2t:#1B2530;--h3t:#1B2530;--h4t:#0B141C;--h5t:#FFFFFF;--h6t:#FFFFFF}
:root[data-theme="dark"]{color-scheme:dark;--ground:#11151A;--panel:#1A2027;--bar:#161B22;--ink:#E9EDF1;--ink2:#B8C1CA;--muted:#93A0AC;--line:#2C343D;--grid:#262D35;--axis:#3D4752;--ctl:#3C4651;
--accent:#6AA5E6;--accent-fill:#2A6CBC;--on-fill:#FFFFFF;--sel:#1D3454;--hover:#232B34;--yel:#F2B600;--yel-tint:#3A300F;--yel-edge:#F2B600;--red:#C9342C;--red-tint:#3E1F1C;
--can:#8793A0;--can-bg:#2F3842;--can-ink:#CBD3DB;--okc:#39434E;--neutral:#7F8B97;--total:#5A6672;--dot-none:#39424C;--heat-empty:#20262E;--shadow:rgba(0,0,0,0.55);
--h0:#172433;--h1:#1A3350;--h2:#1D4573;--h3:#245C9C;--h4:#3987E5;--h5:#6DA7EC;--h6:#B7D3F6;--h0t:#B8C1CA;--h1t:#E9EDF1;--h2t:#E9EDF1;--h3t:#FFFFFF;--h4t:#0B141C;--h5t:#0B141C;--h6t:#0B141C}
'''

BASE_CSS = '''
html,body{margin:0;background:var(--ground)}
body{font-family:'Golos Text','Segoe UI',Roboto,Arial,sans-serif;font-size:13px;line-height:1.35;color:var(--ink);font-variant-numeric:tabular-nums;-webkit-text-size-adjust:100%}
#app{min-height:100vh;display:flex;flex-direction:column}
button{font:inherit;color:inherit;margin:0}
input{background:var(--panel);color:var(--ink)}
input::placeholder{color:var(--muted)}
h2{overflow-wrap:anywhere}
.opt:hover,.rowbtn:hover{background:var(--hover) !important}
.day:hover{box-shadow:inset 0 0 0 1px var(--accent)}
.tab:hover{background:var(--hover)}
button:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.mapbox{container-type:inline-size}
@container (max-width:470px){.maplbl{display:none}}
.chartbox{container-type:inline-size}
@container (max-width:440px){.chartbox .plotbox{margin-right:10px !important}.chartbox .endlbl,.chartbox .wkcap{display:none !important}.chartbox .wk:nth-child(even){display:none}}
#app section>div:first-child>*{min-width:0;max-width:100%}
@media (max-width:900px){#app section{min-height:0 !important}}
@media (max-width:760px){.tabs{width:100%}.tab{flex:1 1 0;min-width:0;justify-content:center;padding:8px 6px !important}.tabsub{display:none}
.ddwrap{position:static !important}.pop{left:16px !important;right:16px !important;width:auto !important;max-width:none !important;top:auto !important;margin-top:4px}}
'''


def font_css():
    out = ''
    for sub, rng in (('cyrillic', 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'),
                     ('latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD')):
        b = base64.b64encode(open('%s/golos-text-%s-wght-normal.woff2' % (FONTS, sub), 'rb').read()).decode()
        out += "@font-face{font-family:'Golos Text';font-style:normal;font-display:swap;font-weight:400 900;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n" % (b, rng)
    return out


# ---------- шапка
def header_tpl():
    tabs = ''
    for key, ic, t, sub in (('tabMain', 'clock-3', 'Смена', 'Дежурный руководитель'), ('tabRoad', 'route', 'Дорога', 'Руководитель по дороге'), ('tabAnalyst', 'chart-column', 'Анализ', 'Аналитик дирекции')):
        tabs += ('<button type="button" class="tab" aria-pressed="{{ %s.cur }}" onClick="{{ %s.pick }}" style="display:flex; align-items:center; gap:10px; padding:6px 16px 4px; border:0; '
                 'border-bottom:3px solid {{ %s.line }}; background:transparent; color:{{ %s.color }}; text-align:left; cursor:pointer">'
                 '<span style="display:inline-flex; color:{{ %s.ic }}">%s</span><span style="display:flex; flex-direction:column; gap:1px">'
                 '<span style="font-size:14px; font-weight:600; line-height:18px">%s</span><span class="tabsub" style="font-size:11.5px; line-height:14px; color:#5E6872; white-space:nowrap">%s</span></span></button>'
                 ) % (key, key, key, key, key, G.icon(ic, 18), t, sub)
    leg = ''
    for b, text in ((G.badge('minor', 18), 'Некритично: {{ lg.minor }}'), (G.badge('crit', 18), 'Критично: {{ lg.crit }}'), (G.badge('cancel', 18), 'Отменён')):
        leg += '<span style="display:inline-flex; align-items:center; gap:6px; white-space:nowrap">%s%s</span>' % (b, text)
    theme = ('<button type="button" aria-label="{{ themeLabel }}" title="{{ themeLabel }}" onClick="{{ toggleTheme }}" style="%s; gap:7px">'
             '<sc-if value="{{ isDark }}" hint-placeholder-val="{{ false }}">%s</sc-if><sc-if value="{{ isLight }}" hint-placeholder-val="{{ false }}">%s</sc-if>'
             '<span class="themetxt" style="font-weight:500">{{ themeText }}</span></button>') % (G.BTN, G.icon('sun', 15), G.icon('moon', 15))
    return ('<header style="display:flex; flex-wrap:wrap; align-items:stretch; gap:0 24px; background:#FFFFFF; border-bottom:1px solid %s; padding:0 16px; min-height:52px">'
            '<div style="display:flex; align-items:center; gap:9px; padding:8px 0; color:#1F5FA8">%s<span style="font-size:15px; font-weight:600; white-space:nowrap; color:#1B2530">Пунктуальность движения</span></div>'
            '<nav class="tabs" aria-label="Разделы" style="display:flex; align-items:stretch; gap:2px">%s</nav>'
            '<div style="margin-left:auto; display:flex; flex-wrap:wrap; align-items:center; justify-content:flex-end; gap:6px 16px; padding:8px 0; font-size:12px; color:%s">%s%s</div>'
            '</header>') % (G.LINE, G.icon('train-front', 20), tabs, G.INK2, leg, theme)


RUNTIME = r'''
class DCLogic {
  constructor(props, onChange) { this.props = props || {}; this.state = {}; this._onChange = onChange; }
  setState(p) { this.state = Object.assign({}, this.state, typeof p === 'function' ? p(this.state) : p); if (this._onChange) this._onChange(); }
}
(function () {
  var VOID = { input: 1, br: 1, img: 1, hr: 1 };
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g, ONE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  function lookup(path, scope) {
    if (path === 'true') return true; if (path === 'false') return false;
    var parts = path.split('.'), v, i = scope.length - 1;
    for (; i >= 0; i--) if (parts[0] in scope[i]) { v = scope[i][parts[0]]; break; }
    if (i < 0) return undefined;
    for (var j = 1; j < parts.length; j++) { if (v == null) return undefined; v = v[parts[j]]; }
    return v;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function interp(str, scope) { return str.indexOf('{{') < 0 ? str : str.replace(HOLE, function (m, p) { var v = lookup(p, scope); return v == null ? '' : String(v); }); }
  function render(node, scope, out, ctx) {
    var t = node.nodeType;
    if (t === 3) { out.push(esc(interp(node.nodeValue, scope))); return; }
    if (t !== 1) return;
    var tag = node.localName, kids = node.childNodes, i, m;
    if (tag === 'sc-if') { m = ONE.exec(node.getAttribute('value')); if (lookup(m[1], scope)) for (i = 0; i < kids.length; i++) render(kids[i], scope, out, ctx); return; }
    if (tag === 'sc-for') {
      m = ONE.exec(node.getAttribute('list')); var list = lookup(m[1], scope) || [], as = node.getAttribute('as');
      for (var q = 0; q < list.length; q++) { var fr = {}; fr[as] = list[q]; scope.push(fr); ctx.path.push(q); for (i = 0; i < kids.length; i++) render(kids[i], scope, out, ctx); ctx.path.pop(); scope.pop(); }
      return;
    }
    out.push('<' + tag);
    var at = node.attributes;
    for (i = 0; i < at.length; i++) {
      var name = at[i].name, val = at[i].value;
      if (name.indexOf('hint-') === 0) continue;
      if (name === 'onclick' || name === 'onchange') {
        m = ONE.exec(val); var fn = m && lookup(m[1], scope);
        if (typeof fn === 'function') { ctx.handlers.push(fn); out.push(' data-' + (name === 'onclick' ? 'c' : 'i') + '="' + (ctx.handlers.length - 1) + '" data-k="' + esc(m[1] + ':' + ctx.path.join('.')) + '"'); }
        continue;
      }
      if (name === 'autofocus') { out.push(' data-af="1"'); continue; }
      out.push(' ' + name + '="' + esc(interp(val, scope)) + '"');
    }
    out.push('>');
    if (VOID[tag]) return;
    for (i = 0; i < kids.length; i++) render(kids[i], scope, out, ctx);
    out.push('</' + tag + '>');
  }

  var root = document.getElementById('app'), html = document.documentElement;
  var TPL = { head: document.getElementById('tpl-head').content, main: document.getElementById('tpl-main').content, road: document.getElementById('tpl-road').content, analyst: document.getElementById('tpl-analyst').content };
  var LOGIC = { main: MainLogic, road: RoadLogic, analyst: AnalystLogic }, comps = {}, handlers = [], pending = false, hadAf = false;
  var store = { get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} } };
  var tab = (location.hash || '').replace('#', ''); if (!LOGIC[tab]) tab = 'main';
  var theme = store.get('rail-theme') === 'light' ? 'light' : 'dark';
  html.setAttribute('data-theme', theme);
  function schedule() { if (pending) return; pending = true; (window.requestAnimationFrame || setTimeout)(function () { pending = false; draw(); }); }
  function comp(t) { if (!comps[t]) comps[t] = new LOGIC[t]({}, schedule); return comps[t]; }
  function tabVals(t) {
    var on = t === tab;
    return { cur: on ? 'true' : 'false', color: on ? 'var(--ink)' : 'var(--ink2)', line: on ? 'var(--accent)' : 'transparent', ic: on ? 'var(--accent)' : 'var(--muted)',
      pick: function () { if (tab === t) return; var c = comps[tab]; if (c && c.state.open) c.state = Object.assign({}, c.state, { open: null }); tab = t; try { history.replaceState(null, '', '#' + t); } catch (e) {} draw(); window.scrollTo(0, 0); } };
  }
  function draw() {
    var vals = comp(tab).renderVals();
    var appv = { tabMain: tabVals('main'), tabRoad: tabVals('road'), tabAnalyst: tabVals('analyst'), isDark: theme === 'dark', isLight: theme !== 'dark',
      themeLabel: theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему', themeText: theme === 'dark' ? 'Светлая' : 'Тёмная',
      toggleTheme: function () { theme = theme === 'dark' ? 'light' : 'dark'; html.setAttribute('data-theme', theme); store.set('rail-theme', theme); draw(); } };
    var scope = [appv, vals], out = [], ctx = { handlers: [], path: [] }, i, k;
    k = TPL.head.childNodes; for (i = 0; i < k.length; i++) render(k[i], scope, out, ctx);
    out.push('<div style="position:relative; flex:1; display:flex; flex-direction:column">');
    k = TPL[tab].childNodes; for (i = 0; i < k.length; i++) render(k[i], scope, out, ctx);
    out.push('</div>');
    var ae = document.activeElement, fk = null, sel = null;
    if (ae && root.contains(ae) && ae.getAttribute('data-k')) { fk = ae.getAttribute('data-k'); if (ae.tagName === 'INPUT') { try { sel = [ae.selectionStart, ae.selectionEnd]; } catch (e) {} } }
    var sc = [], els = root.querySelectorAll('[data-sk]');
    for (i = 0; i < els.length; i++) sc.push([els[i].getAttribute('data-sk'), els[i].scrollLeft, els[i].scrollTop]);
    root.innerHTML = out.join(''); handlers = ctx.handlers;
    for (i = 0; i < sc.length; i++) { var e2 = root.querySelector('[data-sk="' + sc[i][0] + '"]'); if (e2) { e2.scrollLeft = sc[i][1]; e2.scrollTop = sc[i][2]; } }
    var af = root.querySelector('[data-af]');
    if (af && !hadAf) { af.focus(); }
    else if (fk) { var all = root.querySelectorAll('[data-k]'); for (i = 0; i < all.length; i++) if (all[i].getAttribute('data-k') === fk) { all[i].focus(); if (sel && all[i].tagName === 'INPUT') { try { all[i].setSelectionRange(sel[0], sel[1]); } catch (e) {} } break; } }
    hadAf = !!af;
  }
  function closest(el, attr) { while (el && el !== root) { if (el.getAttribute && el.getAttribute(attr) != null) return el; el = el.parentNode; } return null; }
  root.addEventListener('click', function (e) { var el = closest(e.target, 'data-c'); if (el) { var fn = handlers[+el.getAttribute('data-c')]; if (fn) fn(e); } });
  root.addEventListener('input', function (e) { var el = closest(e.target, 'data-i'); if (el) { var fn = handlers[+el.getAttribute('data-i')]; if (fn) fn(e); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var c = comps[tab]; if (c && c.state.open) c.setState({ open: null, stQuery: '' }); } });
  window.addEventListener('hashchange', function () { var t = (location.hash || '').replace('#', ''); if (LOGIC[t] && t !== tab) { tab = t; draw(); } });
  draw();
})();
'''


def logic(name, pack, cls):
    D = json.load(open(os.path.join(os.environ.get('PACK_DIR', '.'), '%s.json' % pack), encoding='utf-8'))
    D['causeShort'] = [G2.CAUSE_SHORT.get(c, c) for c in D['causes']]
    D['types'] = [G.short_type(t) for t in D['types']]
    D.pop('base', None)
    data = json.dumps(D, ensure_ascii=False, separators=(',', ':'))
    assert '</' not in data and '<!--' not in data
    src = open(os.path.join(JS, name), encoding='utf-8').read()
    shared = open(os.path.join(JS, 'shared.js'), encoding='utf-8').read()

    def rep(s, a, b):
        assert s.count(a) == 1, (name, a[:60], s.count(a)); return s.replace(a, b)
    shared = rep(shared, "bg: on ? '#1F5FA8' : '#FFFFFF', color: on ? '#FFFFFF' : '#1B2530'", "bg: on ? 'var(--accent-fill)' : 'var(--panel)', color: on ? 'var(--on-fill)' : 'var(--ink)'")
    if name == 'logic_main.js':
        src = rep(src, "bg: on ? '#1F5FA8' : 'transparent', color: on ? '#FFFFFF' : '#1B2530'", "bg: on ? 'var(--accent-fill)' : 'transparent', color: on ? 'var(--on-fill)' : 'var(--ink)'")
    if name == 'logic_analyst.js':
        a = src.index('const BINS = '); b = src.index('];', a) + 2
        src = src[:a] + ("const BINS = [[5, 'var(--h0)', 'var(--h0t)'], [10, 'var(--h1)', 'var(--h1t)'], [20, 'var(--h2)', 'var(--h2t)'], [30, 'var(--h3)', 'var(--h3t)'], "
                         "[45, 'var(--h4)', 'var(--h4t)'], [55, 'var(--h5)', 'var(--h5t)'], [1e9, 'var(--h6)', 'var(--h6t)']];") + src[b:]
        src = rep(src, "let bg = '#F1F3F5', fg = '#5E6872';", "let bg = 'var(--heat-empty)', fg = 'var(--muted)';")
    src = src.replace('/*SHARED*/', shared)
    src = themify(src, name)
    assert src.count('class Component extends DCLogic') == 1
    return src.replace('class Component extends DCLogic', 'class %s extends DCLogic' % cls).replace('/*DATA*/', data)


def build(extra_css=''):
    G2.topbar = lambda active: ''
    tpls = {}
    for key in ('main', 'road', 'analyst'):
        t = G2.BACKDROP + G2.BOARDS[key][2]()
        c = G2.Chk(); c.feed(t)
        assert not c.err and not c.stack, (key, c.err[:5], c.stack[:5])
        tpls[key] = themify(t, key)
    head = header_tpl()
    c = G2.Chk(); c.feed(head); assert not c.err and not c.stack, ('head', c.err[:5])
    head = themify(head, 'head')
    cut = RUNTIME.index('(function () {')
    js = '\n'.join([RUNTIME[:cut], logic('logic_main.js', 'pack_t1', 'MainLogic'), logic('logic_road.js', 'pack_t2', 'RoadLogic'), logic('logic_analyst.js', 'pack_t3', 'AnalystLogic'), RUNTIME[cut:]])
    assert '</script' not in js.lower()
    html_ = ('<!doctype html>\n<html lang="ru" data-theme="dark">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
             '<title>Пунктуальность движения поездов</title>\n'
             '<!-- Иконки: Lucide (lucide.dev), лицензия ISC. Шрифт: Golos Text, SIL Open Font License 1.1. -->\n'
             '<style>\n%s%s%s%s</style>\n</head>\n<body>\n<div id="app"></div>\n'
             '<template id="tpl-head">%s</template>\n<template id="tpl-main">%s</template>\n<template id="tpl-road">%s</template>\n<template id="tpl-analyst">%s</template>\n'
             '<script>\n%s\n</script>\n</body>\n</html>\n') % (font_css(), THEME_CSS, BASE_CSS, extra_css, head, tpls['main'], tpls['road'], tpls['analyst'], js)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, 'w', encoding='utf-8').write(html_)
    print(OUT, len(html_.encode('utf-8')), 'bytes')


if __name__ == '__main__':
    css = open(os.path.join(JS, '..', 'extra.css'), encoding='utf-8').read() if os.path.exists(os.path.join(JS, '..', 'extra.css')) else ''
    build(css)
