// Простой вид: формулировки человеческим языком поверх тех же расчётов
const V2 = {
  MG: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  WD: ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'],
  PREP: { 'январь': 'январе', 'февраль': 'феврале', 'март': 'марте', 'апрель': 'апреле', 'май': 'мае', 'июнь': 'июне', 'июль': 'июле', 'август': 'августе', 'сентябрь': 'сентябре', 'октябрь': 'октябре', 'ноябрь': 'ноябре', 'декабрь': 'декабре' },
  // «июль 2022» -> «июле 2022»
  prep: function (name) { const p = String(name).split(' '); p[0] = V2.PREP[p[0]] || p[0]; return p.join(' '); },
  p0: function (v) { return v == null || isNaN(v) ? '—' : String(Math.round(v)); },
  pc: function (v) { return v == null || isNaN(v) ? '—' : Math.round(v) + '%'; },
  // «из N рейсов»: родительный падеж
  gen: function (n) { const a = Math.abs(n) % 100, b = a % 10; return b === 1 && a !== 11 ? 'рейса' : 'рейсов'; },
  // «N рейсов»: именительный
  nom: function (n, one, few, many) { const a = Math.abs(n) % 100, b = a % 10; if (a > 10 && a < 20) return many; if (b === 1) return one; if (b >= 2 && b <= 4) return few; return many; },
  cmp: function (d, ref) {
    if (d >= 5) return 'заметно лучше, чем ' + ref;
    if (d >= 1.5) return 'немного лучше, чем ' + ref;
    if (d > -1.5) return 'примерно так же, как ' + ref;
    if (d > -5) return 'немного хуже, чем ' + ref;
    return 'заметно хуже, чем ' + ref;
  },
  CANC_TIP: 'Полностью — рейс отменён целиком.\nЧастично — поезд отменён на части маршрута.',
  dir: function (d) { return { up: d >= 0.5, down: d <= -0.5, same: d > -0.5 && d < 0.5 }; },
  ints: function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
};

class MainLogic2 extends MainLogic {
  renderVals() {
    const v = super.renderVals(), R = v.raw, s = this.S(), self = this, U = V2;
    const P = function (a) { return a && a.n ? a.on / a.n * 100 : null; }, C = function (a) { return a && a.n ? a.canc / a.n * 100 : null; };
    const L = function (a) { return a ? a.crit + a.minor : null; };
    const d = this.dateOf(R.date), dayTxt = d.getUTCDate() + ' ' + U.MG[d.getUTCMonth()];
    v.dateHuman = dayTxt + ' ' + d.getUTCFullYear() + ', ' + U.WD[d.getUTCDay()];
    const a0 = R.a0, ot = P(a0), ot1 = P(R.a1), ot7 = P(R.a7);
    let lead, sub = '';
    if (!a0.n) lead = dayTxt + ': по выбранным фильтрам рейсов нет.';
    else {
      lead = dayTxt + ': по журналу вовремя прошли ' + U.p0(ot) + '% рейсов' + (ot1 == null ? '.' : ' — ' + U.cmp(ot - ot1, 'днём раньше') + ' (' + U.p0(ot1) + '%).');
      const late = a0.crit + a0.minor;
      sub = 'За день в журнале ' + U.ints(a0.n) + ' ' + U.nom(a0.n, 'запись', 'записи', 'записей') + ' по станциям. Один поезд может встречаться несколько раз. Отмен: ' + a0.canc + '. Опозданий по времени: ' + late + (late ? ', из них сильных (больше ' + R.hi + ' минут): ' + a0.crit + '.' : '.');
    }
    v.say = { lead: lead, sub: sub };
    const nn = function (x) { return x == null ? '—' : String(x); };
    v.ti = {
      ot: U.p0(ot), otSub: a0.on + ' из ' + a0.n + ' ' + U.gen(a0.n), otCmp: 'вчера ' + U.pc(ot1) + ', неделю назад ' + U.pc(ot7),
      canc: U.p0(C(a0)), cancSub: a0.canc + ' из ' + a0.n + ' ' + U.gen(a0.n), cancCmp: 'вчера ' + U.pc(C(R.a1)) + ', неделю назад ' + U.pc(C(R.a7)),
      late: String(L(a0)), crit: a0.crit, minor: a0.minor, lateCmp: 'вчера ' + nn(L(R.a1)) + ', неделю назад ' + nn(L(R.a7))
    };
    const all = !!s.allRoads, lim = 7;
    v.roadsV = v.roads.slice(0, all ? v.roads.length : lim).map(function (r) {
      return { name: r.name, pct: U.p0(r.otv) + '%', w: Math.max(1, Math.round(r.otv)) + '%', n: r.n, bg: r.bg, fw: r.fw, pick: r.pick,
        tip: r.name + ': вовремя ' + U.p0(r.otv) + '% из ' + r.n + ' ' + U.gen(r.n) + '. Нажмите, чтобы показать только эту дорогу' };
    });
    v.roadsHasMore = v.roads.length > lim; v.roadsCls = all ? 'list cap' : 'list';
    v.roadsMore = all ? 'Показать только ' + lim + ' дорог с худшим результатом' : 'Показать все дороги (' + v.roads.length + ')';
    v.toggleRoads = function () { self.setState({ allRoads: !all }); };
    v.causeNote = v.note.canc ? 'У ' + v.note.cancNo + ' из ' + v.note.canc + ' отмен причина не указана.' : '';
    v.hasCauseNote = !!v.note.canc;
    v.tabA = this.segItem('Опоздали ' + R.nDelay, (s.tab || 'delay') === 'delay', { tab: 'delay', page: 0 });
    v.tabB = this.segItem('Отменены ' + R.nCancel, s.tab === 'cancel', { tab: 'cancel', page: 0 });
    v.tabC = this.segItem('Все ' + R.nAll, s.tab === 'all', { tab: 'all', page: 0 });
    v.hiMin = R.hi; v.loMin = R.lo;
    const X = v.xm, pun = X.known ? (X.known - X.crit) / X.known * 100 : null;
    v.ti.otX = pun == null ? '' : 'без учёта отмен: ' + U.p0(pun) + '%'; v.ti.hasOtX = !!v.ti.otX;
    v.ti.otXTip = 'Пунктуальность без учёта отмен\nИз поездов, которые не отменили и у которых записано время, опоздали не больше чем на ' + R.hi + ' мин: ' + (X.known - X.crit) + ' из ' + X.known + '.\nОтмены считаются отдельно.';
    v.ti.cancX = a0.canc ? 'полностью ' + X.full + ' · частично ' + X.part : ''; v.ti.hasCancX = !!v.ti.cancX;
    v.ti.cancXTip = U.CANC_TIP;
    const nb = v.trend.norm;
    v.trendNote = ot == null ? 'По выбранным условиям рейсов нет.' : !nb ? dayTxt + ': ' + U.p0(ot) + '%. Для сравнения с обычным мало истории.' :
      dayTxt + ': ' + U.p0(ot) + '% — ' + (ot < nb.lo ? 'ниже обычного' : ot > nb.hi ? 'выше обычного' : 'в пределах обычного') + '. По ' + v.trend.wdP + ' обычно ' + U.p0(nb.lo) + '–' + U.p0(nb.hi) + '%.';
    return v;
  }
}

class RoadLogic2 extends RoadLogic {
  renderVals() {
    const v = super.renderVals(), R = v.raw, self = this, U = V2, db = this.db();
    const wk = v.weeksN + ' ' + U.nom(v.weeksN, 'неделю', 'недели', 'недель');
    let lead, sub = '';
    if (R.ot == null) lead = v.roadName + ' дорога: за выбранный период рейсов нет.';
    else {
      lead = v.roadName + ' дорога за ' + wk + ': по журналу вовремя прошли ' + U.p0(R.ot) + '% рейсов.' + (R.otNet == null ? '' : ' За те же недели по всем дорогам — ' + U.p0(R.otNet) + '%.');
      sub = (R.rank ? 'Это ' + R.rank + '-е место из ' + R.rankOf + ' дорог. ' : '') + (R.otPrev == null ? '' : 'За предыдущие ' + wk + ' было ' + U.p0(R.otPrev) + '%.');
    }
    v.say = { lead: lead, sub: sub };
    v.ti = {
      ot: U.p0(R.ot), otSub: 'в среднем по сети ' + U.pc(R.otNet), otCmp: 'за предыдущий период ' + U.pc(R.otPrev),
      rank: R.rank == null ? '—' : String(R.rank), rankSub: 'из ' + R.rankOf + ' дорог, 1-е место — лучшее', rankCmp: R.rankPrev == null ? '' : 'за предыдущий период ' + R.rankPrev + '-е',
      canc: U.p0(R.cp), cancSub: U.ints(R.canc) + ' из ' + U.ints(R.n) + ' ' + U.gen(R.n), cancCmp: 'сеть ' + U.pc(R.cpNet) + ', предыдущий период ' + U.pc(R.cpPrev)
    };
    const X = R.xm, pun = X.known ? (X.known - X.crit) / X.known * 100 : null, punNet = X.knownNet ? (X.knownNet - X.critNet) / X.knownNet * 100 : null;
    v.ti.otX = pun == null ? '' : 'без учёта отмен: ' + U.p0(pun) + '%' + (punNet == null ? '' : ' · сеть ' + U.p0(punNet) + '%'); v.ti.hasOtX = !!v.ti.otX;
    v.ti.otXTip = 'Пунктуальность без учёта отмен\nИз поездов, которые не отменили и у которых записано время, опоздали не больше чем на ' + R.hi + ' мин: ' + U.ints(X.known - X.crit) + ' из ' + U.ints(X.known) + '.\nОтмены считаются отдельно.';
    v.ti.cancX = R.canc ? 'полностью ' + U.ints(X.full) + ' · частично ' + U.ints(X.part) : ''; v.ti.hasCancX = !!v.ti.cancX; v.ti.cancXTip = U.CANC_TIP;
    v.rankV = v.ranking.map(function (r) {
      return { label: r.pos + '. ' + r.name, pct: U.p0(r.v) + '%', w: Math.max(1, Math.round(r.v)) + '%', fill: r.me ? 'var(--accent)' : 'var(--neutral)', bg: r.bg, fw: r.fw, pick: r.pick,
        tip: r.name + ': вовремя ' + U.p0(r.v) + '%. Нажмите, чтобы выбрать эту дорогу' };
    });
    v.causesV = v.causes.slice(0, 5).map(function (c) {
      return { name: c.name, full: c.full, w: c.w, n: c.n, times: c.n + ' ' + U.nom(c.n, 'случай', 'случая', 'случаев'), avg: c.avg, isCrit: c.isCrit, isMinor: c.isMinor, isPlain: c.isPlain, bg: c.bg, fw: c.fw, pick: c.pick };
    });
    v.carriersV = v.carriers.slice(0, 5).map(function (c) {
      return { name: c.name, pct: U.p0(c.otV) + '%', w: Math.max(1, Math.round(c.otV)) + '%', canc: 'отменено ' + U.pc(c.cancV), n: c.n, bg: c.bg, fw: c.fw, pick: c.pick,
        tip: c.name + ': ' + c.n + ' ' + U.gen(c.nV) + ', вовремя ' + U.p0(c.otV) + '%' };
    });
    const chips = [];
    if (R.carrier >= 0) chips.push({ label: 'Перевозчик: ' + db.comp[R.carrier], clear: function () { self.set({ carrier: null }); } });
    if (R.cause >= 0) chips.push({ label: 'Причина: ' + self.causeName(R.cause), clear: function () { self.set({ cause: null }); } });
    if (R.ttype >= 0) chips.push({ label: 'Поезда: ' + R.typeName.toLowerCase(), clear: function () { self.set({ ttype: null }); } });
    v.chips = chips;
    return v;
  }
}

class AnalystLogic2 extends AnalystLogic {
  renderVals() {
    const v = super.renderVals(), R = v.raw, s = this.S(), self = this, U = V2, db = this.db();
    const rate = function (a, b) { return b ? a / b * 100 : null; };
    const pa = U.prep(v.aShort), pb = U.prep(v.bShort);
    const otA = rate(R.TA.on, R.TA.n), otB = rate(R.TB.on, R.TB.n), cA = rate(R.TA.canc, R.TA.n), cB = rate(R.TB.canc, R.TB.n);
    let lead, sub = '';
    if (otA == null || otB == null) lead = 'В одном из месяцев по выбранным фильтрам рейсов нет.';
    else if (R.A === R.B) lead = 'Выбран один и тот же месяц. Выберите два разных, чтобы сравнить.';
    else {
      const dd = Math.round(otA) - Math.round(otB);
      lead = 'В ' + pa + ' по журналу вовремя прошли ' + U.p0(otA) + '% рейсов, в ' + pb + ' — ' + U.p0(otB) + '%.' + (dd === 0 ? ' Почти без изменений.' : ' Разница — около ' + Math.abs(dd) + ' п. п.');
      const worst = R.parts.filter(function (e) { return (e.c < 0) === (dd < 0) && Math.abs(e.c) >= 0.5; })[0];
      if (worst && dd !== 0) sub = R.dim === 'cause' ? 'Сильнее всего повлияло: ' + worst.name.charAt(0).toLowerCase() + worst.name.slice(1) + '.' : R.dim === 'road' ? 'Сильнее всего повлияла ' + worst.name + ' дорога.' : 'Сильнее всего повлиял перевозчик ' + worst.name + '.';
    }
    v.say = { lead: lead, sub: sub };
    v.ti = {
      ot: U.p0(otA), otSub: v.bShort + ': ' + U.pc(otB), canc: U.p0(cA), cancSub: v.bShort + ': ' + U.pc(cB),
      n: U.ints(R.TA.n), nSub: v.bShort + ': ' + U.ints(R.TB.n), aTitle: v.aShort
    };
    const TA = R.TA, TB = R.TB, punA = TA.known ? (TA.known - TA.crit) / TA.known * 100 : null, punB = TB.known ? (TB.known - TB.crit) / TB.known * 100 : null;
    v.ti.otX = punA == null ? '' : 'без учёта отмен: ' + U.p0(punA) + '%' + (punB == null ? '' : ' · ' + v.bShort + ': ' + U.p0(punB) + '%'); v.ti.hasOtX = !!v.ti.otX;
    v.ti.otXTip = 'Пунктуальность без учёта отмен\nИз поездов, которые не отменили и у которых записано время, опоздали не больше чем на ' + R.hi + ' мин.\n' +
      v.aShort + ': ' + U.ints(TA.known - TA.crit) + ' из ' + U.ints(TA.known) + (punB == null ? '' : '\n' + v.bShort + ': ' + U.ints(TB.known - TB.crit) + ' из ' + U.ints(TB.known));
    v.ti.cancX = TA.full + TA.part ? 'полностью ' + U.p0(rate(TA.full, TA.n)) + '% · частично ' + U.p0(rate(TA.part, TA.n)) + '%' : ''; v.ti.hasCancX = !!v.ti.cancX;
    v.ti.cancXTip = U.CANC_TIP + '\n' + v.aShort + ': полностью ' + U.ints(TA.full) + ', частично ' + U.ints(TA.part) + (TB.n ? '\n' + v.bShort + ': полностью ' + U.ints(TB.full) + ', частично ' + U.ints(TB.part) : '');
    const pk = s.pk || null, items = R.parts.slice(0, 6), mx = Math.max.apply(null, items.map(function (e) { return Math.abs(e.c); }).concat([0.01]));
    v.partsV = items.map(function (e) {
      const on = !!pk && pk.d === R.dim && pk.k === e.key, w = Math.abs(e.c) / mx * 50;
      return { name: e.name, val: self.sg(e.c, 1), left: (e.c < 0 ? 50 - w : 50).toFixed(2) + '%', width: Math.max(0.6, w).toFixed(2) + '%', color: e.c < 0 ? 'var(--can-ink)' : 'var(--accent)',
        bg: on ? 'var(--sel)' : 'transparent', fw: on ? 600 : 400,
        pick: function () { self.set({ pk: on ? null : { d: R.dim, k: e.key, name: e.name }, page: 0, dtab: 'all' }); } };
    });
    v.noParts = items.length === 0;
    v.dimA = this.segItem('Причины', R.dim === 'cause', { dim: 'cause' });
    v.dimB = this.segItem('Перевозчики', R.dim === 'co', { dim: 'co' });
    v.dimC = this.segItem('Дороги', R.dim === 'road', { dim: 'road' });
    const dt = s.dtab || 'all', late = R.cnt[1] + R.cnt[2];
    v.dA = this.segItem('Все ' + U.ints(R.dTotal), dt === 'all', { dtab: 'all', page: 0 });
    v.dB = this.segItem('Сильно опоздали ' + R.cnt[1], dt === 'crit', { dtab: 'crit', page: 0 });
    v.dC = this.segItem('Немного ' + R.cnt[2], dt === 'minor', { dtab: 'minor', page: 0 });
    v.dD = this.segItem('Отменены ' + U.ints(R.cnt[3]), dt === 'cancel', { dtab: 'cancel', page: 0 });
    const chips = [];
    if (pk) chips.push({ label: 'Только: ' + pk.name, clear: function () { self.set({ pk: null, page: 0 }); } });
    v.chips = chips;
    const chipsS = chips.slice();
    if (R.carrier >= 0) chipsS.push({ label: 'Перевозчик: ' + db.comp[R.carrier], clear: function () { self.set({ carrier: null, seg: null, page: 0 }); } });
    if (R.cause >= 0) chipsS.push({ label: 'Причина: ' + self.causeName(R.cause), clear: function () { self.set({ cause: null, page: 0 }); } });
    v.chipsS = chipsS;
    v.listTitle = 'Рейсы за ' + v.aName + (R.road >= 0 ? ', ' + db.roads[R.road] + ' дорога' : '');
    v.hasFilters2 = R.road >= 0 || R.carrier >= 0 || R.cause >= 0 || !!pk || R.A !== R.defA || R.B !== R.defB;
    v.reset2 = function () { self.set({ road: null, carrier: null, cause: null, seg: null, pk: null, A: null, B: null, dtab: null, page: 0 }); };
    return v;
  }
}
