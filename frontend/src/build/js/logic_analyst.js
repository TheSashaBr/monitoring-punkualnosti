class Component extends DCLogic {
/*SHARED*/
  db() { return this._db || (this._db = railDB()); }
  cap(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  renderVals() {
    const db = this.db(), s = this.S(), self = this;
    this._thr = this.thr();
    const NR = db.roads.length, NK = db.comp.length, NC = db.causes.length + 1;
    const A = s.A == null ? db.defA : s.A, B = s.B == null ? db.defB : s.B, nmA = db.ymName(A), nmB = db.ymName(B);
    const road = s.road == null ? -1 : s.road, carrier = s.carrier == null ? -1 : s.carrier, cause = s.cause == null ? -1 : s.cause;
    const metric = s.metric === 'canc' ? 'canc' : 'ot', dim = s.dim || (this.props && this.props.defaultDim) || 'co', seg = s.seg == null ? -1 : s.seg, dtab = s.dtab || 'all';
    const pk = s.pk || null;
    const segDim = road < 0 ? 'road' : 'co';
    const cm = function (c) { return cause < 0 || c === cause; };
    const mkT = function () { return { n: 0, on: 0, canc: 0, cancAll: 0, cancNo: 0, causeRows: 0, live: 0, noFact: 0, lateAll: 0, lateNo: 0, known: 0, crit: 0, full: 0, part: 0 }; };
    const T = [mkT(), mkT()];
    const NW = dim === 'road' ? NR : NK, NS = segDim === 'road' ? NR : NK;
    const wN = [new Int32Array(NW), new Int32Array(NW)], wX = [new Int32Array(NW), new Int32Array(NW)];
    const gN = [new Int32Array(NS), new Int32Array(NS)], gX = [new Int32Array(NS), new Int32Array(NS)];
    const cat = [new Int32Array(NC + 1), new Int32Array(NC + 1)];
    const per = [A, B], LO = this._thr[0], HI = this._thr[1];
    const rdN = [new Int32Array(NR), new Int32Array(NR)], rdOn = [new Int32Array(NR), new Int32Array(NR)];
    const dyN = [new Int32Array(32), new Int32Array(32)], dyOn = [new Int32Array(32), new Int32Array(32)];
    const lad = [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]], dls = [[], []];
    const hwN = new Int32Array(168), hwBad = new Int32Array(168), wdN = new Int32Array(7), wdOn = new Int32Array(7), wdOf = new Int8Array(32);
    for (let d = 1; d <= 31; d++) wdOf[d] = db.dayWd[Math.min(db.last, db.mStart[A] + d - 1)];
    for (let pi = 0; pi < 2; pi++) {
      const m = per[pi], t = T[pi], m0 = db.mStart[m];
      for (let i = db.start[m0], e = db.start[db.mStart[m + 1]]; i < e; i++) {
        const r = db.stRoad[db.st[i]], kk = db.co[i];
        if (carrier >= 0 && kk !== carrier) continue;
        const c = db.ca[i], f = db.fc[i], cn = f === 1 || f === 2, on = c === 0 && f === 0, okC = cm(c);
        rdN[pi][r]++; if (on) rdOn[pi][r]++;
        if (road >= 0 && r !== road) continue;
        const dy = db.di[i] - m0 + 1, dv = db.dl[i];
        dyN[pi][dy]++; if (on) dyOn[pi][dy]++;
        if (!cn) {
          t.live++;
          if (dv === -32768) t.noFact++; else if (dv >= LO) { t.lateAll++; if (c === 0) t.lateNo++; }
          if (okC) lad[pi][dv === -32768 ? 6 : dv <= 0 ? 0 : dv < LO ? 1 : dv <= HI ? 2 : dv <= 15 ? 3 : dv <= 60 ? 4 : 5]++;
          if (dv !== -32768) { t.known++; if (dv > HI) t.crit++; if (okC && dv >= LO) dls[pi].push(dv); }
        } else if (okC) { if (f === 1) t.full++; else t.part++; }
        if (pi === 0) {
          const dw = wdOf[dy], pl = db.plan[i];
          wdN[dw]++; if (on) wdOn[dw]++;
          if (pl >= 0) { const hh = Math.floor(pl / 60) % 24; hwN[dw * 24 + hh]++; if (!on && okC) hwBad[dw * 24 + hh]++; }
        }
        t.n++; if (on) t.on++;
        if (cn) { t.cancAll++; if (c === 0) t.cancNo++; if (okC) t.canc++; }
        if (c > 0 && okC) t.causeRows++;
        const x = metric === 'ot' ? (on ? 1 : 0) : (cn && okC ? 1 : 0);
        const wk = dim === 'road' ? r : kk, gk = segDim === 'road' ? r : kk;
        wN[pi][wk]++; wX[pi][wk] += x; gN[pi][gk]++; gX[pi][gk] += x;
        if (metric === 'ot') { if (!on) cat[pi][c > 0 ? c : (cn ? 0 : NC)]++; }
        else if (cn && okC) cat[pi][c > 0 ? c : 0]++;
      }
    }
    const rate = function (a, b) { return b ? a / b * 100 : null; };
    const TA = T[0], TB = T[1];
    const val = function (t) { return metric === 'ot' ? rate(t.on, t.n) : rate(t.canc, t.n); };
    const PA = val(TA), PB = val(TB), total = PA == null || PB == null ? null : PA - PB;
    const r1 = function (x) { return Math.round(x * 10) / 10; };
    const r2 = function (x) { return Math.round(x * 100) / 100; };
    const dP = function (x, y) { return x == null || y == null ? '—' : self.sg(r1(x) - r1(y)) + ' п.п.'; };
    const pc = function (v) { return v == null ? '—' : self.n1(v) + '%'; };
    // короткие названия месяцев; если месяцы из разных лет, добавляется год
    const sameY = Math.floor(A / 12) === Math.floor(B / 12), aS = sameY ? db.MF[A % 12] : nmA, bS = sameY ? db.MF[B % 12] : nmB;
    const ncA = rate(TA.cancNo, TA.cancAll), ncB = rate(TB.cancNo, TB.cancAll);
    const k = {
      otA: self.n1(rate(TA.on, TA.n)), otB: pc(rate(TB.on, TB.n)), otD: dP(rate(TA.on, TA.n), rate(TB.on, TB.n)),
      cA: self.n1(rate(TA.canc, TA.n)), cB: pc(rate(TB.canc, TB.n)), cD: dP(rate(TA.canc, TA.n), rate(TB.canc, TB.n)),
      ncA: self.n1(ncA), ncB: pc(ncB), ncD: dP(ncA, ncB), ncCnt: self.ints(TA.cancNo), ncAll: self.ints(TA.cancAll),
      crA: self.ints(TA.causeRows), crB: self.ints(TB.causeRows), crD: self.sgi(TA.causeRows - TB.causeRows),
      nA: self.ints(TA.n), nB: self.ints(TB.n), nD: self.sgi(TA.n - TB.n)
    };

    // ---- разложение изменения
    const contribOf = function (N_, X_, len) {
      const out = [];
      if (!TA.n || !TB.n) return out;
      const pa0 = PA / 100, pb0 = PB / 100;
      for (let q = 0; q < len; q++) {
        const nA = N_[0][q], nB = N_[1][q];
        if (!nA && !nB) continue;
        const wA = nA / TA.n, wB = nB / TB.n, pA = nA ? X_[0][q] / nA : null, pB = nB ? X_[1][q] / nB : null;
        const pa = pA == null ? pB : pA, pb = pB == null ? pA : pB;
        const cv = ((wA + wB) / 2 * (pa - pb) + ((pa + pb) / 2 - (pa0 + pb0) / 2) * (wA - wB)) * 100;
        out.push({ key: q, nA: nA, nB: nB, pA: pA == null ? null : pA * 100, pB: pB == null ? null : pB * 100, c: cv });
      }
      return out;
    };
    let parts = [];
    if (dim === 'cause') {
      if (TA.n && TB.n) for (let q = 0; q <= NC; q++) {
        if (!cat[0][q] && !cat[1][q]) continue;
        const cv = (cat[0][q] / TA.n - cat[1][q] / TB.n) * 100 * (metric === 'ot' ? -1 : 1);
        parts.push({ key: q, c: cv, name: q === 0 ? 'Отмена без причины' : q === NC ? 'Статус отмены не задан' : db.causeShort[q - 1] });
      }
    } else {
      parts = contribOf(wN, wX, NW).map(function (e) { e.name = dim === 'road' ? db.roads[e.key] : db.comp[e.key]; return e; });
    }
    parts.sort(function (a, b) { return Math.abs(b.c) - Math.abs(a.c); });
    const shown = parts.slice(0, 5).filter(function (e) { return Math.abs(e.c) >= 0.005; }), others = parts.length - shown.length;
    let restV = total == null ? 0 : total; for (let j = 0; j < shown.length; j++) restV -= shown[j].c;
    const seq = shown.slice().sort(function (a, b) { return a.c - b.c; });
    const wfRaw = [];
    if (total != null) {
      wfRaw.push({ name: self.cap(nmB) + ', ' + (metric === 'ot' ? 'вовремя' : 'отменено'), total: PB });
      for (let j = 0; j < seq.length; j++) wfRaw.push({ name: seq[j].name, d: seq[j].c });
      if (others > 0 && Math.abs(restV) >= 0.005) wfRaw.push({ name: 'Остальные: ' + others, d: restV });
      wfRaw.push({ name: self.cap(nmA) + ', ' + (metric === 'ot' ? 'вовремя' : 'отменено'), total: PA });
    }
    let cum = 0, mx = 1;
    for (let j = 0; j < wfRaw.length; j++) { const e = wfRaw[j]; if (e.total != null) { cum = e.total; } else { cum += e.d; } mx = Math.max(mx, cum, e.total == null ? cum - e.d : 0); }
    const SCL = Math.max(20, Math.ceil(mx * 1.04 / 20) * 20);
    cum = 0;
    const wf = wfRaw.map(function (e) {
      let left, width, color, v;
      if (e.total != null) { left = 0; width = e.total / SCL * 100; color = '#AEB7C0'; v = self.n1(e.total, 2) + '%'; cum = e.total; }
      else { const a = e.d < 0 ? cum + e.d : cum, b = e.d < 0 ? cum : cum + e.d; left = a / SCL * 100; width = (b - a) / SCL * 100; color = e.d < 0 ? '#3C4650' : '#1F5FA8'; v = self.sg(e.d, 2); cum += e.d; }
      return { name: e.name, fw: e.total != null ? 600 : 400, left: left.toFixed(2) + '%', width: width.toFixed(2) + '%', color: color, val: v };
    });
    const wticks = []; for (let j = 0; j <= 4; j++) wticks.push({ label: (SCL / 4 * j) + '%', left: (j * 25) + '%', tf: j === 0 ? 'none' : j === 4 ? 'translateX(-100%)' : 'translateX(-50%)' });
    let wfNote = '';
    if (total != null && Math.abs(total) >= 0.05 && shown.length) {
      const same = shown.filter(function (e) { return (e.c < 0) === (total < 0); });
      if (same.length) { const tt = r2(PA) - r2(PB), sh = Math.abs(same[0].c) / Math.abs(tt); wfNote = same[0].name + ': ' + self.sg(same[0].c, 2) + ' п.п. ' + (sh <= 1 ? 'из ' + self.sg(tt, 2) + ' п.п., это ' + Math.round(sh * 100) + '%.' : 'при общем изменении ' + self.sg(tt, 2) + ' п.п. Остальные причины частично его компенсируют.'); }
    } else if (total == null) wfNote = 'В одном из периодов нет рейсов по выбранным фильтрам.';
    else wfNote = 'Показатель в двух периодах совпадает.';

    // ---- сегменты
    const segs = contribOf(gN, gX, NS);
    segs.sort(function (a, b) { return Math.abs(b.c) - Math.abs(a.c); });
    const smax = segs.length ? Math.max(0.01, Math.abs(segs[0].c)) : 1;
    const segRows = segs.slice(0, 8).map(function (e) {
      const on = e.key === seg;
      return { name: segDim === 'road' ? db.roads[e.key] : db.comp[e.key], nA: self.ints(e.nA), pB: self.n1(e.pB), pA: self.n1(e.pA),
        d: e.pA == null || e.pB == null ? '—' : self.sg(r1(e.pA) - r1(e.pB)), c: self.sg(e.c, 2), w: Math.round(Math.abs(e.c) / smax * 100) + '%', color: e.c < 0 ? '#3C4650' : '#1F5FA8',
        bg: on ? '#E8F0FA' : 'transparent', fw: on ? 600 : 400, pick: function () { self.set({ seg: on ? null : e.key, page: 0 }); } };
    });

    // ---- рейсы среза (период A)
    const cnt = [0, 0, 0, 0], list = [];
    const want = dtab === 'crit' ? 1 : dtab === 'minor' ? 2 : dtab === 'cancel' ? 3 : -1;
    let dTotal = 0;
    for (let i = db.start[db.mStart[A]], e = db.start[db.mStart[A + 1]]; i < e; i++) {
      const r = db.stRoad[db.st[i]], kk = db.co[i];
      if (road >= 0 && r !== road) continue;
      if (carrier >= 0 && kk !== carrier) continue;
      if (seg >= 0 && (segDim === 'road' ? r : kk) !== seg) continue;
      if (!cm(db.ca[i])) continue;
      if (pk) {
        if (pk.d === 'road') { if (r !== pk.k) continue; }
        else if (pk.d === 'co') { if (kk !== pk.k) continue; }
        else { const c9 = db.ca[i], f9 = db.fc[i], cn9 = f9 === 1 || f9 === 2; if (c9 === 0 && f9 === 0) continue; if ((c9 > 0 ? c9 : (cn9 ? 0 : NC)) !== pk.k) continue; }
      }
      const q = self.stOf(db.fc[i], db.dl[i]);
      cnt[q]++; dTotal++;
      if (want < 0 || q === want) list.push(i);
    }
    const pl9 = function (i) { return db.plan[i] < 0 ? 9999 : db.plan[i]; };
    list.sort(function (a, b) { return db.di[a] - db.di[b] || pl9(a) - pl9(b) || db.train[a] - db.train[b] || a - b; });
    const PS = (this.props && this.props.pageSize) || 8, pages = Math.max(1, Math.ceil(list.length / PS)), page = Math.min(s.page || 0, pages - 1);
    const mm = String(A % 12 + 1).padStart(2, '0');
    const rows = list.slice(page * PS, page * PS + PS).map(function (i) {
      const q = self.stOf(db.fc[i], db.dl[i]), d = db.dl[i] === -32768 ? null : db.dl[i], c = db.ca[i];
      return { isCrit: q === 1, isMinor: q === 2, isCancel: q === 3, isOk: q === 0, cancelLabel: db.fc[i] === 1 ? 'Отменён' : 'Отменён частично',
        bg: q === 1 ? '#FCE4E1' : q === 2 ? '#FFF4CC' : 'transparent', date: String(db.dayDom[db.di[i]]).padStart(2, '0') + '.' + mm, train: String(db.train[i]),
        station: db.stName[db.st[i]], company: db.comp[db.co[i]], kind: db.kind[i] ? 'отпр.' : 'приб.', plan: self.hm(db.plan[i]),
        fact: d == null || db.plan[i] < 0 ? '—' : self.hm(db.plan[i] + d), delay: self.dl(d), dlW: q === 1 || q === 2 ? 600 : 400,
        cause: c ? db.causeShort[c - 1] : (q === 0 ? '—' : 'не указана'), causeFull: c ? db.causes[c - 1] : 'Причина не указана', causeColor: c ? '#1B2530' : '#5E6872' };
    });
    const from = list.length ? page * PS + 1 : 0, to = Math.min(list.length, page * PS + PS);
    const scope = seg >= 0 ? (segDim === 'road' ? db.roads[seg] : db.comp[seg]) + (road >= 0 ? ', ' + db.roads[road] : '') : (road >= 0 ? db.roads[road] : 'все дороги');

    // ---- тепловая карта
    const HA = db.ymAgg(road, carrier, cause), hNn = HA.n, hCc = HA.c, hCx = HA.cx, hOo = HA.on, NY = db.years, NYM = db.months;
    const BINS = [[5, '#EDF4FD', '#1B2530'], [10, '#CDE2FB', '#1B2530'], [20, '#9EC5F4', '#1B2530'], [30, '#6DA7EC', '#1B2530'], [45, '#3987E5', '#0B141C'], [55, '#1C5CAB', '#FFFFFF'], [1e9, '#0D366B', '#FFFFFF']];
    const MS = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    const cells = [], years = [], ymA = A, ymB = B;
    for (let y = 0; y < NY; y++) {
      years.push({ label: String(db.y0 + y), top: (y * 19) + 'px' });
      for (let m = 0; m < 12; m++) {
        const ym = y * 12 + m, num = cause < 0 ? hCc[ym] : hCx[ym], v = rate(num, hNn[ym]);
        let bg = '#F1F3F5', fg = '#5E6872';
        if (v != null) for (let b = 0; b < BINS.length; b++) if (v < BINS[b][0]) { bg = BINS[b][1]; fg = BINS[b][2]; break; }
        cells.push({ left: (m / 12 * 100).toFixed(3) + '%', top: (y * 19) + 'px', t: v == null ? '–' : String(Math.round(v)), bg: bg, fg: fg,
          outline: ym === ymA ? '2px solid #1B2530' : ym === ymB ? '2px dashed #1B2530' : '0 solid transparent', z: ym === ymA || ym === ymB ? 2 : 1,
          tip: db.ymName(ym) + '\n' + (v == null ? 'Рейсов нет' : 'Отменено: ' + self.n1(v) + '% (' + self.ints(num) + ' из ' + self.ints(hNn[ym]) + ')') + '\nНажмите, чтобы выбрать этот месяц',
          pick: (function (ym) { return function () { self.set({ A: ym, page: 0 }); }; })(ym) });
      }
    }

    // ---- подробный вид: все годы, день за днём, часы и дни недели, лестница, дороги, качество данных
    const MF = db.MF;
    const yv = [];
    let ymin = null, yfirst = null;
    for (let ym = 0; ym < NYM; ym++) { const v = rate(hOo[ym], hNn[ym]); yv.push(v); if (v != null) { if (ymin == null || v < yv[ymin]) ymin = ym; if (yfirst == null) yfirst = ym; } }
    const ylo = ymin == null ? 0 : Math.max(0, Math.floor((yv[ymin] - 2) / 20) * 20), yhi = 100;
    const yX = function (ym) { return (ym + 0.5) / NYM * 100; }, yY = function (v) { return (yhi - v) / (yhi - ylo) * 100; };
    const ypts = [], ystrips = [], yticks = [], yyears = [];
    for (let ym = 0; ym < NYM; ym++) {
      const v = yv[ym];
      if (v != null) ypts.push(yX(ym).toFixed(2) + ',' + yY(v).toFixed(2));
      ystrips.push({ sl: (ym / NYM * 100).toFixed(3) + '%', sw: (100 / NYM).toFixed(3) + '%',
        tip: db.ymName(ym) + '\n' + (v == null ? 'Рейсов нет' : 'Вовремя: ' + self.n1(v) + '%\nРейсов: ' + self.ints(hNn[ym]) + ', отменено: ' + self.ints(hCc[ym])) + '\nНажмите, чтобы выбрать этот месяц',
        pick: (function (ym) { return function () { self.set({ A: ym, page: 0 }); }; })(ym) });
    }
    for (let v = ylo; v <= yhi + 0.01; v += 20) yticks.push({ label: String(v), top: yY(v).toFixed(2) + '%' });
    for (let y = 0; y < NY; y++) yyears.push({ label: String(db.y0 + y), left: (y * 12 / NYM * 100).toFixed(3) + '%' });
    const ymA2 = A, ymB2 = B;
    const ymk = function (ym) { const v = yv[ym]; return { left: yX(ym).toFixed(2) + '%', top: v == null ? '50%' : yY(v).toFixed(2) + '%', show: v == null ? 'none' : 'block' }; };
    const ymName = db.ymName;
    const yr = { pts: ypts.join(' ') || '0,0', strips: ystrips, ticks: yticks, years: yyears, a: ymk(ymA2), b: ymk(ymB2),
      aLbl: nmA + ' — ' + (yv[ymA2] == null ? 'нет рейсов' : Math.round(yv[ymA2]) + '%'), bLbl: nmB + ' — ' + (yv[ymB2] == null ? 'нет рейсов' : Math.round(yv[ymB2]) + '%'),
      note: yfirst == null ? 'По выбранным условиям рейсов нет.' : 'Начало наблюдений, ' + ymName(yfirst) + ': ' + Math.round(yv[yfirst]) + '%. Худший месяц за все годы — ' + ymName(ymin) + ': ' + Math.round(yv[ymin]) + '%.',
      scope: (road < 0 ? 'все дороги' : db.roads[road] + ' дорога') + (carrier >= 0 ? ', ' + db.comp[carrier] : ''), vals: yv };

    const va = [], vb = [], dall = [];
    for (let d = 1; d <= 31; d++) { const x = rate(dyOn[0][d], dyN[0][d]), y = rate(dyOn[1][d], dyN[1][d]); va.push(x); vb.push(y); if (x != null) dall.push(x); if (y != null) dall.push(y); }
    let dlo = dall.length ? Math.floor((Math.min.apply(null, dall) - 3) / 10) * 10 : 0, dhi = dall.length ? Math.ceil((Math.max.apply(null, dall) + 3) / 10) * 10 : 100;
    dlo = Math.max(0, dlo); dhi = Math.min(100, dhi); if (dhi - dlo < 20) { if (dlo >= 10) dlo -= 10; else dhi += 10; }
    const dstep = dhi - dlo > 40 ? 20 : 10, dticks = [];
    for (let v = dlo; v <= dhi + 0.01; v += dstep) dticks.push({ label: String(v), top: ((dhi - v) / (dhi - dlo) * 100).toFixed(2) + '%' });
    const dX = function (d) { return (d - 0.5) / 31 * 100; }, dY = function (v) { return (dhi - v) / (dhi - dlo) * 100; };
    const dpa = [], dpb = [], dstrips = [], dxl = [];
    let dworst = -1;
    for (let d = 1; d <= 31; d++) {
      const x = va[d - 1], y = vb[d - 1];
      if (x != null) { dpa.push(dX(d).toFixed(2) + ',' + dY(x).toFixed(2)); if (dworst < 0 || x < va[dworst - 1]) dworst = d; }
      if (y != null) dpb.push(dX(d).toFixed(2) + ',' + dY(y).toFixed(2));
      if (x != null || y != null) dstrips.push({ sl: ((d - 1) / 31 * 100).toFixed(2) + '%', sw: (100 / 31).toFixed(2) + '%',
        tip: d + '-е число\n' + aS + ': ' + (x == null ? 'нет рейсов' : self.n1(x) + '% (' + dyOn[0][d] + ' из ' + dyN[0][d] + ')') + '\n' + bS + ': ' + (y == null ? 'нет рейсов' : self.n1(y) + '% (' + dyOn[1][d] + ' из ' + dyN[1][d] + ')') });
      if (d === 1 || d % 5 === 0) dxl.push({ left: dX(d).toFixed(2) + '%', label: String(d) });
    }
    const daily = { minimum: dworst, on: dyOn, volume: dyN, a: dpa.join(' ') || '0,0', b: dpb.join(' ') || '0,0', strips: dstrips, ticks: dticks, xl: dxl,
      wShow: dworst > 0 ? 'block' : 'none', wLeft: dworst > 0 ? dX(dworst).toFixed(2) + '%' : '0%', wTop: dworst > 0 ? dY(va[dworst - 1]).toFixed(2) + '%' : '0%', wLbl: dworst > 0 ? Math.round(va[dworst - 1]) + '%' : '',
      note: dworst > 0 ? 'Худший день (' + aS + '): ' + dworst + '-е число — вовремя ' + Math.round(va[dworst - 1]) + '% из ' + dyN[0][dworst] + ' рейсов.' : 'По выбранным условиям рейсов нет.', va: va, vb: vb };

    const HB = [15, 25, 35, 45, 55, 70, 1e9], WDN = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'], WDF = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
    const p2 = function (v) { return String(v).padStart(2, '0'); };
    const whRows = [];
    let worst = null;
    for (let d = 0; d < 7; d++) {
      const cl2 = [];
      for (let h = 0; h < 24; h++) {
        const nn = hwN[d * 24 + h], bb = hwBad[d * 24 + h], v = nn >= 3 ? bb / nn * 100 : null;
        let bg = 'var(--heat-empty)';
        if (v != null) for (let b = 0; b < HB.length; b++) if (v < HB[b]) { bg = 'var(--h' + b + ')'; break; }
        if (nn >= 10 && (worst == null || v > worst.v || (v === worst.v && nn > worst.n))) worst = { d: d, h: h, v: v, n: nn, b: bb };
        cl2.push({ bg: bg, tip: WDF[d] + ', ' + p2(h) + ':00–' + p2((h + 1) % 24) + ':00\n' + (nn ? 'Не вовремя: ' + bb + ' из ' + nn + ' рейсов' + (v == null ? '' : ' (' + Math.round(v) + '%)') : 'Рейсов нет') });
      }
      whRows.push({ label: WDN[d], cells: cl2, pct: wdN[d] ? Math.round(wdOn[d] / wdN[d] * 100) + '%' : '—', tip: WDF[d] + '\nВовремя: ' + wdOn[d] + ' из ' + wdN[d] + ' рейсов' });
    }
    const whHours = []; for (let h = 0; h < 24; h++) whHours.push({ label: h % 3 === 0 ? String(h) : '' });
    const whNote = worst && worst.b ? 'Чаще всего сбои: ' + WDF[worst.d].toLowerCase() + ', с ' + worst.h + ':00 до ' + ((worst.h + 1) % 24) + ':00 — не вовремя ' + worst.b + ' из ' + worst.n + ' рейсов.' : 'Мало рейсов, чтобы выделить худшее время.';

    const LN = ['Без опоздания', 'Опоздали на 1–' + (LO - 1) + ' мин', 'На ' + (LO === HI ? LO : LO + '–' + HI) + ' мин', 'На ' + (HI + 1) + '–15 мин', 'На 16–60 мин', 'Больше часа', 'Время не записано'];
    const LC = ['#8A949E', '#8A949E', '#F2B600', '#C9342C', '#C9342C', '#C9342C', '#D9DEE3'];
    const MS3 = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'], bTag = sameY ? bS : MS3[B % 12] + ' ' + (db.y0 + Math.floor(B / 12));
    let ltA = 0, ltB = 0, lmax = 1;
    for (let q = 0; q < 7; q++) { ltA += lad[0][q]; ltB += lad[1][q]; }
    for (let q = 0; q < 7; q++) lmax = Math.max(lmax, ltA ? lad[0][q] / ltA * 100 : 0, ltB ? lad[1][q] / ltB * 100 : 0);
    const ladder2 = [];
    for (let q = 0; q < 7; q++) {
      if (!lad[0][q] && !lad[1][q]) continue;
      const x = ltA ? lad[0][q] / ltA * 100 : null, y = ltB ? lad[1][q] / ltB * 100 : null;
      ladder2.push({ name: LN[q], pct: x == null ? '—' : Math.round(x) + '%', w: ((x || 0) / lmax * 100).toFixed(1) + '%', mark: ((y || 0) / lmax * 100).toFixed(1) + '%', markShow: y == null ? 'none' : 'block',
        sub: bTag + ' ' + (y == null ? '—' : Math.round(y) + '%'), color: LC[q],
        tip: LN[q] + '\n' + aS + ': ' + self.ints(lad[0][q]) + ' из ' + self.ints(ltA) + ' рейсов без отмены\n' + bS + ': ' + self.ints(lad[1][q]) + ' из ' + self.ints(ltB) });
    }

    const lateSh = function (pi, tot) { return tot ? Math.round((lad[pi][2] + lad[pi][3] + lad[pi][4] + lad[pi][5]) / tot * 100) + '%' : '—'; };
    const qA = this.qstat(dls[0]), qB = this.qstat(dls[1]);
    const mn = function (v) { return String(Math.round(v)); };
    let ladderNote2 = 'Опоздали на ' + LO + ' мин и больше: ' + aS + ' — ' + lateSh(0, ltA) + ', ' + bS + ' — ' + lateSh(1, ltB) + '.';
    if (qA.n >= 3) {
      ladderNote2 += ' Половина опозданий — до ' + self.mins(qA.med) + (qB.n >= 3 ? ' (' + bS + ': ' + mn(qB.med) + ')' : '') +
        (qA.n >= 10 ? ', каждое десятое — от ' + self.mins(qA.p90) + (qB.n >= 10 ? ' (' + bS + ': ' + mn(qB.p90) + ')' : '') : '') + '.';
    }
    const rab = [];
    for (let r = 0; r < NR; r++) if (rdN[0][r] && rdN[1][r]) rab.push({ r: r, a: rdOn[0][r] / rdN[0][r] * 100, b: rdOn[1][r] / rdN[1][r] * 100 });
    rab.sort(function (x, y) { return (x.a - x.b) - (y.a - y.b); });
    let alo = 100, ahi = 0;
    for (let j = 0; j < rab.length; j++) { alo = Math.min(alo, rab[j].a, rab[j].b); ahi = Math.max(ahi, rab[j].a, rab[j].b); }
    alo = rab.length ? Math.max(0, Math.floor((alo - 2) / 10) * 10) : 0; ahi = rab.length ? Math.min(100, Math.ceil((ahi + 2) / 10) * 10) : 100; if (ahi <= alo) ahi = alo + 10;
    const aP = function (v) { return (v - alo) / (ahi - alo) * 100; };
    const roadsAB = rab.map(function (e) {
      const on = e.r === road, d = Math.round(e.a) - Math.round(e.b);
      return { name: db.roads[e.r], aLeft: aP(e.a).toFixed(2) + '%', bLeft: aP(e.b).toFixed(2) + '%', sLeft: aP(Math.min(e.a, e.b)).toFixed(2) + '%', sW: Math.abs(aP(e.a) - aP(e.b)).toFixed(2) + '%',
        color: e.a < e.b ? '#3C4650' : '#1F5FA8', aTxt: Math.round(e.a) + '%', dTxt: self.sgi(d), a: e.a, b: e.b,
        bg: on ? '#E8F0FA' : 'transparent', fw: on ? 600 : 400,
        tip: db.roads[e.r] + ' дорога\n' + aS + ': ' + self.n1(e.a) + '% (' + self.ints(rdOn[0][e.r]) + ' из ' + self.ints(rdN[0][e.r]) + ')\n' + bS + ': ' + self.n1(e.b) + '% (' + self.ints(rdOn[1][e.r]) + ' из ' + self.ints(rdN[1][e.r]) + ')',
        pick: function () { self.set({ road: on ? null : e.r, seg: null, page: 0 }); } };
    });
    const abTicks = []; for (let v = alo; v <= ahi + 0.01; v += (ahi - alo > 50 ? 20 : 10)) abTicks.push({ label: v + '%', left: aP(v).toFixed(2) + '%' });

    const dqp = function (a, b) { return b ? Math.round(a / b * 100) + '%' : '—'; };
    const dq = [
      { name: 'Отмены без записанной причины', a: dqp(TA.cancNo, TA.cancAll), b: dqp(TB.cancNo, TB.cancAll), sub: self.ints(TA.cancNo) + ' из ' + self.ints(TA.cancAll) + ' отмен',
        tip: 'Отмены, у которых не указана причина\n' + aS + ': ' + self.ints(TA.cancNo) + ' из ' + self.ints(TA.cancAll) + '\n' + bS + ': ' + self.ints(TB.cancNo) + ' из ' + self.ints(TB.cancAll) },
      { name: 'Опоздания от ' + LO + ' мин без причины', a: dqp(TA.lateNo, TA.lateAll), b: dqp(TB.lateNo, TB.lateAll), sub: self.ints(TA.lateNo) + ' из ' + self.ints(TA.lateAll) + ' опозданий',
        tip: 'Поезд опоздал на ' + LO + ' мин и больше, а причина не записана.\nПо правилу расчёта такой рейс считается прошедшим вовремя.\n' + aS + ': ' + self.ints(TA.lateNo) + ' из ' + self.ints(TA.lateAll) + '\n' + bS + ': ' + self.ints(TB.lateNo) + ' из ' + self.ints(TB.lateAll) },
      { name: 'Нет фактического времени', a: dqp(TA.noFact, TA.live), b: dqp(TB.noFact, TB.live), sub: self.ints(TA.noFact) + ' из ' + self.ints(TA.live) + ' рейсов без отмены',
        tip: 'Рейс не отменён, но время прибытия или отправления не записано\n' + aS + ': ' + self.ints(TA.noFact) + ' из ' + self.ints(TA.live) + '\n' + bS + ': ' + self.ints(TB.noFact) + ' из ' + self.ints(TB.live) }
    ];

    // ---- списки
    const ro = [this.opt('Все дороги', road < 0, { road: null, seg: null, page: 0 })];
    for (let r = 0; r < NR; r++) ro.push(this.opt(db.roads[r], r === road, { road: r, seg: null, page: 0 }));
    const ko = [this.opt('Все перевозчики', carrier < 0, { carrier: null, seg: null, page: 0 })];
    for (let j = 0; j < db.coList.length; j++) { const c = db.coList[j]; ko.push(this.opt(db.comp[c], c === carrier, { carrier: c, seg: null, page: 0 })); }
    const mOpts = [this.opt('Вовремя, %', metric === 'ot', { metric: 'ot' }), this.opt('Отменено, %', metric === 'canc', { metric: 'canc' })];
    return {
      lg: this.legend(), aName: nmA, bName: nmB, aShort: aS, bShort: bS,
      raw: { A: A, B: B, defA: db.defA, defB: db.defB, qA: qA, qB: qB, PA: PA, PB: PB, TA: TA, TB: TB, total: total, dim: dim, parts: shown.map(function (e) { return { key: e.key, name: e.name, c: e.c }; }), restV: restV, others: others, cnt: cnt, dTotal: dTotal, road: road, carrier: carrier, cause: cause, hi: this._thr[1] },
      anyOpen: !!s.open, closeAll: function () { self.setState({ open: null }); },
      ddA: this.monthModel('A', A, 'A'), ddB: this.monthModel('B', B, 'B'),
      ddRoad: this.ddModel('road', road < 0 ? 'Все' : db.roads[road], road >= 0, ro),
      ddCarrier: this.ddModel('carrier', carrier < 0 ? 'Все' : db.comp[carrier], carrier >= 0, ko),
      ddCause: this.ddModel('cause', this.causeName(cause), cause >= 0, this.causeOptions(cause, null)),
      ddMetric: this.ddModel('metric', metric === 'ot' ? 'Вовремя, %' : 'Отменено, %', false, mOpts),
      hasFilters: road >= 0 || carrier >= 0 || cause >= 0 || seg >= 0 || A !== db.defA || B !== db.defB || metric !== 'ot',
      reset: function () { self.set({ road: null, carrier: null, cause: null, seg: null, A: null, B: null, metric: null, dim: null, dtab: null, page: 0 }); },
      yr: yr, daily: daily, whRows: whRows, whHours: whHours, whNote: whNote, ladder2: ladder2, ladderNote2: ladderNote2, sevTip: this.sevTip(qA), roadsAB: roadsAB, abTicks: abTicks, noRoadsAB: roadsAB.length === 0, dq: dq,
      det: { lad: lad, hwN: Array.from(hwN), hwBad: Array.from(hwBad) },
      k: k, wfTitle: metric === 'ot' ? 'Из чего сложилось изменение % вовремя, п.п.' : 'Из чего сложилось изменение % отмен, п.п.',
      dim0: this.segItem('Перевозчик', dim === 'co', { dim: 'co' }), dim1: this.segItem('Дорога', dim === 'road', { dim: 'road' }), dim2: this.segItem('Причина', dim === 'cause', { dim: 'cause' }),
      wf: wf, wticks: wticks, wfNote: wfNote,
      heatScope: (road < 0 ? 'вся сеть' : db.roads[road]) + (carrier >= 0 ? ', ' + db.comp[carrier] : '') + (cause >= 0 ? ', причина: ' + this.causeName(cause).toLowerCase() : '') + ', ' + db.y0 + '–' + (db.y0 + NY - 1),
      years: years, cells: cells,
      segTitle: segDim === 'road' ? 'Сегменты: дороги' : 'Сегменты: перевозчики', segHead: segDim === 'road' ? 'Дорога' : 'Перевозчик',
      segMetric: metric === 'ot' ? 'вовремя' : 'отменено', segRows: segRows, segNote: 'показано ' + segRows.length + ' из ' + segs.length, noSegs: segRows.length === 0,
      drillTitle: scope + ', ' + nmA,
      t0: this.segItem('Все ' + self.ints(dTotal), dtab === 'all', { dtab: 'all', page: 0 }), t1: this.segItem('Критичные ' + cnt[1], dtab === 'crit', { dtab: 'crit', page: 0 }),
      t2: this.segItem('Некритичные ' + cnt[2], dtab === 'minor', { dtab: 'minor', page: 0 }), t3: this.segItem('Отменённые ' + cnt[3], dtab === 'cancel', { dtab: 'cancel', page: 0 }),
      rows: rows, hasRows: rows.length > 0, noRows: rows.length === 0, pageLabel: from + '–' + to + ' из ' + self.ints(list.length),
      prevPage: function () { if (page > 0) self.setState({ page: page - 1 }); }, nextPage: function () { if (page < pages - 1) self.setState({ page: page + 1 }); },
      prevPageOp: page > 0 ? 1 : 0.35, nextPageOp: page < pages - 1 ? 1 : 0.35
    };
  }
}
