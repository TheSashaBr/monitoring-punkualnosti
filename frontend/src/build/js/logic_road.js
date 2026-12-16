class Component extends DCLogic {
/*SHARED*/
  db() { return this._db || (this._db = railDB()); }
  renderVals() {
    const db = this.db(), s = this.S(), self = this;
    this._thr = this.thr();
    const NR = db.roads.length, NR1 = NR + 1, NC = db.causes.length + 1, NK = db.comp.length, ns = db.stName.length;
    const road = s.road == null ? db.defRoad : s.road, NW = s.weeks === 4 ? 4 : 8, carrier = s.carrier == null ? -1 : s.carrier, cause = s.cause == null ? -1 : s.cause, ttype = s.ttype == null ? -1 : s.ttype;
    // период: NW недель (пн–вс), которые заканчиваются воскресеньем выбранной недели; перед ним — такой же период для сравнения
    const TW = 2 * NW, c0 = NW, p0 = 0;
    const endRaw = Math.max(0, Math.min(db.last, s.end == null ? db.defEnd : s.end)), endSun = Math.min(db.last, endRaw + 6 - db.dayWd[endRaw]), d0 = endSun - 7 * TW + 1;
    const WK = [], WKE = [];
    for (let w = 0; w < TW; w++) { WK.push(db.fmt(d0 + 7 * w)); WKE.push(db.fmt(d0 + 7 * w + 6)); }
    const cm = function (c) { return cause < 0 || c === cause; };
    const wN = new Int32Array(TW * NR1), wOn = new Int32Array(TW * NR1), wCrit = new Int32Array(TW), wMinor = new Int32Array(TW);
    const mk = function () { return [new Int32Array(NR1), new Int32Array(NR1)]; };
    const pN = mk(), pOn = mk(), pCanc = mk(), pCrit = mk(), pMinor = mk();
    const sN = new Int32Array(ns), sCrit = new Int32Array(ns), sMinor = new Int32Array(ns);
    const tC = new Int32Array(NC), tSum = new Int32Array(NC), tCnt = new Int32Array(NC), tMx = new Int32Array(NC);
    const kN = new Int32Array(NK), kOn = new Int32Array(NK), kCanc = new Int32Array(NK), kCrit = new Int32Array(NK), kMinor = new Int32Array(NK);
    let netRelSum = 0, netRelCnt = 0, roadRelSum = 0, roadRelCnt = 0;
    const GR = [0, 0, 0, 0, 0, 1, 2, 1, 1, 1, 1, 2, 3, 3, 3, 3, 4];
    const hwN = new Int32Array(168), hwBad = new Int32Array(168), wdN = new Int32Array(7), wdOn = new Int32Array(7);
    const grR = new Int32Array(6), grN = new Int32Array(6), cwk = new Int32Array(NC * TW), tyCnt = new Int32Array(3), wCanc = new Int32Array(TW), coSeen = new Uint8Array(NK);
    let lost = 0, knownR = 0, knownNet = 0, critR = 0, critNet = 0, rFull = 0, rPart = 0;
    const dls = [], trn = new Map(), LO = this._thr[0], HI = this._thr[1];
    for (let d = Math.max(0, d0); d <= endSun; d++) {
      const w = Math.floor((d - d0) / 7), dw = db.dayWd[d], inCur = w >= c0, pi = inCur ? 0 : 1;
      for (let i = db.start[d], e = db.start[d + 1]; i < e; i++) {
        const t = db.st[i], r = db.stRoad[t], kk = db.co[i], c = db.ca[i], f = db.fc[i], g = db.tgroup[db.ty[i]];
        coSeen[kk] = 1;
        if (r === road && inCur && (carrier < 0 || kk === carrier)) tyCnt[g]++;
        if (ttype >= 0 && g !== ttype) continue;
        const cn = f === 1 || f === 2, on = c === 0 && f === 0, okC = cm(c), stt = self.stOf(f, db.dl[i]);
        if (r === road && inCur) {
          kN[kk]++; if (on) kOn[kk]++;
          if (okC) { if (cn) kCanc[kk]++; if (stt === 1) kCrit[kk]++; else if (stt === 2) kMinor[kk]++; }
        }
        if (carrier >= 0 && kk !== carrier) continue;
        wN[w * NR1 + r]++; wN[w * NR1 + NR]++;
        if (on) { wOn[w * NR1 + r]++; wOn[w * NR1 + NR]++; }
        pN[pi][r]++; pN[pi][NR]++;
        if (on) { pOn[pi][r]++; pOn[pi][NR]++; }
        if (okC) {
          if (cn) { pCanc[pi][r]++; pCanc[pi][NR]++; }
          if (stt === 1) { pCrit[pi][r]++; pCrit[pi][NR]++; } else if (stt === 2) { pMinor[pi][r]++; pMinor[pi][NR]++; }
        }
        if (inCur && (c > 0 || cn)) { const gq = c > 0 ? GR[c - 1] : 5; grN[gq]++; if (r === road) grR[gq]++; }
        if (inCur && !cn && db.dl[i] !== -32768) { const late = db.dl[i] > HI; knownNet++; if (late) critNet++; if (r === road) { knownR++; if (late) critR++; } }
        if (r === road) {
          if (okC) { if (stt === 1) wCrit[w]++; else if (stt === 2) wMinor[w]++; else if (stt === 3) wCanc[w]++; }
          if (c > 0) cwk[c * TW + w]++;
          if (inCur) {
            const pl = db.plan[i], hh = pl >= 0 ? Math.floor(pl / 60) % 24 : -1;
            wdN[dw]++; if (on) wdOn[dw]++;
            if (hh >= 0) { hwN[dw * 24 + hh]++; if (!on && okC) hwBad[dw * 24 + hh]++; }
            if (!cn && okC && db.dl[i] > 0) lost += db.dl[i];
            if (cn) { if (okC) { if (f === 1) rFull++; else rPart++; } } else if (okC && db.dl[i] >= LO) dls.push(db.dl[i]);
            let te = trn.get(db.train[i]);
            if (!te) { te = { no: db.train[i], n: 0, crit: 0, minor: 0, dls: [], ty: db.ty[i], co: kk }; trn.set(db.train[i], te); }
            te.n++;
            if (okC && (stt === 1 || stt === 2)) { if (stt === 1) te.crit++; else te.minor++; te.dls.push(db.dl[i]); }
            sN[t]++;
            if (okC) { if (stt === 1) sCrit[t]++; else if (stt === 2) sMinor[t]++; }
            if (c > 0) { tC[c]++; const rv = db.rel[i]; if (rv >= 0) { tSum[c] += rv; tCnt[c]++; if (rv > tMx[c]) tMx[c] = rv; } }
          }
        }
        if (inCur && c > 0 && okC) {
          const rv = db.rel[i];
          if (rv >= 0) { netRelSum += rv; netRelCnt++; if (r === road) { roadRelSum += rv; roadRelCnt++; } }
        }
      }
    }
    const rate = function (a, b) { return b ? a / b * 100 : null; };
    const otOf = function (pi, r) { return rate(pOn[pi][r], pN[pi][r]); };
    const rankOf = function (pi) {
      const arr = [];
      for (let r = 0; r < NR; r++) if (pN[pi][r]) arr.push([r, otOf(pi, r)]);
      arr.sort(function (a, b) { return b[1] - a[1]; });
      for (let j = 0; j < arr.length; j++) if (arr[j][0] === road) return [j + 1, arr.length, arr];
      return [null, arr.length, arr];
    };
    const rk = rankOf(0), rkp = rankOf(1);
    const ot = otOf(0, road), otNet = otOf(0, NR), otPrev = otOf(1, road);
    const cp = rate(pCanc[0][road], pN[0][road]), cpNet = rate(pCanc[0][NR], pN[0][NR]), cpPrev = rate(pCanc[1][road], pN[1][road]);
    const avg = roadRelCnt ? roadRelSum / roadRelCnt : null, avgNet = netRelCnt ? netRelSum / netRelCnt : null;
    const r1 = function (x) { return Math.round(x * 10) / 10; };
    const dP = function (x, y) { return x == null || y == null ? '—' : self.sg(r1(x) - r1(y)) + ' п.п.'; };
    const k = {
      ot: self.n1(ot), otNet: dP(ot, otNet), otPrev: dP(ot, otPrev),
      rank: rk[0] == null ? '—' : String(rk[0]), rankOf: rk[1], rankPrev: rkp[0] == null ? '—' : rkp[0] + '-е',
      canc: self.ints(pCanc[0][road]), n: self.ints(pN[0][road]), cancP: self.n1(cp), cancNet: dP(cp, cpNet), cancPrev: dP(cp, cpPrev),
      avg: self.n1(avg), avgCnt: roadRelCnt, avgNet: avgNet == null ? '—' : self.n1(avgNet) + ' мин', avgD: avg == null || avgNet == null ? '—' : self.sg(r1(avg) - r1(avgNet)) + ' мин',
      crit: self.ints(pCrit[0][road]), minor: self.ints(pMinor[0][road]), prevPair: pCrit[1][road] + ' и ' + pMinor[1][road]
    };

    // ---- недели
    const vr = [], vn = [];
    for (let j = 0; j < NW; j++) { const w = c0 + j; vr.push(rate(wOn[w * NR1 + road], wN[w * NR1 + road])); vn.push(rate(wOn[w * NR1 + NR], wN[w * NR1 + NR])); }
    // норма: те же недели в 5 предыдущих годах (сдвиг на 52 недели сохраняет дни недели)
    const wkRate = function (d) {
      if (d < 0) return null;
      let n = 0, on = 0;
      for (let dd = d; dd < d + 7 && dd <= db.last; dd++) for (let i = db.start[dd], e = db.start[dd + 1]; i < e; i++) {
        if (db.stRoad[db.st[i]] !== road) continue;
        if (carrier >= 0 && db.co[i] !== carrier) continue;
        if (ttype >= 0 && db.tgroup[db.ty[i]] !== ttype) continue;
        n++; if (db.ca[i] === 0 && db.fc[i] === 0) on++;
      }
      return n >= 20 ? on / n * 100 : null;
    };
    const wb = [];
    for (let j = 0; j < NW; j++) { const d = d0 + 7 * (c0 + j), vs = []; for (let y = 1; y <= 5; y++) vs.push(wkRate(d - 364 * y)); wb.push(self.band(vs)); }
    const all = vr.concat(vn).filter(function (v) { return v != null; });
    wb.forEach(function (b) { if (b) all.push(b.lo, b.hi); });
    let lo = all.length ? Math.floor((Math.min.apply(null, all) - 3) / 10) * 10 : 0, hi = all.length ? Math.ceil((Math.max.apply(null, all) + 3) / 10) * 10 : 100;
    lo = Math.max(0, lo); hi = Math.min(100, hi); if (hi - lo < 20) { if (lo >= 10) lo -= 10; else hi += 10; }
    const step = hi - lo > 40 ? 20 : 10, ticks = [];
    for (let v = lo; v <= hi + 0.01; v += step) ticks.push({ label: String(v), top: ((hi - v) / (hi - lo) * 100).toFixed(2) + '%', color: v === lo ? '#C3CAD1' : '#E6E9EC' });
    const X = function (j) { return (j + 0.5) / NW * 100; }, Y = function (v) { return (hi - v) / (hi - lo) * 100; };
    const pts = function (arr) { const o = []; for (let j = 0; j < NW; j++) if (arr[j] != null) o.push(X(j).toFixed(2) + ',' + Y(arr[j]).toFixed(2)); return o.join(' ') || '0,0'; };
    // Прерываем линию на неделях без данных.
    const path = series => series.map((value, j) => value == null ? '' :
      (j && series[j - 1] != null ? 'L' : 'M') + X(j).toFixed(2) + ',' + Y(value).toFixed(2)).join(' ');
    const dots = [], roadNm = db.roads[road];
    for (let j = 0; j < NW; j++) if (vr[j] != null) dots.push({ left: X(j).toFixed(2) + '%', top: Y(vr[j]).toFixed(2) + '%', tip: 'Неделя с ' + WK[c0 + j] + '\n' + roadNm + ': ' + self.n1(vr[j]) + '%\nВсе дороги: ' + self.n1(vn[j]) + '%' + (wb[j] ? '\nТе же недели в прошлые годы: ' + self.bandTxt(wb[j]) : '') });
    const lastOf = function (arr) { for (let j = NW - 1; j >= 0; j--) if (arr[j] != null) return arr[j]; return null; };
    const lr = lastOf(vr), ln = lastOf(vn);
    let tr = lr == null ? 50 : Y(lr), tn = ln == null ? 50 : Y(ln);
    if (lr != null && ln != null && Math.abs(tr - tn) < 11) { const mid = (tr + tn) / 2; if (tr >= tn) { tr = mid + 5.5; tn = mid - 5.5; } else { tr = mid - 5.5; tn = mid + 5.5; } }
    let jmin = -1; for (let j = 0; j < NW - 1; j++) if (vr[j] != null && (jmin < 0 || vr[j] < vr[jmin])) jmin = j;
    let bmax = 1; for (let j = 0; j < NW; j++) bmax = Math.max(bmax, wCrit[c0 + j] + wMinor[c0 + j]);
    const bars = [];
    for (let j = 0; j < NW; j++) {
      const c = wCrit[c0 + j], m = wMinor[c0 + j];
      bars.push({ left: X(j).toFixed(2) + '%', w: 'min(26px, ' + (64 / NW).toFixed(2) + '%)', total: String(c + m), hC: (c / bmax * 38).toFixed(1) + 'px', hM: (m / bmax * 38).toFixed(1) + 'px',
        dC: c ? 'block' : 'none', dM: m ? 'block' : 'none', week: WK[c0 + j], tip: 'Неделя с ' + WK[c0 + j] + ': критичных ' + c + ', некритичных ' + m });
    }
    const wbN = wb.filter(Boolean).length, wbLast = wb[NW - 1];
    const line = { band: self.bandPath(wb, X, Y), hasBand: wbN > 0, bandNote: wbN ? 'Серая полоса — уровень этих же недель в прошлые годы (до 5 лет).' + (wbLast && vr[NW - 1] != null ? ' Последняя неделя: ' + self.n1(vr[NW - 1]) + '%, в прошлые годы — ' + self.bandTxt(wbLast) + '.' : '') : 'Для сравнения с прошлыми годами мало истории.', net: pts(vn), road: pts(vr), dots: dots, ticks: ticks, endLeft: X(NW - 1).toFixed(2) + '%',
      roadTop: tr.toFixed(2) + '%', netTop: tn.toFixed(2) + '%', roadVal: self.n1(lr), netVal: self.n1(ln),
      minShow: jmin >= 0 ? 'block' : 'none', minLeft: jmin >= 0 ? X(jmin).toFixed(2) + '%' : '0%', minTop: jmin >= 0 ? Y(vr[jmin]).toFixed(2) + '%' : '0%', minVal: jmin >= 0 ? self.n1(vr[jmin]) : '', bars: bars };

    // ---- рейтинг
    const arr = rk[2], vals = arr.map(function (a) { return a[1]; }).concat(otNet == null ? [] : [otNet]);
    let dlo = vals.length ? Math.floor((Math.min.apply(null, vals) - 4) / 10) * 10 : 0, dhi = vals.length ? Math.ceil((Math.max.apply(null, vals) + 4) / 10) * 10 : 100;
    dlo = Math.max(0, dlo); dhi = Math.min(100, dhi); if (dhi <= dlo) dhi = dlo + 10;
    const pos = function (v) { return ((v - dlo) / (dhi - dlo) * 100).toFixed(2) + '%'; };
    const ranking = arr.map(function (a, j) {
      const me = a[0] === road;
      return { label: (j + 1) + '. ' + db.roads[a[0]], name: db.roads[a[0]], pos: j + 1, v: a[1], me: me, val: self.n1(a[1]), left: pos(a[1]), dot: me ? '#1F5FA8' : '#8A949E', color: me ? '#1F5FA8' : '#1B2530', fw: me ? 600 : 400,
        bg: me ? '#E8F0FA' : 'transparent', tip: db.roads[a[0]] + ': ' + self.n1(a[1]) + '% вовремя, рейсов ' + pN[0][a[0]],
        pick: function () { self.set({ road: a[0] }); } };
    });
    const rticks = [], rstep = dhi - dlo > 50 ? 20 : 10;
    for (let v = dlo + rstep; v <= dhi - 0.01; v += rstep) rticks.push({ label: String(v), left: pos(v) });

    // ---- станции
    const sl = [];
    for (let t = 0; t < ns; t++) if (db.stRoad[t] === road && sN[t]) sl.push(t);
    sl.sort(function (a, b) { return (sCrit[b] + sMinor[b]) - (sCrit[a] + sMinor[a]) || sCrit[b] - sCrit[a] || sN[b] - sN[a]; });
    const top = sl.slice(0, 8), smax = top.length ? Math.max(1, sCrit[top[0]] + sMinor[top[0]]) : 1;
    const stations = top.map(function (t) {
      return { name: db.stName[t], crit: sCrit[t], minor: sMinor[t], n: sN[t], wC: (sCrit[t] / smax * 100).toFixed(1) + '%', wM: (sMinor[t] / smax * 100).toFixed(1) + '%',
        dC: sCrit[t] ? 'block' : 'none', dM: sMinor[t] ? 'block' : 'none', total: String(sCrit[t] + sMinor[t]),
        tip: db.stName[t] + '\nСильных опозданий: ' + sCrit[t] + '\nНебольших: ' + sMinor[t] + '\nВсего рейсов: ' + sN[t] };
    });

    // ---- отмены по месяцам
    const NM = 12, mRN = new Int32Array(NM), mRC = new Int32Array(NM), mNN = new Int32Array(NM), mNC = new Int32Array(NM);
    const ymEnd = db.dayYm[endSun], ymLast = endSun + 1 === db.mStart[ymEnd + 1] ? ymEnd : ymEnd - 1;
    for (let m = 0; m < NM; m++) {
      const ym = ymLast - NM + 1 + m;
      if (ym < 0) continue;
      for (let i = db.start[db.mStart[ym]], e = db.start[db.mStart[ym + 1]]; i < e; i++) {
        if (carrier >= 0 && db.co[i] !== carrier) continue;
        if (ttype >= 0 && db.tgroup[db.ty[i]] !== ttype) continue;
        const f = db.fc[i], cx = (f === 1 || f === 2) && cm(db.ca[i]);
        mNN[m]++; if (cx) mNC[m]++;
        if (db.stRoad[db.st[i]] === road) { mRN[m]++; if (cx) mRC[m]++; }
      }
    }
    const mv = [], nv = [];
    for (let m = 0; m < NM; m++) { mv.push(rate(mRC[m], mRN[m])); nv.push(rate(mNC[m], mNN[m])); }
    const mall = mv.concat(nv).filter(function (v) { return v != null; });
    const mmaxRaw = mall.length ? Math.max.apply(null, mall) : 0;
    const mstep = mmaxRaw > 60 ? 25 : mmaxRaw > 24 ? 20 : mmaxRaw > 8 ? 5 : 1, mmax = Math.max(mstep, Math.ceil((mmaxRaw + mstep * 0.25) / mstep) * mstep);
    const mticks = []; for (let v = 0; v <= mmax + 0.01; v += mstep) mticks.push({ label: String(v), bottom: (v / mmax * 100).toFixed(2) + '%', color: v === 0 ? '#C3CAD1' : '#E6E9EC' });
    let jmax = -1; for (let m = 0; m < NM; m++) if (mv[m] != null && (jmax < 0 || mv[m] > mv[jmax])) jmax = m;
    const MS = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    const monthly = [];
    for (let m = 0; m < NM; m++) {
      const ymq = ymLast - NM + 1 + m, mi = ((ymq % 12) + 12) % 12, yy = String(db.y0 + Math.floor(ymq / 12)), v = mv[m], nn = nv[m], show = v != null && (m === jmax || m === NM - 1);
      monthly.push({ left: ((m + 0.5) / NM * 100).toFixed(2) + '%', h: (v == null ? 0 : v / mmax * 100).toFixed(2) + '%', nb: (nn == null ? 0 : nn / mmax * 100).toFixed(2) + '%',
        dn: nn == null ? 'none' : 'block', val: show ? self.n1(v) : '', lb: 'calc(' + (Math.max(v == null ? 0 : v, m === NM - 1 && nn != null ? nn : 0) / mmax * 100).toFixed(2) + '% + 4px)',
        label: MS[mi], year: m === 0 || mi === 0 ? yy : '', n: mRN[m], c: mRC[m],
        tip: db.ymName(ymq) + '\nОтменено на дороге: ' + self.n1(v) + '% (' + self.ints(mRC[m]) + ' из ' + self.ints(mRN[m]) + ')\nВсе дороги: ' + self.n1(nn) + '%' });
    }

    // ---- причины на дороге
    const cl = []; for (let c = 1; c < NC; c++) if (tC[c]) cl.push(c);
    cl.sort(function (a, b) { return tC[b] - tC[a] || a - b; });
    const cmax = cl.length ? tC[cl[0]] : 1, t = this._thr;
    const causes = cl.slice(0, 7).map(function (c) {
      const a = tCnt[c] ? tSum[c] / tCnt[c] : null, kind = a == null ? 0 : a > t[1] ? 1 : a >= t[0] ? 2 : 0;
      return { name: db.causeShort[c - 1], full: db.causes[c - 1], n: tC[c], on: c === cause, w: Math.round(tC[c] / cmax * 100) + '%', avg: self.n1(a), isCrit: kind === 1, isMinor: kind === 2, isPlain: kind === 0, mx: String(tMx[c]),
        bg: c === cause ? '#E8F0FA' : 'transparent', fw: c === cause ? 600 : 400, pick: function () { self.set({ cause: cause === c ? null : c }); } };
    });

    // ---- перевозчики
    const kl = []; for (let c = 0; c < NK; c++) if (kN[c]) kl.push(c);
    kl.sort(function (a, b) { return kN[b] - kN[a]; });
    const carriers = kl.slice(0, 7).map(function (c) {
      const o = rate(kOn[c], kN[c]);
      return { name: db.comp[c], n: self.ints(kN[c]), nV: kN[c], on: c === carrier, otV: o, cancV: rate(kCanc[c], kN[c]), ot: self.n1(o), otW: Math.round(o) + '%', cancP: self.n1(rate(kCanc[c], kN[c])), crit: kCrit[c], minor: kMinor[c],
        bg: c === carrier ? '#E8F0FA' : 'transparent', fw: c === carrier ? 600 : 400, pick: function () { self.set({ carrier: carrier === c ? null : c }); } };
    });

    // ---- подробный вид: недели, часы и дни недели, группы причин, причины по неделям
    const WH = 92;
    let wmax = 1; for (let j = 0; j < NW; j++) wmax = Math.max(wmax, wCrit[c0 + j] + wMinor[c0 + j]);
    const wpx = function (v) { return v ? Math.max(3, Math.round(v / wmax * WH)) + 'px' : '0px'; };
    const wbars = [];
    for (let j = 0; j < NW; j++) {
      const w = c0 + j, cc = wCrit[w], mm = wMinor[w];
      wbars.push({ hC: wpx(cc), hM: wpx(mm), dC: cc ? 'block' : 'none', dM: mm ? 'block' : 'none', top: String(cc + mm), week: WK[w],
        tip: 'Неделя ' + WK[w] + '–' + WKE[w] + '\nСильных опозданий: ' + cc + '\nНебольших: ' + mm + '\nОтмен: ' + wCanc[w] });
    }
    const sevQ = this.qstat(dls), sevT = this.sevText(sevQ);
    const wbarsNote = 'За период сильных опозданий — ' + pCrit[0][road] + ', небольших — ' + pMinor[0][road] + '.' + (sevT ? ' ' + sevT.charAt(0).toUpperCase() + sevT.slice(1) + '.' : '');

    // поезда, которые опаздывали чаще других
    const tl = [];
    trn.forEach(function (e) { if (e.crit + e.minor > 0) tl.push(e); });
    tl.sort(function (a, b) { return (b.crit + b.minor) - (a.crit + a.minor) || b.crit - a.crit || a.n - b.n || a.no - b.no; });
    const tmax = tl.length ? tl[0].crit + tl[0].minor : 1, TGS = ['пассажирский', 'грузовой', 'прочий'];
    const trains = tl.slice(0, 7).map(function (e) {
      const q = self.qstat(e.dls);
      return { no: e.no, name: '№ ' + e.no, kind: TGS[db.tgroup[e.ty]], crit: e.crit, minor: e.minor, n: e.n, total: (e.crit + e.minor) + ' из ' + e.n,
        wC: (e.crit / tmax * 100).toFixed(1) + '%', wM: (e.minor / tmax * 100).toFixed(1) + '%', dC: e.crit ? 'block' : 'none', dM: e.minor ? 'block' : 'none',
        tip: 'Поезд № ' + e.no + ', ' + TGS[db.tgroup[e.ty]] + '\n' + db.comp[e.co] + '\nСильных опозданий: ' + e.crit + '\nНебольших: ' + e.minor + '\nВсего отметок на станциях дороги: ' + e.n + '\nПоловина опозданий — до ' + self.mins(q.med) };
    });
    const who = s.who === 'st' ? 'st' : 'train';

    const HB = [15, 25, 35, 45, 55, 70, 1e9], WDN = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'], WDF = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
    const p2 = function (v) { return String(v).padStart(2, '0'); };
    const whRows = [];
    let worst = null;
    for (let d = 0; d < 7; d++) {
      const cells = [];
      for (let h = 0; h < 24; h++) {
        const nn = hwN[d * 24 + h], bb = hwBad[d * 24 + h], v = nn >= 3 ? bb / nn * 100 : null;
        let bg = 'var(--heat-empty)';
        if (v != null) for (let b = 0; b < HB.length; b++) if (v < HB[b]) { bg = 'var(--h' + b + ')'; break; }
        if (nn >= 10 && (worst == null || v > worst.v || (v === worst.v && nn > worst.n))) worst = { d: d, h: h, v: v, n: nn, b: bb };
        cells.push({ bg: bg, tip: WDF[d] + ', ' + p2(h) + ':00–' + p2((h + 1) % 24) + ':00\n' + (nn ? 'Не вовремя: ' + bb + ' из ' + nn + ' рейсов' + (v == null ? '' : ' (' + Math.round(v) + '%)') : 'Рейсов нет') });
      }
      whRows.push({ label: WDN[d], cells: cells, pct: wdN[d] ? Math.round(wdOn[d] / wdN[d] * 100) + '%' : '—', pctV: wdN[d] ? wdOn[d] / wdN[d] * 100 : null,
        tip: WDF[d] + '\nВовремя: ' + wdOn[d] + ' из ' + wdN[d] + ' рейсов' });
    }
    const whHours = []; for (let h = 0; h < 24; h++) whHours.push({ label: h % 3 === 0 ? String(h) : '' });
    const whNote = worst && worst.b ? 'Чаще всего сбои: ' + WDF[worst.d].toLowerCase() + ', с ' + worst.h + ':00 до ' + ((worst.h + 1) % 24) + ':00 — не вовремя ' + worst.b + ' из ' + worst.n + ' рейсов.' : 'Мало рейсов, чтобы выделить худшее время.';

    const GN = ['Пути, сигналы, связь', 'Поезд и бригада', 'Управление движением', 'Внешние события', 'Записано автоматически'];
    const GT = ['Неисправность пути, отказ устройств СЦБ, электроснабжение, связь, плановые работы', 'Неисправность подвижного состава, задержка подачи состава, нехватка бригады, увеличенная стоянка',
      'Организация движения, несоответствие плановым условиям движения', 'Передача поезда из-за рубежа, погода и другие внешние факторы, происшествия', 'Причина зарегистрирована автоматически'];
    let grS = 0, gnS = 0, gmax = 1;
    for (let g = 0; g < 5; g++) { grS += grR[g]; gnS += grN[g]; }
    for (let g = 0; g < 5; g++) gmax = Math.max(gmax, grS ? grR[g] / grS * 100 : 0, gnS ? grN[g] / gnS * 100 : 0);
    const groups = [];
    for (let g = 0; g < 5; g++) {
      if (!grR[g] && !grN[g]) continue;
      const pr = grS ? grR[g] / grS * 100 : null, pn = gnS ? grN[g] / gnS * 100 : null;
      groups.push({ name: GN[g], pct: pr == null ? '—' : Math.round(pr) + '%', w: ((pr || 0) / gmax * 100).toFixed(1) + '%', mark: ((pn || 0) / gmax * 100).toFixed(1) + '%', markShow: pn == null ? 'none' : 'block',
        sub: pn == null ? '' : 'сеть ' + Math.round(pn) + '%', n: grR[g], nNet: grN[g],
        tip: GN[g] + '\n' + GT[g] + '\nНа дороге: ' + grR[g] + ' из ' + grS + ' сбоев с причиной\nПо всем дорогам: ' + grN[g] + ' из ' + gnS });
    }
    const groupsNote = grS + grR[5] ? 'Причина записана у ' + self.ints(grS) + ' из ' + self.ints(grS + grR[5]) + ' сбоев. Остальные — без причины, в расчёт не входят.' : '';

    let cwmax = 1;
    const cwTop = cl.slice(0, 5);
    for (let q = 0; q < cwTop.length; q++) for (let j = 0; j < NW; j++) cwmax = Math.max(cwmax, cwk[cwTop[q] * TW + c0 + j]);
    const cwRows = cwTop.map(function (c) {
      const cells = [];
      for (let j = 0; j < NW; j++) {
        const v = cwk[c * TW + c0 + j], b = v ? Math.min(5, Math.max(1, Math.ceil(v / cwmax * 5))) : -1;
        cells.push({ t: v ? String(v) : '', bg: v ? 'var(--h' + b + ')' : 'var(--heat-empty)', fg: v ? 'var(--h' + b + 't)' : 'var(--muted)',
          tip: db.causeShort[c - 1] + '\nНеделя ' + WK[c0 + j] + '–' + WKE[c0 + j] + ': ' + v });
      }
      return { name: db.causeShort[c - 1], full: db.causes[c - 1], cells: cells, total: String(tC[c]), bg: c === cause ? '#E8F0FA' : 'transparent', fw: c === cause ? 600 : 400,
        pick: function () { self.set({ cause: cause === c ? null : c }); } };
    });
    const cwHead = []; for (let j = 0; j < NW; j++) cwHead.push({ label: WK[c0 + j] });
    const TGN = ['Пассажирские', 'Грузовые', 'Прочие'];
    const tyo = [this.opt('Все поезда', ttype < 0, { ttype: null })];
    for (let g = 0; g < 3; g++) tyo.push(this.opt(TGN[g], g === ttype, { ttype: g }, tyCnt[g] ? self.ints(tyCnt[g]) : ''));

    // ---- списки
    const ro = []; for (let r = 0; r < NR; r++) ro.push(this.opt(db.roads[r], r === road, { road: r }));
    const ko = [this.opt('Все перевозчики', carrier < 0, { carrier: null })];
    for (let j = 0; j < db.coList.length; j++) { const c = db.coList[j]; if (!coSeen[c] && c !== carrier) continue; ko.push(this.opt(db.comp[c], c === carrier, { carrier: c }, kN[c] ? self.ints(kN[c]) : '')); }
    const tCounts = new Int32Array(NC); for (let c = 1; c < NC; c++) tCounts[c] = tC[c];
    return {
      lg: this.legend(), roadName: db.roads[road], weeksN: NW,
      raw: { ot: ot, otNet: otNet, otPrev: otPrev, cp: cp, cpNet: cpNet, cpPrev: cpPrev, rank: rk[0], rankOf: rk[1], rankPrev: rkp[0], n: pN[0][road], canc: pCanc[0][road], carrier: carrier, cause: cause, end: endSun, ttype: ttype, typeName: ttype < 0 ? '' : TGN[ttype], hi: this._thr[1], lost: lost, xm: { known: knownR, crit: critR, knownNet: knownNet, critNet: critNet, full: rFull, part: rPart, q: sevQ }, grR: Array.from(grR), grN: Array.from(grN), wdOn: Array.from(wdOn), wdN: Array.from(wdN), hwN: Array.from(hwN), hwBad: Array.from(hwBad) },
      periodLabel: WK[c0] + '–' + db.fmt(endSun, true) + ', сравнение с ' + WK[p0] + '–' + WKE[c0 - 1],
      periodBtn: WK[c0] + '–' + db.fmt(endSun, true),
      ddDate: this.calModel('date', endSun - 6, endSun, function (idx) { self.set({ end: idx, calM: null }); }),
      prevWeek: function () { if (endSun - 7 >= 6) self.set({ end: endSun - 7, calM: null }); }, nextWeek: function () { if (endSun + 7 <= db.last) self.set({ end: endSun + 7, calM: null }); },
      prevWeekOp: endSun - 7 >= 6 ? 1 : 0.35, nextWeekOp: endSun + 7 <= db.last ? 1 : 0.35,
      anyOpen: !!s.open, closeAll: function () { self.setState({ open: null }); },
      ddRoad: this.ddModel('road', db.roads[road], false, ro),
      ddCarrier: this.ddModel('carrier', carrier < 0 ? 'Все' : db.comp[carrier], carrier >= 0, ko),
      ddCause: this.ddModel('cause', this.causeName(cause), cause >= 0, this.causeOptions(cause, tCounts)),
      w4: this.segItem('4 недели', NW === 4, { weeks: 4 }), w8: this.segItem('8 недель', NW === 8, { weeks: 8 }),
      ddType: this.ddModel('ttype', ttype < 0 ? 'Все' : TGN[ttype], ttype >= 0, tyo),
      hasFilters: carrier >= 0 || cause >= 0 || ttype >= 0, reset: function () { self.set({ carrier: null, cause: null, ttype: null }); },
      trains: trains, noTrains: trains.length === 0, trainsAll: tl.length, isTrains: who === 'train', isStations: who === 'st',
      whoA: this.segItem('Поезда', who === 'train', { who: 'train' }), whoB: this.segItem('Станции', who === 'st', { who: 'st' }),
      whoSub: who === 'train' ? 'Опоздания из всех отметок поезда на станциях дороги.' : 'Число опозданий на станции за период.', sevTip: this.sevTip(sevQ),
      wbars: wbars, wbarsNote: wbarsNote, busiest: worst, whRows: whRows, whHours: whHours, whNote: whNote, groups: groups, groupsNote: groupsNote, noGroups: groups.length === 0, cwRows: cwRows, cwHead: cwHead, noCw: cwRows.length === 0,
      // Значения уже рассчитаны для графика. Передаём их без округления в подпись выбранной недели.
      roadPath: path(vr), networkPath: path(vn),
      weekly: vr.map((value, j) => ({ road: value, network: vn[j], history: wb[j], end: WKE[c0 + j] })),
      k: k, line: line, ranking: ranking, rticks: rticks, netLeft: otNet == null ? '0%' : pos(otNet), netVal: self.n1(otNet),
      stations: stations, stTotal: db.roadSt[road], stShown: stations.length, noStations: stations.length === 0,
      monthly: monthly, mticks: mticks,
      causes: causes, causesTotal: cl.length, causesShown: causes.length, noCauses: causes.length === 0,
      carriers: carriers, carriersTotal: kl.length, carriersShown: carriers.length
    };
  }
}
