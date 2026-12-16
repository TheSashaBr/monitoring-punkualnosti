class Component extends DCLogic {
/*SHARED*/
  db() { return this._db || (this._db = railDB()); }
  dateOf(di) { return this.db().dateOf(di); }
  fmtDate(di, full) {
    const d = this.dateOf(di), dd = String(d.getUTCDate()).padStart(2, '0'), mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    return full ? dd + '.' + mm + '.' + d.getUTCFullYear() : dd + '.' + mm;
  }
  circles(list, r) {
    let s = '';
    for (let i = 0; i < list.length; i++) {
      const x = list[i][0], y = list[i][1];
      s += 'M' + (x - r).toFixed(1) + ' ' + y.toFixed(1) + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0z';
    }
    return s || 'M0 0';
  }
  renderVals() {
    const db = this.db(), s = this.S(), self = this;
    this._thr = this.thr();
    const date = s.date == null ? db.defDay : s.date, road = s.road == null ? -1 : s.road, station = s.station == null ? -1 : s.station;
    const cause = s.cause == null ? -1 : s.cause;
    const ttype = s.ttype == null ? -1 : s.ttype, carrier = s.carrier == null ? -1 : s.carrier;
    const tab = s.tab || 'delay', NR = db.roads.length, ns = db.stName.length, NK = db.comp.length;
    const cm = function (c) { return cause < 0 || c === cause; };
    const tcOk = function (i) { return (ttype < 0 || db.tgroup[db.ty[i]] === ttype) && (carrier < 0 || db.co[i] === carrier); };
    const baseOk = function (i) { const t = db.st[i]; return (road < 0 || db.stRoad[t] === road) && (station < 0 || t === station) && tcOk(i); };
    const aggM = {};
    const agg = function (d) {
      if (d < 0 || d > db.last) return null;
      if (aggM[d]) return aggM[d];
      return (aggM[d] = agg0(d));
    };
    const agg0 = function (d) {
      const r = { n: 0, on: 0, dev: 0, canc: 0, crit: 0, minor: 0 };
      for (let i = db.start[d]; i < db.start[d + 1]; i++) {
        if (!baseOk(i)) continue;
        r.n++;
        const c = db.ca[i], f = db.fc[i];
        if (c === 0 && f === 0) r.on++;
        if (!cm(c)) continue;
        const cn = f === 1 || f === 2, stt = self.stOf(f, db.dl[i]);
        if (c > 0 || cn) r.dev++;
        if (cn) r.canc++;
        if (stt === 1) r.crit++; else if (stt === 2) r.minor++;
      }
      return r;
    };
    const a0 = agg(date), a1 = agg(date - 1), a7 = agg(date - 7);
    const P = function (a) { return a && a.n ? a.on / a.n * 100 : null; };
    const C = function (a) { return a && a.n ? a.canc / a.n * 100 : null; };
    const r1 = function (x) { return Math.round(x * 10) / 10; };
    const dP = function (x, y) { return x == null || y == null ? '—' : self.sg(r1(x) - r1(y)) + ' п.п.'; };
    const dN = function (x, y, key) { return x && y ? self.sgi(x[key] - y[key]) : '—'; };
    const k = {
      n: a0.n, onCnt: a0.on, ot: self.n1(P(a0)), otD1: dP(P(a0), P(a1)), otD7: dP(P(a0), P(a7)),
      dev: self.ints(a0.dev), devD1: dN(a0, a1, 'dev'), devD7: dN(a0, a7, 'dev'),
      canc: a0.canc, cancP: self.n1(C(a0)), cancD1: dP(C(a0), C(a1)), cancD7: dP(C(a0), C(a7)),
      crit: self.ints(a0.crit), critD1: dN(a0, a1, 'crit'), critD7: dN(a0, a7, 'crit'),
      minor: self.ints(a0.minor), minorD1: dN(a0, a1, 'minor'), minorD7: dN(a0, a7, 'minor')
    };

    // ---- за день: дороги, причины, станции, схема, рейсы
    const rN = new Int32Array(NR), rOn = new Int32Array(NR), rCrit = new Int32Array(NR), rMinor = new Int32Array(NR), rCanc = new Int32Array(NR);
    const r1N = new Int32Array(NR), r1On = new Int32Array(NR);
    const cCnt = new Int32Array(db.causes.length + 1);
    let withCause = 0, devAll = 0, cancNo = 0, cancAll = 0;
    const sN = new Int32Array(ns), sCrit = new Int32Array(ns), sMinor = new Int32Array(ns), sCanc = new Int32Array(ns);
    const mN = new Int32Array(ns), mCrit = new Int32Array(ns), mMinor = new Int32Array(ns), mCanc = new Int32Array(ns), mMax = new Int32Array(ns);
    const trips = [];
    const tyN = new Int32Array(3), tyOn = new Int32Array(3), tyLate = new Int32Array(3), tyCanc = new Int32Array(3);
    const kN = new Int32Array(NK), kOn = new Int32Array(NK), kLate = new Int32Array(NK), kCanc = new Int32Array(NK);
    const hN = new Int32Array(24), hCrit = new Int32Array(24), hMinor = new Int32Array(24), hCanc = new Int32Array(24);
    const kdN = [0, 0], kdOn = [0, 0], lad = [0, 0, 0, 0, 0, 0, 0], LO = this._thr[0], HI = this._thr[1];
    let lost = 0, maxDl = 0, maxAt = -1, knownN = 0, critAll = 0, cFull = 0, cPart = 0;
    const dls = [];
    for (let i = db.start[date]; i < db.start[date + 1]; i++) {
      const t = db.st[i], rr = db.stRoad[t], c = db.ca[i], f = db.fc[i], cn = f === 1 || f === 2, stt = self.stOf(f, db.dl[i]), okC = cm(c);
      const g = db.tgroup[db.ty[i]], kk = db.co[i], isOn = c === 0 && f === 0;
      const rsOk = (road < 0 || rr === road) && (station < 0 || t === station), tyOk = ttype < 0 || g === ttype, coOk = carrier < 0 || kk === carrier;
      if (rsOk && coOk) { tyN[g]++; if (isOn) tyOn[g]++; if (okC) { if (stt === 1 || stt === 2) tyLate[g]++; else if (stt === 3) tyCanc[g]++; } }
      if (rsOk && tyOk) { kN[kk]++; if (isOn) kOn[kk]++; if (okC) { if (stt === 1 || stt === 2) kLate[kk]++; else if (stt === 3) kCanc[kk]++; } }
      if (!tyOk || !coOk) continue;
      rN[rr]++; if (c === 0 && f === 0) rOn[rr]++;
      if (okC) { if (stt === 1) rCrit[rr]++; else if (stt === 2) rMinor[rr]++; else if (stt === 3) rCanc[rr]++; }
      if (road < 0 || rr === road) {
        sN[t]++;
        if (okC) { if (stt === 1) sCrit[t]++; else if (stt === 2) sMinor[t]++; else if (stt === 3) sCanc[t]++; }
      }
      if (!baseOk(i)) continue;
      if (c > 0) { cCnt[c]++; withCause++; } else if (cn) { cCnt[0]++; }
      if (c > 0 || cn) devAll++;
      if (!cn) { if (db.dl[i] !== -32768) { knownN++; if (db.dl[i] > HI) critAll++; } if (okC && db.dl[i] >= LO) dls.push(db.dl[i]); } else if (okC) { if (f === 1) cFull++; else cPart++; }
      if (cn) { cancAll++; if (c === 0) cancNo++; }
      mN[t]++;
      if (okC) {
        if (stt === 1) { mCrit[t]++; if (db.dl[i] > mMax[t]) mMax[t] = db.dl[i]; } else if (stt === 2) mMinor[t]++; else if (stt === 3) mCanc[t]++;
        if (stt !== 0 || c > 0) trips.push(i);
      }
      const kq = db.kind[i] ? 0 : 1; kdN[kq]++; if (isOn) kdOn[kq]++;
      const pl = db.plan[i];
      if (pl >= 0) { const h = Math.floor(pl / 60) % 24; hN[h]++; if (okC) { if (stt === 1) hCrit[h]++; else if (stt === 2) hMinor[h]++; else if (stt === 3) hCanc[h]++; } }
      if (!cn && okC) {
        const d = db.dl[i];
        if (d === -32768) lad[6]++;
        else { lad[d <= 0 ? 0 : d < LO ? 1 : d <= HI ? 2 : d <= 15 ? 3 : d <= 60 ? 4 : 5]++; if (d > 0) { lost += d; if (d > maxDl) { maxDl = d; maxAt = i; } } }
      }
    }
    if (date - 1 >= 0) for (let i = db.start[date - 1]; i < db.start[date]; i++) { if (!tcOk(i)) continue; const rr = db.stRoad[db.st[i]]; r1N[rr]++; if (db.ca[i] === 0 && db.fc[i] === 0) r1On[rr]++; }

    const roads = [];
    for (let r = 0; r < NR; r++) {
      if (!rN[r]) continue;
      const ot = rOn[r] / rN[r] * 100, ot1 = r1N[r] ? r1On[r] / r1N[r] * 100 : null, okN = rN[r] - rCrit[r] - rMinor[r] - rCanc[r];
      roads.push({ idx: r, otv: ot, name: db.roads[r], n: rN[r], ot: self.n1(ot), dlt: ot1 == null ? '—' : self.sg(r1(ot) - r1(ot1)),
        crit: rCrit[r], minor: rMinor[r], canc: rCanc[r], ok: okN,
        dCrit: rCrit[r] ? 'block' : 'none', dMinor: rMinor[r] ? 'block' : 'none', dCanc: rCanc[r] ? 'block' : 'none', dOk: okN ? 'block' : 'none',
        tip: db.roads[r] + ': критичных ' + rCrit[r] + ', некритичных ' + rMinor[r] + ', отменено ' + rCanc[r] + ', остальных ' + okN,
        bg: r === road ? '#E8F0FA' : 'transparent', fw: r === road ? 600 : 400,
        pick: (function (r) { return function () { self.set({ road: road === r ? null : r, station: null, page: 0 }); }; })(r) });
    }
    roads.sort(function (a, b) { return a.otv - b.otv || b.n - a.n; });

    const cl = [];
    for (let c = 1; c < cCnt.length; c++) if (cCnt[c]) cl.push(c);
    cl.sort(function (a, b) { return cCnt[b] - cCnt[a] || a - b; });
    const cmax = cl.length ? cCnt[cl[0]] : 1;
    const causes = cl.slice(0, 5).map(function (c) {
      return { name: db.causeShort[c - 1], full: db.causes[c - 1], n: cCnt[c], w: Math.round(cCnt[c] / cmax * 100) + '%',
        bg: c === cause ? '#E8F0FA' : 'transparent', fw: c === cause ? 600 : 400,
        pick: function () { self.set({ cause: cause === c ? null : c, page: 0 }); } };
    });

    const sl = [];
    for (let t = 0; t < ns; t++) if (sCrit[t] + sMinor[t] + sCanc[t] > 0) sl.push(t);
    sl.sort(function (a, b) {
      return (sCrit[b] + sMinor[b] + sCanc[b]) - (sCrit[a] + sMinor[a] + sCanc[a]) || sCrit[b] - sCrit[a] || sMinor[b] - sMinor[a] || (db.stName[a] < db.stName[b] ? -1 : 1);
    });
    const stMax = sl.length ? Math.max(1, sCrit[sl[0]] + sMinor[sl[0]] + sCanc[sl[0]]) : 1;
    const stations = sl.slice(0, 6).map(function (t) {
      const tot = sCrit[t] + sMinor[t] + sCanc[t], wp = function (v) { return (v / stMax * 100).toFixed(1) + '%'; };
      return { name: db.stName[t], road: db.roads[db.stRoad[t]], n: sN[t], crit: sCrit[t], minor: sMinor[t], canc: sCanc[t], total: String(tot),
        wC: wp(sCrit[t]), wM: wp(sMinor[t]), wX: wp(sCanc[t]), dC: sCrit[t] ? 'block' : 'none', dM: sMinor[t] ? 'block' : 'none', dX: sCanc[t] ? 'block' : 'none',
        tip: db.stName[t] + ', ' + db.roads[db.stRoad[t]] + ' дорога\nСильных опозданий: ' + sCrit[t] + '\nНебольших: ' + sMinor[t] + '\nОтмен: ' + sCanc[t] + '\nВсего рейсов: ' + sN[t],
        hasCrit: sCrit[t] > 0, hasMinor: sMinor[t] > 0, hasCanc: sCanc[t] > 0,
        bg: t === station ? '#E8F0FA' : 'transparent', fw: t === station ? 600 : 400,
        pick: function () { self.set({ station: station === t ? null : t, page: 0 }); } };
    });

    // схема
    const gNone = [], gOk = [], gCancel = [], gMinor = [], gCrit = [], marks = [], small = [], critPts = [];
    for (let t = 0; t < ns; t++) {
      const pt = [db.sx[t], db.sy[t], t];
      if (mCrit[t]) { gCrit.push(pt); marks.push(pt); critPts.push(pt); }
      else if (mMinor[t]) { gMinor.push(pt); marks.push(pt); }
      else if (mCanc[t]) { gCancel.push(pt); small.push(pt); }
      else if (mN[t]) { gOk.push(pt); small.push(pt); }
      else gNone.push(pt);
    }
    const hit = function (a, b) { return !(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]); };
    const TF = ['translate(9px, -50%)', 'translate(-50%, 8px)', 'translate(calc(-100% - 9px), -50%)', 'translate(-50%, calc(-100% - 8px))',
      'translate(7px, 5px)', 'translate(7px, calc(-100% - 5px))', 'translate(calc(-100% - 7px), 5px)', 'translate(calc(-100% - 7px), calc(-100% - 5px))'];
    // sc — во сколько раз карта на экране крупнее координатной сетки; cw — ширина буквы в пикселях
    const place = function (cands, sc, cw, maxN, hard, soft) {
      const placed = [], out = [], U = function (px) { return px / sc; };
      for (let q = 0; q < cands.length && out.length < maxN; q++) {
        const pt = cands[q], name = db.stName[pt[2]], w = U(name.length * cw + 4), x = pt[0], y = pt[1];
        const cand = [[x + U(9), y - U(7), x + U(9) + w, y + U(7)], [x - w / 2, y + U(8), x + w / 2, y + U(22)],
          [x - U(9) - w, y - U(7), x - U(9), y + U(7)], [x - w / 2, y - U(22), x + w / 2, y - U(8)],
          [x + U(7), y + U(5), x + U(7) + w, y + U(19)], [x + U(7), y - U(19), x + U(7) + w, y - U(5)], [x - U(7) - w, y + U(5), x - U(7), y + U(19)], [x - U(7) - w, y - U(19), x - U(7), y - U(5)]];
        let best = -1, bc = 1e9;
        for (let j = 0; j < cand.length; j++) {
          const bx = cand[j];
          if (bx[0] < U(2) || bx[2] > db.MW - U(2) || bx[1] < U(2) || bx[3] > db.MH - U(2)) continue;
          let cost = j;
          for (let u = 0; u < placed.length; u++) if (hit(bx, placed[u])) cost += 1000;
          for (let u = 0; u < hard.length; u++) { const m = hard[u]; if (m !== pt && hit(bx, [m[0] - U(6), m[1] - U(6), m[0] + U(6), m[1] + U(6)])) cost += 1000; }
          for (let u = 0; u < soft.length; u++) { const m = soft[u]; if (m !== pt && hit(bx, [m[0] - U(3), m[1] - U(3), m[0] + U(3), m[1] + U(3)])) cost += 4; }
          if (cost < bc) { bc = cost; best = j; }
        }
        if (best < 0 || bc >= 1000) continue;
        placed.push(cand[best]);
        out.push({ name: name, left: (x / db.MW * 100).toFixed(2) + '%', top: (y / db.MH * 100).toFixed(2) + '%', tf: TF[best] });
      }
      return out;
    };
    critPts.sort(function (a, b) { return mMax[b[2]] - mMax[a[2]] || a[0] - b[0]; });
    const labels = place(critPts, 1, 6.5, 6, marks, small);
    // большая карта: точки-кнопки и больше подписей
    const bigPts = [], mapOpen = !!s.mapOpen;
    if (mapOpen) {
      const add = function (pt, cls) {
        const t = pt[2], parts = [];
        if (mCrit[t]) parts.push('Сильных опозданий: ' + mCrit[t] + (mMax[t] ? ', до ' + self.dl(mMax[t]).replace('+', '') : ''));
        if (mMinor[t]) parts.push('Небольших опозданий: ' + mMinor[t]);
        if (mCanc[t]) parts.push('Отмен: ' + mCanc[t]);
        bigPts.push({ cls: cls, left: (pt[0] / db.MW * 100).toFixed(2) + '%', top: (pt[1] / db.MH * 100).toFixed(2) + '%',
          tip: db.stName[t] + ', ' + db.roads[db.stRoad[t]] + ' дорога\n' + parts.join('\n') + '\nВсего рейсов: ' + mN[t],
          pick: function () { self.set({ station: t, mapOpen: false, page: 0 }); } });
      };
      for (let u = 0; u < gCancel.length; u++) add(gCancel[u], 'cancel');
      for (let u = 0; u < gMinor.length; u++) add(gMinor[u], 'minor');
      for (let u = 0; u < gCrit.length; u++) add(gCrit[u], 'crit');
    }
    const canPts = gCancel.slice().sort(function (a, b) { return mCanc[b[2]] - mCanc[a[2]] || a[0] - b[0]; });
    const bigLabels = mapOpen ? place(critPts.concat(gMinor, canPts), 1.7, 7, 32, marks.concat(gCancel), gOk) : [];
    const map = { pNone: self.circles(gNone, 1.3), pOk: self.circles(gOk, 2), pCancel: self.circles(gCancel, 3), pMinor: self.circles(gMinor, 4.5), pCrit: self.circles(gCrit, 5.5),
      labels: labels, bigPts: bigPts, bigLabels: bigLabels, pNoneB: mapOpen ? self.circles(gNone, 0.8) : 'M0 0', pOkB: mapOpen ? self.circles(gOk, 1.25) : 'M0 0', cCrit: gCrit.length, cMinor: gMinor.length, cCancel: gCancel.length, cOk: gOk.length, withTrips: ns - gNone.length, total: ns };

    // рейсы
    const sto = function (i) { return self.stOf(db.fc[i], db.dl[i]); };
    const minDl = s.minDl == null ? 0 : s.minDl, dlOk = function (i) { return !minDl || db.dl[i] >= minDl; };
    let nDelay = 0, nCancel = 0, nAllF = 0;
    const late = [];
    for (let j = 0; j < trips.length; j++) { const q = sto(trips[j]); if (q === 1 || q === 2) { if (dlOk(trips[j])) { nDelay++; nAllF++; } late.push(trips[j]); } else { if (q === 3) nCancel++; nAllF++; } }
    late.sort(function (a, b) { return db.dl[b] - db.dl[a] || db.plan[a] - db.plan[b]; });
    // Обе группы строятся независимо. Для пояснения считаем их пересечение.
    const overlap = late.filter(i => db.ca[i] === 0 && db.fc[i] === 0).length;
    const peak = late.length ? {
      station: db.stName[db.st[late[0]]], delay: self.dl(db.dl[late[0]]),
      pick: function () { self.set({ station: db.st[late[0]], tab: 'delay', page: 0 }); }
    } : null;
    const topLate = late.slice(0, 5).map(function (i) { const c = db.ca[i]; return { train: String(db.train[i]), station: db.stName[db.st[i]], road: db.roads[db.stRoad[db.st[i]]], delay: self.dl(db.dl[i]).replace('+', ''), cause: c ? db.causeShort[c - 1] : 'не указана' }; });
    const list = trips.filter(function (i) { const q = sto(i), isL = q === 1 || q === 2; if (isL && !dlOk(i)) return false; return tab === 'all' ? true : tab === 'cancel' ? q === 3 : isL; });
    const ord = [2, 0, 1, 3];
    list.sort(function (a, b) {
      const qa = sto(a), qb = sto(b);
      if (ord[qa] !== ord[qb]) return ord[qa] - ord[qb];
      if (qa === 1 || qa === 2) return db.dl[b] - db.dl[a] || db.plan[a] - db.plan[b];
      return db.plan[a] - db.plan[b] || db.train[a] - db.train[b];
    });
    const PS = (this.props && this.props.pageSize) || 8, pages = Math.max(1, Math.ceil(list.length / PS)), page = Math.min(s.page || 0, pages - 1);
    const rows = list.slice(page * PS, page * PS + PS).map(function (i) {
      const q = sto(i), d = db.dl[i] === -32768 ? null : db.dl[i], c = db.ca[i];
      return { isCrit: q === 1, isMinor: q === 2, isCancel: q === 3, isReg: q === 0, cancelLabel: db.fc[i] === 1 ? 'Отменён' : 'Отменён частично',
        bg: q === 1 ? '#FCE4E1' : q === 2 ? '#FFF4CC' : 'transparent',
        train: String(db.train[i]), type: db.types[db.ty[i]], station: db.stName[db.st[i]], road: db.roads[db.stRoad[db.st[i]]], company: db.comp[db.co[i]],
        event: db.kind[i] ? 'Отправление' : 'Прибытие', plan: self.hm(db.plan[i]), fact: d == null || db.plan[i] < 0 ? '—' : self.hm(db.plan[i] + d),
        delay: self.dl(d), dlW: q === 1 || q === 2 ? 600 : 400,
        cause: c ? db.causeShort[c - 1] : 'не указана', causeFull: c ? db.causes[c - 1] : 'Причина не указана', causeColor: c ? '#1B2530' : '#5E6872' };
    });
    const from = list.length ? page * PS + 1 : 0, to = Math.min(list.length, page * PS + PS);

    // ---- подробный вид: часы, 14 дней, лестница опозданий, типы поездов, перевозчики
    const wd = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], WDG = ['воскресенье', 'понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу'], WDP = ['воскресеньям', 'понедельникам', 'вторникам', 'средам', 'четвергам', 'пятницам', 'субботам'];

    // ---- требует внимания: сравнение с тем же днём недели за 8 предыдущих недель
    const okA = function (i) { return (road < 0 || db.stRoad[db.st[i]] === road) && tcOk(i); };
    const dayStat = function (d) {
      const o = { n: 0, canc: 0, rN: new Int32Array(NR), rOn: new Int32Array(NR), sBad: new Map(), crit: new Map() };
      if (d < 0 || d > db.last) return o;
      for (let i = db.start[d]; i < db.start[d + 1]; i++) {
        if (!okA(i)) continue;
        const t = db.st[i], rr = db.stRoad[t], f = db.fc[i], cn = f === 1 || f === 2, stt = self.stOf(f, db.dl[i]);
        o.n++; if (cn) o.canc++;
        o.rN[rr]++; if (db.ca[i] === 0 && f === 0) o.rOn[rr]++;
        if (stt === 1 || cn) o.sBad.set(t, (o.sBad.get(t) || 0) + 1);
        if (stt === 1 && !o.crit.has(db.train[i])) o.crit.set(db.train[i], i);
      }
      return o;
    };
    const T0 = dayStat(date), base = [];
    for (let k = 1; k <= 8; k++) if (date - 7 * k >= 0) base.push(dayStat(date - 7 * k));
    const wdP = WDP[this.dateOf(date).getUTCDay()];
    const att = [];
    if (base.length >= 3 && T0.n >= 20) {
      // отмены
      const cs = self.band(base.map(function (b) { return b.n ? b.canc / b.n * 100 : null; })), cp = T0.canc / T0.n * 100;
      if (cs && cp >= cs.hi + 10) att.push({ kind: 'canc', sev: cp - cs.hi, main: 'Доля отмен — ' + Math.round(cp) + '%', usual: 'обычно по ' + wdP + ' ' + self.bandTxt(cs), tip: 'Отменено ' + T0.canc + ' из ' + T0.n + ' рейсов' + (road >= 0 ? ' на дороге' : '') + '\nОбычно по ' + wdP + ' (8 недель): ' + self.bandTxt(cs) });
      // дороги
      const ra = [];
      for (let r = 0; r < NR; r++) {
        if (T0.rN[r] < 10) continue;
        const b = self.band(base.map(function (x) { return x.rN[r] >= 5 ? x.rOn[r] / x.rN[r] * 100 : null; })), p = T0.rOn[r] / T0.rN[r] * 100;
        if (b && p <= b.lo - 15) ra.push({ kind: 'road', sev: b.lo - p, id: r, main: db.roads[r] + ': вовремя ' + Math.round(p) + '%', usual: 'обычно ' + self.bandTxt(b),
          tip: db.roads[r] + ' дорога\nВовремя: ' + T0.rOn[r] + ' из ' + T0.rN[r] + ' рейсов\nОбычно по ' + wdP + ' (8 недель): ' + self.bandTxt(b) + '\nНажмите, чтобы оставить только эту дорогу' });
      }
      ra.sort(function (a, b) { return b.sev - a.sev; });
      // станции
      const sa = [];
      T0.sBad.forEach(function (cnt, t) {
        let sum = 0; for (let k = 0; k < base.length; k++) sum += base[k].sBad.get(t) || 0;
        const mean = sum / base.length;
        if (cnt >= 3 && cnt >= 2 * mean + 2) sa.push({ kind: 'st', sev: cnt - mean, id: t, main: db.stName[t] + ': ' + cnt + ' ' + self.plural(cnt, 'сбой', 'сбоя', 'сбоев'),
          usual: mean < 0.5 ? 'обычно почти нет' : 'обычно около ' + Math.max(1, Math.round(mean)), tip: db.stName[t] + ', ' + db.roads[db.stRoad[t]] + ' дорога\nСильных опозданий и отмен: ' + cnt + '\nВ среднем по ' + wdP + ' (8 недель): ' + self.n1(mean) + '\nНажмите, чтобы оставить только эту станцию' });
      });
      sa.sort(function (a, b) { return b.sev - a.sev || a.id - b.id; });
      // поезда, которые сильно опаздывают не первый день
      const prev = []; for (let k = 1; k <= 7; k++) prev.push(dayStat(date - k));
      const ta = [];
      T0.crit.forEach(function (i, no) {
        let c = 1; for (let k = 0; k < 7; k++) if (prev[k].crit.has(no)) c++;
        if (c >= 4) ta.push({ kind: 'train', sev: c, id: db.st[i], no: no, main: 'Поезд ' + no + ' сильно опаздывает ' + c + ' ' + self.plural(c, 'день', 'дня', 'дней') + ' из 8', usual: 'сегодня — ' + db.stName[db.st[i]],
          tip: 'Поезд ' + no + '\nСильное опоздание в ' + c + ' из последних 8 дней, включая выбранный\nСегодня: ' + db.stName[db.st[i]] + ', ' + self.dl(db.dl[i]).replace('+', '') + '\nНажмите, чтобы открыть эту станцию' });
      });
      ta.sort(function (a, b) { return b.sev - a.sev || a.no - b.no; });
      [].concat(att.splice(0), ra.slice(0, 2), sa.slice(0, 2), ta.slice(0, 2)).slice(0, 6).forEach(function (e) { att.push(e); });
    }
    const attention = att.map(function (e) {
      return { main: e.main, usual: e.usual, tip: e.tip, dot: e.kind === 'canc' ? 'dot cancel' : 'dot crit',
        pick: e.kind === 'road' ? function () { self.set({ road: e.id, station: null, page: 0 }); } : e.kind === 'canc' ? function () { self.set({ tab: 'cancel', page: 0 }); } : function () { self.set({ station: e.id, page: 0 }); } };
    });
    const attNote = base.length < 3 ? 'Мало истории для сравнения: нужно хотя бы 3 предыдущие недели.' : T0.n < 20 ? 'Слишком мало рейсов по выбранным условиям, чтобы сравнивать с обычным.' : 'Всё в пределах обычного: заметных отклонений от прошлых недель нет.';
    const p2 = function (v) { return String(v).padStart(2, '0'); };
    const HH = 92;
    let hmax = 0, hpeak = -1;
    for (let h = 0; h < 24; h++) { const tt = hCrit[h] + hMinor[h] + hCanc[h]; if (tt > hmax) { hmax = tt; hpeak = h; } }
    const hpx = function (v) { return v ? Math.max(3, Math.round(v / hmax * HH)) + 'px' : '0px'; };
    const hours = [];
    for (let h = 0; h < 24; h++) {
      const tt = hCrit[h] + hMinor[h] + hCanc[h];
      hours.push({ hC: hpx(hCrit[h]), hM: hpx(hMinor[h]), hX: hpx(hCanc[h]), dC: hCrit[h] ? 'block' : 'none', dM: hMinor[h] ? 'block' : 'none', dX: hCanc[h] ? 'block' : 'none',
        top: h === hpeak && tt ? String(tt) : '', label: h % 3 === 0 ? String(h) : '', total: tt,
        tip: p2(h) + ':00–' + p2((h + 1) % 24) + ':00, рейсов по расписанию: ' + hN[h] + '\nСильных опозданий: ' + hCrit[h] + '\nНебольших: ' + hMinor[h] + '\nОтмен: ' + hCanc[h] });
    }
    const hoursNote = hmax ? 'Больше всего сбоев — с ' + hpeak + ':00 до ' + ((hpeak + 1) % 24) + ':00: ' + hmax + '.' : 'В этот день сбоев по выбранным условиям нет.';

    // норма дня: тот же день недели за 8 предыдущих недель
    const normOf = function (d) { const vs = []; for (let k = 1; k <= 8; k++) { const a = agg(d - 7 * k); if (a && a.n >= 5) vs.push(P(a)); } return self.band(vs); };
    const TD = 14, tr = [];
    let tOn = 0, tN = 0;
    for (let j = 0; j < TD; j++) { const d = date - TD + 1 + j, a = d === date ? a0 : agg(d); tr.push({ d: d, a: a, v: P(a), b: d >= 0 ? normOf(d) : null }); if (a && a.n) { tOn += a.on; tN += a.n; } }
    const tv = tr.filter(function (e) { return e.v != null; }).map(function (e) { return e.v; });
    tr.forEach(function (e) { if (e.b) tv.push(e.b.lo, e.b.hi); });
    let tlo = tv.length ? Math.floor((Math.min.apply(null, tv) - 3) / 10) * 10 : 0, thi = tv.length ? Math.ceil((Math.max.apply(null, tv) + 3) / 10) * 10 : 100;
    tlo = Math.max(0, tlo); thi = Math.min(100, thi); if (thi - tlo < 20) { if (tlo >= 10) tlo -= 10; else thi += 10; }
    const tstep = thi - tlo > 40 ? 20 : 10, tticks = [];
    for (let v = tlo; v <= thi + 0.01; v += tstep) tticks.push({ label: String(v), top: ((thi - v) / (thi - tlo) * 100).toFixed(2) + '%' });
    const tX = function (j) { return (j + 0.5) / TD * 100; }, tY = function (v) { return (thi - v) / (thi - tlo) * 100; };
    const tavg = tN ? tOn / tN * 100 : null, tpts = [], tdays = [], txl = [];
    for (let j = 0; j < TD; j++) {
      const e = tr[j];
      if (e.v != null) tpts.push(tX(j).toFixed(2) + ',' + tY(e.v).toFixed(2));
      if (e.d < 0) continue;
      const dt = this.dateOf(e.d), can = e.d >= db.first;
      tdays.push({ sl: (j / TD * 100).toFixed(2) + '%', sw: (100 / TD).toFixed(2) + '%', top: e.v == null ? '50%' : tY(e.v).toFixed(2) + '%', dd: e.v == null ? 'none' : 'block', cls: e.d === date ? 'pt' : 'pt sm',
        tip: this.fmtDate(e.d, true) + ', ' + wd[dt.getUTCDay()] + '\n' + (e.v == null ? 'Рейсов нет' : 'Вовремя: ' + self.n1(e.v) + '% (' + e.a.on + ' из ' + e.a.n + ')\nОтменено: ' + e.a.canc + ', опозданий: ' + (e.a.crit + e.a.minor)) + (e.b ? '\nОбычно в этот день недели: ' + self.bandTxt(e.b) : ''),
        pick: (function (d, can) { return function () { if (can && d !== date) self.set({ date: d, calM: null, page: 0 }); }; })(e.d, can) });
      if (j % 4 === 1) txl.push({ left: tX(j).toFixed(2) + '%', label: this.fmtDate(e.d) });
    }
    const trend = { band: self.bandPath(tr.map(function (e) { return e.b; }), tX, tY), norm: tr[TD - 1].b, normTxt: self.bandTxt(tr[TD - 1].b), wdName: WDG[this.dateOf(date).getUTCDay()], wdP: WDP[this.dateOf(date).getUTCDay()], pts: tpts.join(' ') || '0,0', days: tdays, ticks: tticks, xl: txl, avg: tavg, avgTop: tavg == null ? '50%' : tY(tavg).toFixed(2) + '%', avgShow: tavg == null ? 'none' : 'block',
      avgLbl: tavg == null ? '' : 'в среднем ' + Math.round(tavg) + '%', vals: tr.map(function (e) { return e.v; }) };

    let ladTot = 0, ladMax = 1;
    for (let q = 0; q < 7; q++) { ladTot += lad[q]; if (lad[q] > ladMax) ladMax = lad[q]; }
    const LN = ['Без опоздания', 'Опоздали на 1–' + (LO - 1) + ' мин', 'На ' + (LO === HI ? LO : LO + '–' + HI) + ' мин', 'На ' + (HI + 1) + '–15 мин', 'На 16–60 мин', 'Больше часа', 'Время не записано'];
    const LC = ['#8A949E', '#8A949E', '#F2B600', '#C9342C', '#C9342C', '#C9342C', '#D9DEE3'];
    const ladder = [];
    for (let q = 0; q < 7; q++) {
      if (q === 6 && !lad[q]) continue;
      ladder.push({ name: LN[q], n: self.ints(lad[q]), pct: ladTot ? Math.round(lad[q] / ladTot * 100) + '%' : '—', w: (lad[q] / ladMax * 100).toFixed(1) + '%', color: LC[q],
        tip: LN[q] + ': ' + lad[q] + ' из ' + ladTot + ' рейсов без отмены' });
    }
    const sevQ = this.qstat(dls), sevT = this.sevText(sevQ);
    const ladderNote = lost ? (sevT ? 'Половина опозданий' + sevT.slice(8) + '. ' : '') + 'Самое большое: ' + self.dl(maxDl).replace('+', '') + ' — поезд ' + db.train[maxAt] + ', ' + db.stName[db.st[maxAt]] + '.' : 'Опозданий по выбранным условиям нет.';
    const ladderSub = 'Рейсы без отмен: по расписанию и с опозданием.';

    const TGN = ['Пассажирские', 'Грузовые', 'Прочие'], TGT = ['Пассажирские и дополнительные пассажирские поезда', 'Грузовые и дополнительные грузовые поезда', 'Порожние составы, одиночные локомотивы, маневровые и хозяйственные поезда'];
    const pcw = function (a, b) { return b ? Math.max(1, Math.round(a / b * 100)) + '%' : '0%'; }, pct0 = function (a, b) { return b ? Math.round(a / b * 100) + '%' : '—'; };
    const types = [0, 1, 2].map(function (g) {
      return { name: TGN[g], pct: pct0(tyOn[g], tyN[g]), w: pcw(tyOn[g], tyN[g]), sub: 'опозд. ' + tyLate[g] + ' · отм. ' + tyCanc[g], n: tyN[g], on: tyOn[g], canc: tyCanc[g],
        bg: g === ttype ? '#E8F0FA' : 'transparent', fw: g === ttype ? 600 : 400,
        tip: TGT[g] + '\nРейсов: ' + tyN[g] + ', вовремя: ' + tyOn[g] + '\nОпоздали: ' + tyLate[g] + ', отменено: ' + tyCanc[g],
        pick: function () { self.set({ ttype: ttype === g ? null : g, page: 0 }); } };
    });
    const KN = ['При отправлении', 'При прибытии'], KT = ['Отправление с начальной станции маршрута', 'Прибытие на станцию'];
    const kinds = [0, 1].map(function (q) {
      return { name: KN[q], pct: pct0(kdOn[q], kdN[q]), w: pcw(kdOn[q], kdN[q]), sub: kdOn[q] + ' из ' + kdN[q], n: kdN[q], on: kdOn[q], tip: KT[q] + '\nВовремя: ' + kdOn[q] + ' из ' + kdN[q] + ' рейсов' };
    });
    const kl = []; for (let c = 0; c < NK; c++) if (kN[c]) kl.push(c);
    kl.sort(function (a, b) { return kN[b] - kN[a] || a - b; });
    const coDay = kl.slice(0, 6).map(function (c) {
      return { name: db.comp[c], pct: pct0(kOn[c], kN[c]), w: pcw(kOn[c], kN[c]), sub: 'отменено ' + kCanc[c], n: kN[c], on: kOn[c], canc: kCanc[c],
        bg: c === carrier ? '#E8F0FA' : 'transparent', fw: c === carrier ? 600 : 400,
        tip: db.comp[c] + '\nРейсов: ' + kN[c] + ', вовремя: ' + kOn[c] + '\nОпоздали: ' + kLate[c] + ', отменено: ' + kCanc[c],
        pick: function () { self.set({ carrier: carrier === c ? null : c, page: 0 }); } };
    });
    const tyo = [this.opt('Все поезда', ttype < 0, { ttype: null, page: 0 })];
    for (let g = 0; g < 3; g++) tyo.push(this.opt(TGN[g], g === ttype, { ttype: g, page: 0 }, tyN[g] ? String(tyN[g]) : ''));
    const koo = [this.opt('Все перевозчики', carrier < 0, { carrier: null, page: 0 })];
    for (let j = 0; j < kl.length; j++) koo.push(this.opt(db.comp[kl[j]], kl[j] === carrier, { carrier: kl[j], page: 0 }, String(kN[kl[j]])));
    const chips = [];
    if (ttype >= 0) chips.push({ label: 'Поезда: ' + TGN[ttype].toLowerCase(), clear: function () { self.set({ ttype: null, page: 0 }); } });
    if (carrier >= 0) chips.push({ label: 'Перевозчик: ' + db.comp[carrier], clear: function () { self.set({ carrier: null, page: 0 }); } });
    const chipsD = [];
    if (minDl) { const mc = { label: 'Опоздание от ' + self.mins(minDl), clear: function () { self.set({ minDl: null, page: 0 }); } }; chips.push(mc); chipsD.push(mc); }
    const repChips = [];
    if (road >= 0) repChips.push({ label: 'дорога ' + db.roads[road] });
    if (station >= 0) repChips.push({ label: 'станция ' + db.stName[station] });
    if (cause >= 0) repChips.push({ label: 'причина: ' + this.causeName(cause) });
    if (ttype >= 0) repChips.push({ label: 'поезда ' + TGN[ttype].toLowerCase() });
    if (carrier >= 0) repChips.push({ label: 'перевозчик ' + db.comp[carrier] });
    if (minDl) repChips.push({ label: 'опоздание от ' + self.mins(minDl) });

    // даты и выпадающие списки
    const cur = this.dateOf(date);
    const ddDate = this.calModel('date', date, date, function (idx) { self.set({ date: idx, calM: null, page: 0 }); });

    const ro = [this.opt('Все дороги', road < 0, { road: null, station: null, page: 0 })];
    for (let r = 0; r < NR; r++) ro.push(this.opt(db.roads[r], r === road, { road: r, station: null, page: 0 }, rN[r] ? String(rN[r]) : ''));
    const q = (s.stQuery || '').trim().toLowerCase(), so = [], lim = 40;
    let found = 0;
    for (let j = 0; j < ns; j++) {
      const t = db.stSorted[j];
      if (road >= 0 && db.stRoad[t] !== road) continue;
      if (q && db.stName[t].toLowerCase().indexOf(q) < 0) continue;
      found++;
      if (so.length < lim) so.push(this.opt(db.stName[t], t === station, { station: t, page: 0, stQuery: '' }, db.roads[db.stRoad[t]]));
    }
    if (!q) so.unshift(this.opt('Все станции', station < 0, { station: null, page: 0, stQuery: '' }));
    const ddSt = this.ddModel('station', station < 0 ? 'Все' : db.stName[station], station >= 0, so,
      { q: s.stQuery || '', onQ: function (e) { self.setState({ stQuery: e && e.target ? e.target.value : '' }); },
        hasMore: found > lim || found === 0, more: found === 0 ? 'Станций не найдено' : 'Показаны ' + lim + ' из ' + found + '. Уточните поиск' });

    return {
      lg: this.legend(), raw: { a0: a0, a1: a1, a7: a7, date: date, lo: this._thr[0], hi: this._thr[1], nDelay: nDelay, nCancel: nCancel, nAll: nAllF },
      dateLabel: this.fmtDate(date, true) + ', ' + wd[cur.getUTCDay()], dateFull: this.fmtDate(date, true),
      d1: date - 1 >= 0 ? this.fmtDate(date - 1) : '—', d7: date - 7 >= 0 ? this.fmtDate(date - 7) : '—',
      prevDay: function () { if (date > db.first) self.set({ date: date - 1, calM: null, page: 0 }); },
      nextDay: function () { if (date < db.last) self.set({ date: date + 1, calM: null, page: 0 }); },
      prevDayOp: date > db.first ? 1 : 0.35, nextDayOp: date < db.last ? 1 : 0.35,
      anyOpen: !!s.open, closeAll: function () { self.setState({ open: null, stQuery: '' }); },
      ddDate: ddDate,
      ddRoad: this.ddModel('road', road < 0 ? 'Все' : db.roads[road], road >= 0, ro),
      ddSt: ddSt,
      ddCause: this.ddModel('cause', this.causeName(cause), cause >= 0, this.causeOptions(cause, cCnt)),
      ddType: this.ddModel('ttype', ttype < 0 ? 'Все' : TGN[ttype], ttype >= 0, tyo),
      ddCo: this.ddModel('carrier', carrier < 0 ? 'Все' : db.comp[carrier], carrier >= 0, koo),
      hasFilters: road >= 0 || station >= 0 || cause >= 0 || ttype >= 0 || carrier >= 0 || minDl > 0, chips: chips, chipsD: chipsD, repChips: repChips, topLate: topLate, overlap: overlap, peak: peak,
      reset: function () { self.set({ road: null, station: null, cause: null, ttype: null, carrier: null, minDl: null, page: 0 }); },
      attention: attention, hasAtt: attention.length > 0, noAtt: attention.length === 0, attNote: attNote, attSub: 'Тот же день недели за 8 недель',
      readDay: agg, hourTotals: hN, eventIndices: trips, hours: hours, hoursNote: hoursNote, trend: trend, ladder: ladder, ladderNote: ladderNote, ladderSub: ladderSub, types: types, kinds: kinds, coDay: coDay, noCoDay: coDay.length === 0,
      xm: { known: knownN, crit: critAll, full: cFull, part: cPart, q: sevQ }, sevTip: this.sevTip(sevQ),
      det: { lad: lad, lost: lost, hCrit: Array.from(hCrit), hMinor: Array.from(hMinor), hCanc: Array.from(hCanc) },
      mapOpen: mapOpen, openMap: function () { self.set({ mapOpen: true }); }, closeMap: function () { self.set({ mapOpen: false }); },
      k: k, map: map, roads: roads,
      causes: causes, hasCauses: causes.length > 0, noCauses: causes.length === 0,
      note: { withCause: withCause, dev: devAll, cancNo: cancNo, canc: cancAll },
      stations: stations, hasStations: stations.length > 0, noStations: stations.length === 0,
      tab0: this.segItem('Задержки ' + nDelay, tab === 'delay', { tab: 'delay', page: 0 }),
      tab1: this.segItem('Отмены ' + nCancel, tab === 'cancel', { tab: 'cancel', page: 0 }),
      tab2: this.segItem('Все ' + nAllF, tab === 'all', { tab: 'all', page: 0 }),
      trips: rows, hasTrips: rows.length > 0, noTrips: rows.length === 0,
      pageLabel: from + '–' + to + ' из ' + list.length,
      prevPage: function () { if (page > 0) self.setState({ page: page - 1 }); }, nextPage: function () { if (page < pages - 1) self.setState({ page: page + 1 }); },
      prevPageOp: page > 0 ? 1 : 0.35, nextPageOp: page < pages - 1 ? 1 : 0.35
    };
  }
}
