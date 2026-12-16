// Строка запроса: разбор фразы правилами (без ИИ) и готовые отчёты по текущему экрану
var RailAssist = (function () {
  'use strict';
  var MG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var MRX = '(январ\\S{0,2}|феврал\\S{0,2}|март\\S{0,2}|апрел\\S{0,2}|ма(?:й|я|е|ю|ем)|июн\\S{0,2}|июл\\S{0,2}|август\\S{0,2}|сентябр\\S{0,2}|октябр\\S{0,2}|ноябр\\S{0,2}|декабр\\S{0,2})';
  var MST = ['январ', 'феврал', 'март', 'апрел', 'ма', 'июн', 'июл', 'август', 'сентябр', 'октябр', 'ноябр', 'декабр'];
  var TGN = ['пассажирские', 'грузовые', 'прочие'];
  var TAB = { main: 'За день', road: 'По дороге', analyst: 'Сравнение' };

  function norm(s) {
    return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[«»"'“”„()\[\]{},;!?]/g, ' ').replace(/[—–]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function monthOf(w) { var best = -1; for (var m = 0; m < 12; m++) if (w.indexOf(MST[m]) === 0 && (best < 0 || MST[m].length > MST[best].length)) best = m; return best; }
  function cp(a, b) { var n = Math.min(a.length, b.length), i = 0; while (i < n && a.charCodeAt(i) === b.charCodeAt(i)) i++; return i; }
  // похожесть слова запроса и слова названия с учётом падежных окончаний
  function wm(t, w) {
    if (t === w) return 1;
    if (t.length < 4 || w.length < 4) return 0;
    var c = cp(t, w), mx = Math.max(t.length, w.length);
    return c >= 4 && c >= mx - 3 && c / mx >= 0.6 ? c / mx : 0;
  }
  function words(name) {
    return norm(name).replace(/^(ооо|ао|пао|оао|гбук|фгуп)\s+/, '').split(/[\s\-.]+/).filter(Boolean);
  }

  // словари: дороги, станции, перевозчики — один раз на базу
  var dictCache = null;
  function dicts(db) {
    if (dictCache && dictCache.db === db) return dictCache;
    var ents = [], i;
    for (i = 0; i < db.roads.length; i++) ents.push({ cat: 'road', id: i, w: words(db.roads[i]), name: db.roads[i] });
    for (i = 0; i < db.stName.length; i++) ents.push({ cat: 'station', id: i, w: words(db.stName[i]), name: db.stName[i] });
    for (i = 0; i < db.comp.length; i++) ents.push({ cat: 'carrier', id: i, w: words(db.comp[i]), name: db.comp[i] });
    dictCache = { db: db, ents: ents };
    return dictCache;
  }

  // фразы-ключи: s — основы слов подряд; k — что означают
  var CAUSE = [
    [0, [['без', 'причин'], ['причин', 'не', 'указ'], ['не', 'указ', 'причин'], ['причин', 'неизвестн'], ['неизвестн', 'причин'], ['без', 'указан', 'причин']]],
    [1, [['неисправн', 'пут'], ['неисправн', 'инфраструктур'], ['инфраструктур']]],
    [2, [['сцб'], ['сигнализац'], ['светофор'], ['телеуправлен']]],
    [3, [['электроснабжен'], ['контактн']]],
    [4, [['неисправн', 'связ'], ['связ'], ['передач', 'данн']]],
    [5, [['планов', 'работ'], ['ремонт'], ['работ']]],
    [6, [['перекры']]],
    [7, [['организац', 'движен'], ['диспетчер']]],
    [8, [['неисправн', 'подвижн'], ['неисправн', 'вагон'], ['неисправн', 'локомотив'], ['вагон']]],
    [9, [['подач', 'состав'], ['задержк', 'подач']]],
    [10, [['нехватк', 'бригад'], ['нехватк', 'локомотивн'], ['бригад'], ['машинист']]],
    [11, [['стоянк']]],
    [12, [['несоответств'], ['планов', 'услов']]],
    [13, [['рубеж'], ['границ'], ['таможн']]],
    [14, [['внешн'], ['погод'], ['снег'], ['дожд'], ['ветр'], ['ветер'], ['гололед'], ['метел']]],
    [15, [['наезд'], ['препятств'], ['происшеств']]],
    [16, [['нежелательн']]],
    [17, [['автоматическ'], ['зарегистрирова']]]
  ];
  var KEY = [
    [{ ttype: 0 }, [['пассажир'], ['пригородн'], ['электричк']]],
    [{ ttype: 1 }, [['грузов']]],
    [{ ttype: 2 }, [['порожн'], ['локомотив'], ['маневров'], ['хозяйствен'], ['прочи', 'поезд'], ['служебн']]],
    [{ list: 'cancel' }, [['отмен'], ['отменен']]],
    [{ list: 'delay' }, [['опозда'], ['опаздыв'], ['задержк'], ['задерж']]],
    [{ sev: 'crit' }, [['сильн'], ['критичн'], ['крупн'], ['больш', 'опоздан']]],
    [{ sev: 'minor' }, [['небольш'], ['некритичн'], ['мелк']]],
    [{ net: 1 }, [['все', 'дорог'], ['всем', 'дорог'], ['вся', 'сеть'], ['сет']]],
    [{ tab: 'analyst' }, [['сравн'], ['против'], ['vs']]],
    [{ tab: 'road' }, [['недел']]],
    [{ tab: 'main' }, [['смен'], ['сутк'], ['сводк']]],
    [{ view: 'detail' }, [['подробн'], ['детальн'], ['графики']]],
    [{ view: 'simple' }, [['главн'], ['кратк'], ['коротк']]],
    [{ reset: 1 }, [['сброс'], ['очист'], ['без', 'фильтр']]],
    [{ rel: 0 }, [['сегодня']]], [{ rel: -1 }, [['вчера']]], [{ rel: -2 }, [['позавчера']]]
  ];
  var FILL = ['на', 'в', 'во', 'за', 'по', 'с', 'со', 'и', 'или', 'а', 'для', 'от', 'до', 'где', 'что', 'как', 'какие', 'какой', 'каких', 'какая', 'мне', 'нам', 'это', 'эти', 'тот',
    'покажи', 'показать', 'покажите', 'найди', 'найти', 'выведи', 'открой', 'посмотреть', 'хочу', 'нужно', 'надо', 'пожалуйста', 'были', 'было', 'был', 'была', 'есть', 'которые', 'который',
    'поезд', 'поезда', 'поездов', 'поездам', 'поездах', 'рейс', 'рейсы', 'рейсов', 'дорога', 'дороге', 'дороги', 'дорогу', 'дорогой', 'жд', 'ржд', 'станция', 'станции', 'станцию', 'ст',
    'причина', 'причины', 'причине', 'причиной', 'из-за', 'из', 'год', 'года', 'году', 'г', 'мин', 'минут', 'минуты', 'минуту', 'час', 'часа', 'часов', 'период', 'месяц', 'месяца', 'месяце', 'месяцы',
    'день', 'дня', 'дне', 'числа', 'число', 'все', 'всех', 'вся', 'весь', 'только', 'тех', 'тем', 'них', 'их', 'ли', 'же', 'не', 'ни', 'у', 'о', 'об', 'при', 'между', 'чем', 'там', 'тут',
    'данные', 'данных', 'статистика', 'статистику', 'показатели', 'итоги', 'вовремя', 'пунктуальность', 'пунктуальности', 'был', 'когда', 'ситуация', 'ситуацию', 'что-то', 'с', 'ко', 'к'];
  var FILLP = ['перевозчик', 'компани', 'отчет', 'сколько'];
  function isFill(t) { if (FILL.indexOf(t) >= 0) return true; for (var i = 0; i < FILLP.length; i++) if (t.indexOf(FILLP[i]) === 0) return true; return false; }
  function stemAt(toks, i, stems) {
    if (i + stems.length > toks.length) return false;
    for (var j = 0; j < stems.length; j++) if (toks[i + j].indexOf(stems[j]) !== 0) return false;
    return true;
  }

  // ctx: { db, tab, cur: { main: state, road: state, analyst: state }, hi }
  function parse(text, ctx) {
    var db = ctx.db, hi = ctx.hi || 5, src = norm(text), out = { text: text, items: [], notes: [], unknown: [], tab: null, view: null, patch: {}, empty: !src };
    if (!src) return out;
    var f = { date: null, rel: null, months: [], weeks: null, minDl: null, sev: null, list: null, ttype: null, cause: null, road: null, station: null, carrier: null, net: false, tab: null, view: null, reset: false };
    var curMain = ctx.cur.main || {}, curDate = curMain.date == null ? db.defDay : curMain.date, curY = db.dateOf(curDate).getUTCFullYear();
    var anA = ctx.cur.analyst && ctx.cur.analyst.A != null ? ctx.cur.analyst.A : db.defA;
    var s = ' ' + src + ' ', m, re;
    var cut = function (a, b) { s = s.slice(0, a) + ' '.repeat(b - a) + s.slice(b); };
    var yearOf = function (y) { if (!y) return null; y = +y; if (y < 100) y += 2000; return y; };
    // условие на минуты: «больше 15 минут», «от 1 часа», «> 30»
    re = /(больше|более|свыше|дольше|длиннее|>=|>|от|не меньше|не менее|минимум)\s*(\d+(?:[.,]\d+)?)\s*(ч(?:ас(?:а|ов)?)?|мин(?:ут[аы]?)?|м)?(?=\s)/g;
    while ((m = re.exec(s))) {
      var num = parseFloat(m[2].replace(',', '.')), unit = m[3] || '', strict = /^(больше|более|свыше|дольше|длиннее|>)$/.test(m[1]);
      if (!m[3] && num > 300) continue;
      var mins = Math.round(unit.charAt(0) === 'ч' ? num * 60 : num);
      f.minDl = strict ? mins + 1 : mins; f.minTxt = (strict ? 'больше ' : 'от ') + (unit.charAt(0) === 'ч' ? (num + ' ч') : mins + ' мин');
      cut(m.index, m.index + m[0].length); re.lastIndex = 0;
    }
    // даты: 12.10.2023, 12.10.23, 12.10
    re = /(^|\s)(\d{1,2})\.(\d{1,2})(?:\.(\d{2,4}))?(?=\s)/g;
    while ((m = re.exec(s))) { f.date = { d: +m[2], m: +m[3] - 1, y: yearOf(m[4]) }; cut(m.index, m.index + m[0].length); re.lastIndex = 0; }
    // «12 октября 2023»
    re = new RegExp('(^|\\s)(\\d{1,2})\\s+' + MRX + '(?:\\s+(\\d{4}))?(?:\\s*г(?:ода|\\.)?)?(?=\\s)', 'g');
    while ((m = re.exec(s))) { f.date = { d: +m[2], m: monthOf(m[3]), y: yearOf(m[4]) }; cut(m.index, m.index + m[0].length); re.lastIndex = 0; }
    // месяцы: «июль 2022», «в июле», «июнь»
    re = new RegExp('(^|\\s)' + MRX + '(?:\\s+(\\d{4}))?(?:\\s*г(?:ода|\\.)?)?(?=\\s)', 'g');
    while ((m = re.exec(s))) { f.months.push({ m: monthOf(m[2]), y: yearOf(m[3]) }); cut(m.index, m.index + m[0].length); re.lastIndex = 0; }
    // недели: «4 недели», «8 недель», «за месяц», «за два месяца»
    re = /(^|\s)(\d+|две|два|четыре|восемь)\s+недел\S*/g;
    while ((m = re.exec(s))) { var nw = { 'две': 2, 'два': 2, 'четыре': 4, 'восемь': 8 }[m[2]] || +m[2]; f.weeks = nw <= 4 ? 4 : 8; if (nw !== 4 && nw !== 8) out.notes.push('Период бывает 4 или 8 недель — выбрано ' + f.weeks + '.'); f.tab = f.tab || 'road'; cut(m.index, m.index + m[0].length); re.lastIndex = 0; }
    re = /(^|\s)(?:за\s+)?(два|2)\s+месяц\S*/g;
    while ((m = re.exec(s))) { f.weeks = 8; f.tab = f.tab || 'road'; cut(m.index, m.index + m[0].length); re.lastIndex = 0; }
    if (!f.months.length && !f.date) { re = /(^|\s)за\s+месяц(?=\s)/g; while ((m = re.exec(s))) { f.weeks = 4; f.tab = f.tab || 'road'; cut(m.index, m.index + m[0].length); re.lastIndex = 0; } }
    // одиночный год
    var lone = [];
    re = /(^|\s)(20\d\d)(?:\s*г(?:ода|од|\.)?)?(?=\s)/g;
    while ((m = re.exec(s))) { lone.push(+m[2]); cut(m.index, m.index + m[0].length); re.lastIndex = 0; }

    var toks = s.trim().split(/[\s\-]+/).filter(Boolean), used = toks.map(function () { return false; });
    // кандидаты: ключи, причины, названия; берём самые длинные и точные
    var cand = [], i, j, q;
    for (i = 0; i < toks.length; i++) {
      for (q = 0; q < CAUSE.length; q++) for (j = 0; j < CAUSE[q][1].length; j++) { var cs = CAUSE[q][1][j]; if (stemAt(toks, i, cs)) cand.push({ i: i, n: cs.length, sc: 1, pr: 2, k: { cause: CAUSE[q][0] } }); }
      for (q = 0; q < KEY.length; q++) for (j = 0; j < KEY[q][1].length; j++) { var ks = KEY[q][1][j]; if (stemAt(toks, i, ks)) cand.push({ i: i, n: ks.length, sc: 1, pr: 3, k: KEY[q][0] }); }
    }
    var D = dicts(db);
    for (i = 0; i < toks.length; i++) {
      if (toks[i].length < 3 && !/^\d/.test(toks[i])) continue;
      if (isFill(toks[i]) || /^\d+$/.test(toks[i])) continue;
      for (q = 0; q < D.ents.length; q++) {
        var e = D.ents[q], sum = 0, k = 0;
        for (; k < e.w.length && i + k < toks.length; k++) { var sc = wm(toks[i + k], e.w[k]); if (!sc) break; sum += sc; }
        if (!k) continue;
        if (k < e.w.length && !(e.cat === 'carrier' && e.w[0].length >= 5)) continue;
        cand.push({ i: i, n: k, sc: sum / k * (k / e.w.length), pr: e.cat === 'road' ? 1 : e.cat === 'carrier' ? 1.5 : 0, k: { ent: e } });
      }
    }
    cand.sort(function (a, b) { return b.n - a.n || b.sc - a.sc || b.pr - a.pr || a.i - b.i; });
    var hits = [];
    for (q = 0; q < cand.length; q++) {
      var c = cand[q], free = true;
      for (j = c.i; j < c.i + c.n; j++) if (used[j]) { free = false; break; }
      if (!free) continue;
      for (j = c.i; j < c.i + c.n; j++) used[j] = true;
      hits.push(c);
    }
    hits.sort(function (a, b) { return a.i - b.i; });
    for (q = 0; q < hits.length; q++) {
      var h = hits[q].k;
      if (h.ent) { if (f[h.ent.cat] == null) f[h.ent.cat] = h.ent.id; }
      else if (h.cause != null) { if (f.cause == null) f.cause = h.cause; }
      else if (h.ttype != null) f.ttype = h.ttype;
      else if (h.list) f.list = h.list;
      else if (h.sev) f.sev = h.sev;
      else if (h.net) f.net = true;
      else if (h.tab) f.tab = f.tab === 'analyst' ? 'analyst' : h.tab;
      else if (h.view) f.view = h.view;
      else if (h.reset) f.reset = true;
      else if (h.rel != null) f.rel = h.rel;
    }
    for (i = 0; i < toks.length; i++) if (!used[i] && !isFill(toks[i]) && !/^\d+$/.test(toks[i]) && toks[i].length > 1) out.unknown.push(toks[i]);
    if (lone.length && !f.months.length && !f.date) out.unknown.push(String(lone[0]));
    if (lone.length) for (i = 0; i < f.months.length; i++) if (f.months[i].y == null) f.months[i].y = lone[Math.min(i, lone.length - 1)];
    // «июнь и май 2021»: месяц без года берёт год соседнего
    for (i = 0; i < f.months.length; i++) if (f.months[i].y == null) {
      for (j = i + 1; j < f.months.length; j++) if (f.months[j].y != null) { f.months[i].y = f.months[j].y; break; }
      if (f.months[i].y == null) for (j = i - 1; j >= 0; j--) if (f.months[j].y != null) { f.months[i].y = f.months[j].y; break; }
    }
    if (f.date && f.date.y == null && lone.length) f.date.y = lone[0];

    // ---- вкладка
    var tab = f.tab;
    if (!tab) {
      if (f.months.length >= 2) tab = 'analyst';
      else if (f.date || f.rel != null) tab = 'main';
      else if (f.months.length === 1 && f.station == null && f.minDl == null) tab = ctx.tab === 'road' ? 'road' : 'analyst';
      else if (f.station != null || f.minDl != null || f.list || f.sev) tab = ctx.tab === 'analyst' && f.list === 'cancel' && f.station == null ? 'analyst' : 'main';
      else if (f.weeks) tab = 'road';
      else tab = ctx.tab;
    }
    if (tab === 'analyst' && !f.months.length && (f.date || f.rel != null)) tab = 'main';
    if (tab !== 'main' && f.station != null) { out.notes.push('Станция есть только на вкладке «За день» — открыл её.'); tab = 'main'; }
    if (tab === 'main' && f.months.length >= 2) tab = 'analyst';
    out.tab = tab; out.view = f.view;
    var it = function (k, v, off) { out.items.push({ k: k, v: v, off: !!off }); };
    var cur = ctx.cur[tab] || {}, P = out.patch;
    if (tab !== ctx.tab) it('Вкладка', TAB[tab]);

    // ---- дата и период
    var dayIdx = null, dayTxt = '';
    if (f.date) {
      var y = f.date.y == null ? curY : f.date.y, ok = f.date.m >= 0 && f.date.m < 12 && f.date.d >= 1 && f.date.d <= 31;
      var di = ok ? db.idx(y, f.date.m + 1, f.date.d) : -1;
      if (!ok || db.dateOf(di).getUTCDate() !== f.date.d) out.notes.push('Такой даты нет в календаре.');
      else if (di < 0 || di > db.last) out.notes.push('Данные есть только ' + db.rangeDays + '.');
      else { dayIdx = di; dayTxt = f.date.d + ' ' + MG[f.date.m] + ' ' + y; }
    } else if (f.rel != null) {
      var base = tab === 'road' && ctx.cur.road && ctx.cur.road.end != null ? ctx.cur.road.end : curDate;
      dayIdx = Math.max(0, Math.min(db.last, base + f.rel));
      var dd = db.dateOf(dayIdx);
      dayTxt = dd.getUTCDate() + ' ' + MG[dd.getUTCMonth()] + ' ' + dd.getUTCFullYear() + (f.rel ? ' (' + (f.rel === -1 ? 'день' : 'два дня') + ' до выбранного)' : ' (выбранный день)');
    }
    var ym = function (o, dflt) { var y2 = o.y == null ? dflt : o.y; var v = (y2 - db.y0) * 12 + o.m; return v >= 0 && v < db.months ? v : null; };
    if (tab === 'main') {
      if (dayIdx != null) { P.date = dayIdx; P.calM = null; it('Дата', dayTxt); }
      else if (f.months.length) {
        var mm = ym(f.months[0], curY);
        if (mm != null) { P.date = db.mStart[mm]; P.calM = null; it('Дата', '1 ' + MG[mm % 12] + ' ' + (db.y0 + Math.floor(mm / 12))); out.notes.push('Для дня указан только месяц — открыл его первое число.'); }
      }
    } else if (tab === 'road') {
      if (dayIdx != null) { P.end = dayIdx; P.calM = null; it('Период до', dayTxt); }
      else if (f.months.length) {
        var mr = ym(f.months[0], curY);
        if (mr != null) { P.end = db.mStart[mr + 1] - 1; P.calM = null; it('Период до', 'конца ' + MG[mr % 12] + ' ' + (db.y0 + Math.floor(mr / 12))); }
      }
      if (f.weeks) { P.weeks = f.weeks; it('Период', f.weeks + ' недел' + (f.weeks === 4 ? 'и' : 'ь')); }
    } else {
      var aY = db.y0 + Math.floor(anA / 12);
      if (f.months.length) {
        var a = ym(f.months[0], aY);
        if (a == null) out.notes.push('Данные есть только ' + db.rangeMonths + '.');
        else {
          P.A = a;
          var b = f.months.length > 1 ? ym(f.months[1], f.months[1].y == null ? db.y0 + Math.floor(a / 12) : null) : (a > 0 ? a - 1 : null);
          if (f.months.length > 1 && b == null) out.notes.push('Второй месяц вне данных — сравниваю с предыдущим.');
          if (b == null) b = a > 0 ? a - 1 : a + 1;
          P.B = b; P.page = 0; P.pk = null;
          it('Сравнить', db.ymName(a) + ' и ' + db.ymName(b));
        }
      } else if (dayIdx != null) out.notes.push('Для сравнения нужен месяц, а не день.');
    }

    // ---- фильтры
    var NUL = { main: { road: null, station: null, cause: null, ttype: null, carrier: null, minDl: null, tab: 'delay', page: 0 },
      road: { carrier: null, cause: null, ttype: null }, analyst: { road: null, carrier: null, cause: null, pk: null, seg: null, page: 0 } }[tab];
    var had = false;
    for (var key in NUL) if (key !== 'tab' && key !== 'page' && cur[key] != null) had = true;
    for (key in NUL) if (!(key in P)) P[key] = NUL[key];
    if (f.reset) { out.items.push({ k: 'Фильтры', v: 'сброшены', off: false }); }
    if (f.road != null) {
      P.road = f.road; it('Дорога', db.roads[f.road]);
    } else if (f.net) {
      if (tab === 'road') { out.notes.push('На вкладке «По дороге» нужна одна дорога — оставил ' + db.roads[cur.road == null ? db.defRoad : cur.road] + '.'); }
      else it('Дороги', 'все');
    }
    if (f.station != null) { P.station = f.station; it('Станция', db.stName[f.station]); if (f.road == null) P.road = null; }
    if (f.cause != null) { P.cause = f.cause; it('Причина', f.cause === 0 ? 'не указана' : db.causeShort[f.cause - 1]); }
    if (f.carrier != null) { P.carrier = f.carrier; it('Перевозчик', db.comp[f.carrier]); }
    if (f.ttype != null) {
      if (tab === 'analyst') it('Поезда', TGN[f.ttype], true), out.notes.push('Тип поезда на вкладке «Сравнение» не выбирается.');
      else { P.ttype = f.ttype; it('Поезда', TGN[f.ttype]); }
    }
    if (f.sev === 'crit' && f.minDl == null) { f.minDl = hi + 1; f.minTxt = 'больше ' + hi + ' мин'; }
    if (f.minDl != null || f.list || f.sev === 'minor') {
      if (tab === 'main') {
        if (f.minDl != null) { P.minDl = f.minDl; P.tab = 'delay'; it('Опоздание', f.minTxt); }
        else if (f.list) { P.tab = f.list; it('Список', f.list === 'cancel' ? 'отменённые' : 'опоздавшие'); }
        if (f.sev === 'minor') { P.tab = 'delay'; out.notes.push('Небольшие опоздания отдельно не отбираются — показаны все опоздавшие.'); }
        if (f.list === 'cancel' && f.minDl != null) out.notes.push('Отмены и опоздания сразу не показываются — показал опоздавшие.');
      } else if (tab === 'analyst' && f.list === 'cancel' && f.minDl == null) { P.metric = 'canc'; it('Показатель', 'доля отмен'); }
      else if (f.minDl != null) { it('Опоздание', f.minTxt, true); out.notes.push('Порог опоздания работает только в списке поездов на вкладке «За день».'); }
    }
    if (f.view) it('Вид', f.view === 'detail' ? 'подробно' : 'главное');
    if (had && !f.reset) out.notes.push('Прежние фильтры этой вкладки заменены запросом.');
    if (!out.items.length && !out.notes.length) out.notes.push('Не нашёл в запросе ни дороги, ни даты, ни другого фильтра.');
    out.ok = out.items.some(function (x) { return !x.off; }) || f.reset;
    return out;
  }

  // ---------- отчёты: только из уже посчитанных значений экрана
  function plain(s) { return String(s == null ? '' : s).replace(/[  ]/g, ' '); }
  function pl(n, a, b, c) { n = Math.abs(n); var t = n % 100, u = n % 10; return t > 10 && t < 20 ? c : u === 1 ? a : u > 1 && u < 5 ? b : c; }
  function filtersLine(chips) { return chips && chips.length ? chips.map(function (c) { return c.label; }).join('; ') : ''; }

  function reportMain(v) {
    var S = [], ti = v.ti, xm = v.xm || {};
    S.push({ h: 'Итог', p: [v.say.lead + ' ' + v.say.sub] });
    if (v.attention && v.attention.length) S.push({ h: 'Требует внимания', li: v.attention.map(function (x) { return x.main + ' — ' + x.usual.replace('дорога; ', ''); }) });
    S.push({ h: 'Показатели', li: [
      'Вовремя: ' + ti.ot + '% (' + ti.otSub + '); ' + ti.otCmp + '.' + (ti.otX ? ' Без учёта отмен: ' + ti.otX.replace('без учёта отмен: ', '') + '.' : ''),
      'Отменено: ' + ti.canc + '% (' + ti.cancSub + ')' + (ti.cancX ? ', из них ' + ti.cancX.replace(' · ', ', ') : '') + '; ' + ti.cancCmp + '.',
      'Опоздали: ' + ti.late + ' (сильно — ' + ti.crit + ', немного — ' + ti.minor + '); ' + ti.lateCmp + '.'
    ] });
    var worst = (v.roadsV || []).filter(function (r) { return r.n > 0; }).slice(0, 3).map(function (r) { return r.name + ' — вовремя ' + r.pct + ' (' + r.n + ' рейсов)'; });
    var st = (v.stations || []).slice(0, 3).map(function (s) { var p = []; if (s.crit) p.push('сильных опозданий ' + s.crit); if (s.minor) p.push('небольших ' + s.minor); if (s.canc) p.push('отмен ' + s.canc); return s.name + ' (' + s.road + '): ' + p.join(', '); });
    if (worst.length || st.length) S.push({ h: 'Где хуже всего', li: worst.map(function (x) { return 'Дорога ' + x; }).concat(st.map(function (x) { return 'Станция ' + x; })) });
    var top = (v.topLate || []).map(function (t) { return 'Поезд ' + t.train + ', ' + t.station + ' (' + t.road + '): ' + t.delay + ', причина — ' + t.cause; });
    if (top.length) S.push({ h: 'Крупнейшие опоздания', li: top });
    var ca = (v.causes || []).slice(0, 4).map(function (c) { return c.full + ' — ' + c.n; });
    S.push({ h: 'Причины', li: ca.length ? ca : ['Причины не записаны.'], p: v.causeNote ? [v.causeNote] : [] });
    S.push({ h: 'Когда и насколько', p: [v.hoursNote, v.trendNote, v.ladderNote].filter(Boolean) });
    return { title: 'Сводка за ' + v.dateHuman, sub: filtersLine(v.repChips), sections: S };
  }
  function reportRoad(v) {
    var S = [], ti = v.ti, R = v.raw;
    S.push({ h: 'Итог', p: [v.say.lead + ' ' + v.say.sub] });
    S.push({ h: 'Показатели', li: [
      'Вовремя: ' + ti.ot + '% (' + ti.otSub + '; ' + ti.otCmp + ').' + (ti.otX ? ' Без учёта отмен: ' + ti.otX.replace('без учёта отмен: ', '') + '.' : ''),
      'Место среди дорог: ' + ti.rank + ' ' + ti.rankSub.replace(', 1-е место — лучшее', '') + ' (' + ti.rankCmp + ').',
      'Отменено: ' + ti.canc + '% (' + ti.cancSub + ')' + (ti.cancX ? ', из них ' + ti.cancX.replace(' · ', ', ') : '') + '; ' + ti.cancCmp + '.'
    ] });
    S.push({ h: 'Опоздания', p: [v.wbarsNote, v.whNote].filter(Boolean) });
    var tr = (v.trains || []).slice(0, 5).map(function (t) { return 'Поезд ' + t.no + ' (' + t.kind + '): опоздал ' + (t.crit + t.minor) + ' ' + pl(t.crit + t.minor, 'раз', 'раза', 'раз') + ' из ' + t.n + ', сильно — ' + t.crit; });
    if (tr.length) S.push({ h: 'Поезда, которые опаздывали чаще', li: tr });
    var st = (v.stations || []).slice(0, 3).map(function (s) { return s.name + ': ' + s.total + ' ' + pl(+s.total, 'опоздание', 'опоздания', 'опозданий') + ', сильных ' + s.crit; });
    if (st.length) S.push({ h: 'Станции', li: st });
    var gr = (v.groups || []).map(function (g) { return g.name + ' — ' + g.pct + ' (' + g.sub + ')'; });
    var ca = (v.causesV || []).slice(0, 3).map(function (c) { return c.full + ' — ' + c.times + ', в среднем ' + c.avg + ' мин'; });
    S.push({ h: 'Причины', li: gr.concat(ca).length ? gr.concat(ca) : ['Причины не записаны.'], p: v.groupsNote ? [v.groupsNote] : [] });
    var co = (v.carriersV || []).slice(0, 4).map(function (c) { return c.name + ' — вовремя ' + c.pct + ', ' + c.canc; });
    if (co.length) S.push({ h: 'Перевозчики', li: co });
    return { title: v.roadName + ' дорога, ' + v.periodLabel.split(',')[0], sub: [R.typeName ? 'Поезда: ' + R.typeName.toLowerCase() : '', filtersLine(v.chips)].filter(Boolean).join('; '), sections: S };
  }
  function reportAnalyst(v) {
    var S = [], ti = v.ti;
    S.push({ h: 'Итог', p: [v.say.lead + ' ' + v.say.sub] });
    S.push({ h: 'Показатели, ' + v.aName, li: [
      'Вовремя: ' + ti.ot + '% (' + ti.otSub + ').' + (ti.otX ? ' Без учёта отмен: ' + ti.otX.replace('без учёта отмен: ', '') + '.' : ''),
      'Отменено: ' + ti.canc + '% (' + ti.cancSub + ')' + (ti.cancX ? ', из них ' + ti.cancX.replace(' · ', ', ') : '') + '.',
      'Всего рейсов: ' + ti.n + ' (' + ti.nSub + ').'
    ] });
    var pa = (v.partsV || []).slice(0, 5).map(function (p) { return p.name + ': ' + p.val + ' на 100 рейсов'; });
    if (pa.length) S.push({ h: 'Что сильнее всего изменило результат', li: pa, p: ['Минус — стало хуже, плюс — лучше.'] });
    var rd = (v.roadsAB || []).slice(0, 3).map(function (r) { return r.name + ': ' + r.aTxt + ' (' + r.dTxt + ')'; });
    if (rd.length) S.push({ h: 'Дороги с самым сильным ухудшением', li: rd });
    S.push({ h: 'Опоздания и динамика', p: [v.ladderNote2, v.daily && v.daily.note, v.yr && v.yr.note].filter(Boolean) });
    var dq = (v.dq || []).map(function (d) { return d.name + ': ' + d.a + ' (' + v.bShort + ': ' + d.b + ')'; });
    if (dq.length) S.push({ h: 'Полнота данных', li: dq });
    return { title: 'Сравнение: ' + v.aName + ' и ' + v.bName, sub: filtersLine(v.chipsS), sections: S };
  }
  function report(tab, v) {
    var r = tab === 'schedule' ? v.report : tab === 'road' ? reportRoad(v) : tab === 'analyst' ? reportAnalyst(v) : reportMain(v);
    r.sections.forEach(function (x) { x.p = (x.p || []).map(plain); x.li = (x.li || []).map(plain); });
    r.title = plain(r.title); r.sub = plain(r.sub);
    return r;
  }
  function reportText(r) {
    var out = [r.title];
    if (r.sub) out.push('Условия: ' + r.sub);
    r.sections.forEach(function (x) {
      out.push('', x.h.toUpperCase ? x.h : x.h);
      x.li.forEach(function (l) { out.push('— ' + l); });
      x.p.forEach(function (p) { out.push(p); });
    });
    out.push('', 'Источник: дашборд «Мониторинг пунктуальности».');
    return out.join('\n');
  }
  var EXAMPLES = { main: ['грузовые на Московской вчера', 'опоздания больше 15 минут 12 октября', 'отмены без причины в Мытищах'],
    road: ['Октябрьская дорога, 4 недели до 10 марта 2019', 'пассажирские на Московской за 8 недель', 'плановые работы на Северной'],
    analyst: ['сравни июль 2023 с июлем 2022', 'отмены в декабре 2019', 'Московская, июнь и май 2021'] };
  return { parse: parse, report: report, reportText: reportText, norm: norm, EXAMPLES: EXAMPLES };
})();
