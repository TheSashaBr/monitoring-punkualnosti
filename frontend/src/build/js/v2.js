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
    const n = a0.crit + a0.minor, prev = L(R.a1);
    const records = U.nom(a0.n, 'записи', 'записей', 'записей');
    v.overlapNote = !a0.n ? 'По выбранным условиям нет записей' : v.overlap
      ? 'В «Вовремя» также входят опоздания без указанной причины (' + v.overlap + ' из ' + n + ')'
      : 'Вовремя по журналу — выполненные рейсы без указанной причины отклонения';
    v.scopeNote = s.cause != null && s.cause >= 0
      ? 'Фильтр «' + v.ddCause.value + '» действует на отмены и опоздания. Доля вовремя рассчитана по всем причинам.' : '';
    v.filtersLabel = 'Фильтры' + (v.repChips.length ? ' · ' + v.repChips.length : '');
    v.filterSummary = v.repChips.map(x => x.label).join(' · ');
    v.filtersExpanded = s.filtersShown ? 'true' : 'false';
    v.toggleFilters = function () { self.set({ filtersShown: !s.filtersShown }); };
    v.journalValue = U.pc(ot);
    v.cancelledValue = U.pc(C(a0));
    v.lateDelta = prev == null || !R.a1.n || !a0.n ? '—' : this.sgi(n - prev);
    v.comparedTo = R.a1 && R.a1.n && a0.n ? 'к ' + v.d1 : '';
    v.say = { lead: lead, sub: sub };
    const nn = function (x) { return x == null ? '—' : String(x); };
    v.ti = {
      ot: U.p0(ot), otSub: a0.on + ' из ' + a0.n + ' ' + records, otCmp: 'вчера ' + U.pc(ot1) + ', неделю назад ' + U.pc(ot7),
      canc: U.p0(C(a0)), cancSub: a0.canc + ' из ' + a0.n + ' ' + records, cancCmp: 'вчера ' + U.pc(C(R.a1)) + ', неделю назад ' + U.pc(C(R.a7)),
      late: String(L(a0)), crit: a0.crit, minor: a0.minor, lateCmp: 'вчера ' + nn(L(R.a1)) + ', неделю назад ' + nn(L(R.a7))
    };
    const all = !!s.allRoads, lim = 7;
    v.roadsV = v.roads.slice(0, all ? v.roads.length : lim).map(function (r) {
      return { name: r.name, pct: U.p0(r.otv) + '%', w: Math.max(1, Math.round(r.otv)) + '%', n: r.n, bg: r.bg, fw: r.fw, pick: r.pick,
        tip: r.name + ': вовремя ' + U.p0(r.otv) + '% из ' + r.n + ' ' + U.nom(r.n, 'записи', 'записей', 'записей') + '. Нажмите, чтобы показать только эту дорогу' };
    });
    v.roadsHasMore = v.roads.length > lim; v.roadsCls = all ? 'list cap' : 'list';
    v.roadsMore = all ? 'Свернуть список' : 'Показать все дороги (' + v.roads.length + ')';
    v.toggleRoads = function () { self.setState({ allRoads: !all }); };
    v.causeNote = v.note.canc ? 'Отмены с указанной причиной — ' + (v.note.canc - v.note.cancNo) + ' из ' + v.note.canc : '';
    v.hasCauseNote = !!v.note.canc;
    v.tabA = this.segItem('Опоздания ' + R.nDelay, (s.tab || 'delay') === 'delay', { tab: 'delay', page: 0 });
    v.tabB = this.segItem('Отмены ' + R.nCancel, s.tab === 'cancel', { tab: 'cancel', page: 0 });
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
      return { on: c.on, name: c.name, full: c.full, w: c.w, n: c.n, times: c.n + ' ' + U.nom(c.n, 'случай', 'случая', 'случаев'), avg: c.avg, isCrit: c.isCrit, isMinor: c.isMinor, isPlain: c.isPlain, bg: c.bg, fw: c.fw, pick: c.pick };
    });
    v.carriersV = v.carriers.slice(0, 5).map(function (c) {
      return { on: c.on, name: c.name, pct: U.p0(c.otV) + '%', w: Math.max(1, Math.round(c.otV)) + '%', canc: 'отменено ' + U.pc(c.cancV), n: c.n, bg: c.bg, fw: c.fw, pick: c.pick,
        tip: c.name + ': ' + c.n + ' ' + U.gen(c.nV) + ', вовремя ' + U.p0(c.otV) + '%' };
    });
    const chips = [];
    if (R.carrier >= 0) chips.push({ label: 'Перевозчик: ' + db.comp[R.carrier], clear: function () { self.set({ carrier: null }); } });
    if (R.cause >= 0) chips.push({ label: 'Причина: ' + self.causeName(R.cause), clear: function () { self.set({ cause: null }); } });
    if (R.ttype >= 0) chips.push({ label: 'Поезда: ' + R.typeName.toLowerCase(), clear: function () { self.set({ ttype: null }); } });
    v.chips = chips;
    const state = this.S();
    const prevEnd = R.end - v.weeksN * 7;
    const span = (start, end) => db.fmt(start, db.dateOf(start).getUTCFullYear() !== db.dateOf(end).getUTCFullYear()) + '–' + db.fmt(end, true);
    v.periodBtn = span(prevEnd + 1, R.end);
    v.previousPeriod = prevEnd < 0 ? 'Нет данных за предыдущий период' :
      'Сравнение с ' + span(Math.max(0, prevEnd + 1 - v.weeksN * 7), prevEnd);
    const format = value => value == null ? '—' : self.n1(value) + '%';
    v.previousValue = format(R.otPrev);
    v.previousCancelled = format(R.cpPrev);
    v.journalValue = format(R.ot);
    v.networkValue = format(R.otNet);
    v.cancelledValue = format(R.cp);
    v.networkCancelled = format(R.cpNet);
    v.cancelCount = U.ints(R.canc) + ' из ' + U.ints(R.n) + ' ' + U.nom(R.n, 'записи', 'записей', 'записей');
    v.previousRank = R.rankPrev == null ? 'Ранее —' : 'Ранее ' + R.rankPrev + '-е место';
    v.scopeNote = !R.n ? 'На этой дороге нет записей по выбранным условиям' : R.cause >= 0
      ? 'Фильтр причины влияет на отмены и опоздания. Доля вовремя и рейтинг учитывают все причины.'
      : 'Опоздания без указанной причины входят в «Вовремя по журналу»';
    v.toggleFilters = () => self.set({ filtersShown: !state.filtersShown });
    v.filtersExpanded = state.filtersShown ? 'true' : 'false';
    v.filtersLabel = 'Фильтры' + (chips.length ? ' · ' + chips.length : '');
    v.filterSummary = chips.map(x => x.label).join(' · ');
    v.noCarriers = !v.carriersV.length;
    v.noRanking = !v.ranking.length;

    // Показываем соседей, сохраняя исходные места в полном рейтинге.
    const limit = 7, start = Math.max(0, Math.min((R.rank || 1) - 4, v.ranking.length - limit));
    v.nearby = v.ranking.slice(start, start + limit);
    v.rankRows = state.showAllRanks ? v.ranking : v.nearby;
    v.rankExpanded = state.showAllRanks ? 'true' : 'false';
    v.moreRanks = v.ranking.length > limit;
    v.ranksLabel = state.showAllRanks ? 'Свернуть рейтинг' : 'Показать все дороги (' + v.ranking.length + ')';
    v.toggleRanks = () => self.set({ showAllRanks: !state.showAllRanks });
    v.rankIntro = !state.showAllRanks && v.moreRanks
      ? 'Места ' + (start + 1) + '–' + (start + limit) + ' из ' + v.ranking.length + ' по доле вовремя'
      : 'По доле вовремя, от большей к меньшей';

    // Точка на графике меняет только подпись. При смене периода выбираем последнюю неделю.
    const focus = state.weekFocus;
    const selected = focus && focus.end === R.end && focus.weeks === v.weeksN ? focus.index : v.weeksN - 1;
    let point = 0;
    v.weekPoints = v.weekly.map((week, index) => {
      const dot = week.road == null ? null : v.line.dots[point++];
      const dates = v.line.bars[index].week + '–' + week.end;
      const road = format(week.road), network = format(week.network);
      const history = week.history ? self.bandTxt(week.history) : '—';
      return { dates, road, network, history, hasRoad: !!dot, top: dot ? dot.top : '0%',
        week: v.line.bars[index].week, active: index === selected ? 'true' : 'false',
        label: dates + ', ' + v.roadName + ' ' + road + ', сеть ' + network + ', прошлые годы ' + history,
        pick: () => self.set({ weekFocus: { index, end: R.end, weeks: v.weeksN } }) };
    });
    v.weekReadout = v.weekPoints[selected];
    return v;
  }
}

class AnalystLogic2 extends AnalystLogic {
  renderVals() {
    const v = super.renderVals(), R = v.raw, s = this.S(), self = this, U = V2, db = this.db();
    const rate = function (a, b) { return b ? a / b * 100 : null; };
    const pa = U.prep(v.aShort), pb = U.prep(v.bShort);
    const otA = rate(R.TA.on, R.TA.n), otB = rate(R.TB.on, R.TB.n), cA = rate(R.TA.canc, R.TA.n), cB = rate(R.TB.canc, R.TB.n);
    const cancelling = s.metric === 'canc';
    const partLabel = e => R.dim === 'cause' && e.key === 0 ? 'Причина отмены не указана' : e.name;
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
    v.journalValue = otA == null ? '—' : v.k.otA + '%';
    v.cancelledValue = cA == null ? '—' : v.k.cA + '%';
    v.swapMonths = () => self.set({ A: R.B, B: R.A, page: 0, mpY: null });
    v.partTitle = cancelling ? 'Что изменило долю отмен' : 'Что изменило пунктуальность';
    v.partDelta = cancelling ? v.k.cD : v.k.otD;
    v.explain = R.A === R.B || otA == null || otB == null ? lead :
      R.cause >= 0 ? 'Причина фильтрует отмены и записи. Доля вовремя учитывает все причины.' :
      'Опоздания без указанной причины входят в «Вовремя по журналу»';
    v.emptyParts = R.total == null ? 'Недостаточно данных для сравнения' : 'Заметных различий нет';
    const instruments = ['январём', 'февралём', 'мартом', 'апрелем', 'маем', 'июнем', 'июлем', 'августом', 'сентябрём', 'октябрём', 'ноябрём', 'декабрём'];
    v.comparisonLabel = v.aName[0].toUpperCase() + v.aName.slice(1) + ' в сравнении с ' + instruments[R.B % 12] + ' ' + (db.y0 + Math.floor(R.B / 12));
    v.filtersExpanded = s.filtersShown ? 'true' : 'false';
    v.toggleFilters = () => self.set({ filtersShown: !s.filtersShown });
    v.calendarYears = v.years.map((year, j) => ({
      label: year.label,
      months: v.cells.slice(j * 12, Math.min(j * 12 + 12, db.months)).map((c, i) => {
        const id = j * 12 + i;
        return { ...c, current: id === R.A, reference: id === R.B,
          label: db.ymName(id) + (c.t === '–' ? ', нет данных' : ', отменено ' + c.t + '%') +
            (id === R.B ? ', месяц для сравнения' : '') };
      })
    }));
    // Не присваиваем положительный статус, если в архиве нет фактического времени.
    v.records = v.rows.map(row => ({ ...row, hasTime: row.fact !== '—', missing: row.fact === '—',
      event: row.kind === 'отпр.' ? 'Отправление' : 'Прибытие' }));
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
      return { name: partLabel(e), active: on, val: self.sg(e.c, 1), left: (e.c < 0 ? 50 - w : 50).toFixed(2) + '%', width: Math.max(0.6, w).toFixed(2) + '%', color: e.c < 0 ? 'var(--can-ink)' : 'var(--accent)',
        bg: on ? 'var(--sel)' : 'transparent', fw: on ? 600 : 400,
        pick: function () { self.set({ pk: on ? null : { d: R.dim, k: e.key, name: partLabel(e) }, page: 0, dtab: 'all' }); } };
    });
    v.noParts = items.length === 0;
    v.dimA = this.segItem('Причины', R.dim === 'cause', { dim: 'cause' });
    v.dimB = this.segItem('Перевозчики', R.dim === 'co', { dim: 'co' });
    v.dimC = this.segItem('Дороги', R.dim === 'road', { dim: 'road' });
    const dt = s.dtab || 'all';
    v.dA = this.segItem('Все ' + U.ints(R.dTotal), dt === 'all', { dtab: 'all', page: 0 });
    v.dB = this.segItem(v.lg.crit + ' · ' + U.ints(R.cnt[1]), dt === 'crit', { dtab: 'crit', page: 0 });
    v.dC = this.segItem(v.lg.minor + ' · ' + U.ints(R.cnt[2]), dt === 'minor', { dtab: 'minor', page: 0 });
    v.dD = this.segItem('Отмены ' + U.ints(R.cnt[3]), dt === 'cancel', { dtab: 'cancel', page: 0 });
    const chips = [];
    if (pk) chips.push({ label: 'Записи · ' + pk.name, clear: function () { self.set({ pk: null, page: 0 }); } });
    v.chips = chips;
    const chipsS = chips.slice();
    if (R.carrier >= 0) chipsS.push({ label: 'Перевозчик: ' + db.comp[R.carrier], clear: function () { self.set({ carrier: null, seg: null, page: 0 }); } });
    if (R.cause >= 0) chipsS.push({ label: 'Причина: ' + self.causeName(R.cause), clear: function () { self.set({ cause: null, page: 0 }); } });
    v.chipsS = chipsS;
    const filters = [R.road >= 0 && v.ddRoad.value, R.carrier >= 0 && v.ddCarrier.value, R.cause >= 0 && v.ddCause.value].filter(Boolean);
    v.filtersLabel = 'Фильтры' + (filters.length ? ' · ' + filters.length : '');
    v.filterSummary = filters.join(' · ');
    v.listFilter = pk && chips[0];
    v.coverage = R.dim === 'cause' && R.cause < 0 && TA.cancAll
      ? 'Отмены без указанной причины за ' + v.aShort + ' — ' + v.k.ncCnt + ' из ' + v.k.ncAll + '.' : '';
    v.listHint = pk ? 'В таблице ниже выбран фильтр «' + pk.name + '».'
      : v.noParts ? '' : 'Выберите строку, чтобы отфильтровать записи в таблице ниже.';
    v.otherChips = chipsS.slice(chips.length);
    v.listTitle = 'Записи за ' + v.aName + (R.road >= 0 ? ', ' + db.roads[R.road] + ' дорога' : '');
    v.hasFilters2 = R.road >= 0 || R.carrier >= 0 || R.cause >= 0 || !!pk || R.A !== R.defA || R.B !== R.defB || cancelling;
    v.reset2 = function () { self.set({ road: null, carrier: null, cause: null, seg: null, pk: null, A: null, B: null, metric: null, dtab: null, page: 0 }); };
    return v;
  }
}
