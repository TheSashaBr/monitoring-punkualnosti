# Простой вид: единый HTML, три вкладки, ползунок темы, меньше блоков и простые слова
import sys, os, re
from pathlib import Path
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


SOURCE = Path(__file__).resolve().parent


def template(name):
    return (SOURCE / 'templates' / (name + '.html')).read_text(encoding='utf-8').strip()


HEAD = template('header')
MAIN = template('main')
ROAD = template('road')
ANALYST = template('analyst')
SCHEDULE = template('schedule')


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

for sheet in ('day.css', 'road.css', 'compare.css', 'ml/style.css', 'dashboard.css', 'schedule.css'):
    CSS += (SOURCE / sheet).read_text(encoding='utf-8')

RUNTIME = G3.RUNTIME


def runtime():
    r = RUNTIME

    def rep1(a, b):
        nonlocal r
        assert r.count(a) == 1, a[:60]
        r = r.replace(a, b)
    rep1("var LOGIC = { main: MainLogic, road: RoadLogic, analyst: AnalystLogic }",
         "var LOGIC = { main: MainLogic2, road: RoadLogic2, analyst: AnalystLogic2, schedule: ScheduleLogic }, PROPS = { main: { pageSize: 5 }, road: {}, analyst: { pageSize: 5, defaultDim: 'cause' } }, view = 'simple', tipEl = null")
    rep1("analyst: document.getElementById('tpl-analyst').content", "analyst: document.getElementById('tpl-analyst').content, schedule: document.getElementById('tpl-schedule').content")
    rep1("tabAnalyst: tabVals('analyst')", "tabAnalyst: tabVals('analyst'), tabSchedule: tabVals('schedule')")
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
    rep1("if (!LOGIC[tab])", "if (!Object.hasOwn(LOGIC, tab))")
    rep1("tab = t; try", "tab = t; view = 'simple'; try")
    rep1("if (LOGIC[t] && t !== tab) { tab = t; draw();",
         "if (Object.hasOwn(LOGIC, t) && t !== tab) { tab = t; view = 'simple'; draw(); window.scrollTo(0, 0);")
    rep1("view = key; draw();", "view = key; draw(); window.scrollTo(0, 0); var b = root.querySelector('.more-btn'); if (b) b.focus({preventScroll:true});")
    rep1("var scope = [appv, vals]", "designValues(tab, view, comp(tab), vals); var scope = [appv, vals]")
    rep1("handlers = ctx.handlers;", "handlers = ctx.handlers; mountDashboard(tab, view, vals);")
    tip = icons(RB.rd('assist_ui.js') + RB.rd('report_ui.js')) + '\n'.join(RB.rd(name) for name in (
        'forecast.js', 'graph_tabs.js', 'graphs.js', 'design.js')) + r"""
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
.upd{display:block;margin:0 auto 20px;max-width:90%;min-height:40px;padding:8px 16px;border:1px solid var(--ctl);border-radius:9px;background:var(--panel);color:var(--ink2);font:inherit;font-size:14px;cursor:pointer}
.upd:hover{background:var(--hover)}
@media print{.upd{display:none}}
"""


def templates():
    tpls = {}
    for key, t in (('head', HEAD), ('main', MAIN), ('road', ROAD), ('analyst', ANALYST), ('schedule', SCHEDULE)):
        t = icons(t)
        assert '[[' not in t, key
        b = Bal(); b.feed(t); assert not b.err and not b.st, (key, b.err[:5], b.st[:5])
        tpls[key] = t
    return ''.join(f'<template id="tpl-{key}">{body}</template>\n' for key, body in tpls.items())


def app_js(embed):
    r = runtime(); cut = r.index('(function () {')
    app = r[cut:]
    if not embed:   # дашборд стартует после загрузки данных
        assert app.rstrip().endswith('})();')
        app = 'function startApp() {' + app[len('(function () {'):app.rstrip().rindex('})();')] + '}\n' + BOOT
    js = '\n'.join([r[:cut], RB.prelude(embed), logic4('logic_main.js', 'MainLogic'), logic4('logic_road.js', 'RoadLogic'), logic4('logic_analyst.js', 'AnalystLogic'),
                    RB.rd('v2.js'), RB.rd('assist.js'), RB.rd('schedule_model.js'), RB.rd('schedule.js'), app])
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
    # До входа доступны только login.html и password.js. Стили и графика встроены.
    source = Path(__file__).parent
    login = icons((source / 'login.html').read_text(encoding='utf-8'))
    login = login.replace('[[login-fonts]]', G3.font_css())
    login = login.replace('[[login-train]]', (source / 'login-train.svg').read_text(encoding='utf-8'))
    (Path(dist) / 'login.html').write_text(login, encoding='utf-8')
    shutil.copyfile(source / 'password.js', Path(dist) / 'password.js')
    build_ml_page(dist, icons)
    print(dist, 'index.html', len(html_.encode()), 'app.css', len(css.encode()), 'app.js', len(js.encode()))


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'web':
        build_web(sys.argv[2])
    else:
        build(sys.argv[1] if len(sys.argv) > 1 else OUT)
