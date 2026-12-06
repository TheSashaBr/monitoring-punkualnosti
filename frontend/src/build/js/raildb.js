// Общая база для трёх вкладок: все события 2013–2023, распаковывается один раз
function railDB() {
  if (railDB.c) return railDB.c;
  // данные: либо встроены в страницу (z, base64), либо пришли с сервера (bin)
  const D = RAIL;
  let zb = D.bin;
  if (!zb) { const bin = atob(D.z); zb = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) zb[i] = bin.charCodeAt(i); }
  const u = railInflate(zb), n = D.n, ND = D.days, NKEY = D.keys;
  let o = 0;
  // колонка записана побайтовыми слоями: сначала младшие байты всех значений, затем старшие
  const rd = function (len, w, Arr) {
    const a = new Arr(len);
    for (let k = 0; k < w; k++) { const sh = 8 * k, b = o + k * len; for (let i = 0; i < len; i++) a[i] |= u[b + i] << sh; }
    o += w * len;
    return a;
  };
  const cnt = rd(ND, 2, Uint16Array), kd = rd(n, 3, Int32Array), dl = rd(n, 2, Int16Array), rel = rd(n, 2, Int16Array), ca = rd(n, 1, Int8Array), fc = rd(n, 1, Int8Array);
  const kTr = rd(NKEY, 3, Int32Array), kSt = rd(NKEY, 2, Int16Array), kPl = rd(NKEY, 2, Int16Array), kKind = rd(NKEY, 1, Int8Array), kCo = rd(NKEY, 1, Int8Array), kTy = rd(NKEY, 1, Int8Array);
  if (o !== u.length) throw new Error('Данные повреждены');
  for (let i = 1; i < NKEY; i++) kTr[i] += kTr[i - 1];
  const start = new Int32Array(ND + 1), di = new Int16Array(n), train = new Int32Array(n), st = new Int16Array(n), plan = new Int16Array(n),
    kind = new Int8Array(n), co = new Int8Array(n), ty = new Int8Array(n), coCnt = new Int32Array(D.comp.length);
  let p = 0;
  for (let d = 0; d < ND; d++) {
    start[d] = p;
    let key = 0;
    for (const e = p + cnt[d]; p < e; p++) {
      key += kd[p];
      di[p] = d; train[p] = kTr[key]; st[p] = kSt[key]; plan[p] = kPl[key]; kind[p] = kKind[key]; co[p] = kCo[key]; ty[p] = kTy[key];
      coCnt[co[p]]++;
    }
  }
  start[ND] = n;
  // календарь: день 0 — 1 января 2013
  const Y0 = D.y0 || 2013, B0 = Date.UTC(Y0, 0, 1), dLast = new Date(B0 + (ND - 1) * 86400000);
  const NM = (dLast.getUTCFullYear() - Y0) * 12 + dLast.getUTCMonth() + 1;
  const dayYm = new Int16Array(ND), dayDom = new Int8Array(ND), dayWd = new Int8Array(ND), mStart = new Int32Array(NM + 1);
  for (let d = 0; d < ND; d++) {
    const dt = new Date(B0 + d * 86400000), ym = (dt.getUTCFullYear() - Y0) * 12 + dt.getUTCMonth();
    dayYm[d] = ym; dayDom[d] = dt.getUTCDate(); dayWd[d] = (dt.getUTCDay() + 6) % 7;
    if (dt.getUTCDate() === 1) mStart[ym] = d;
  }
  mStart[NM] = ND;
  const idx = function (y, m, d) { return Math.round((Date.UTC(y, m - 1, d) - B0) / 86400000); };
  const dateOf = function (d) { return new Date(B0 + d * 86400000); };
  const fmt = function (d, full) {
    const t = dateOf(d), dd = String(t.getUTCDate()).padStart(2, '0'), mm = String(t.getUTCMonth() + 1).padStart(2, '0');
    return full ? dd + '.' + mm + '.' + t.getUTCFullYear() : dd + '.' + mm;
  };
  const MF = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  const ymName = function (ym) { return MF[((ym % 12) + 12) % 12] + ' ' + (Y0 + Math.floor(ym / 12)); };
  // станции и схема
  const MW = 600, PAD = 14, LON0 = 19.5, LAT1 = 70.0, K = 0.5, SC = (MW - 2 * PAD) / ((166.6 - LON0) * K), MH = 247;
  const ns = D.st.length, stName = [], stRoad = new Int8Array(ns), sx = new Float32Array(ns), sy = new Float32Array(ns), roadSt = new Int32Array(D.roads.length);
  for (let i = 0; i < ns; i++) { stName.push(D.st[i][0]); stRoad[i] = D.st[i][1]; roadSt[D.st[i][1]]++; sx[i] = PAD + (D.st[i][3] - LON0) * K * SC; sy[i] = PAD + (LAT1 - D.st[i][2]) * SC; }
  const stSorted = []; for (let i = 0; i < ns; i++) stSorted.push(i);
  stSorted.sort(function (a, b) { return stName[a] < stName[b] ? -1 : stName[a] > stName[b] ? 1 : 0; });
  const coList = []; for (let c = 0; c < D.comp.length; c++) if (coCnt[c]) coList.push(c);
  coList.sort(function (a, b) { return coCnt[b] - coCnt[a] || a - b; });
  // сводка по месяцам за все годы (для графиков за 11 лет); результат запоминается по набору фильтров
  const aggCache = {};
  const ymAgg = function (road, carrier, cause) {
    const key = road + '|' + carrier + '|' + cause;
    if (aggCache[key]) return aggCache[key];
    const N = new Int32Array(NM), C = new Int32Array(NM), ON = new Int32Array(NM), CX = new Int32Array(NM);
    for (let ym = 0; ym < NM; ym++) {
      let nn = 0, cc = 0, on = 0, cx = 0;
      for (let i = start[mStart[ym]], e = start[mStart[ym + 1]]; i < e; i++) {
        if (carrier >= 0 && co[i] !== carrier) continue;
        if (road >= 0 && stRoad[st[i]] !== road) continue;
        nn++;
        const f = fc[i], c = ca[i];
        if (f === 1 || f === 2) { cc++; if (cause < 0 || c === cause) cx++; } else if (c === 0 && f === 0) on++;
      }
      N[ym] = nn; C[ym] = cc; ON[ym] = on; CX[ym] = cx;
    }
    return (aggCache[key] = { n: N, c: C, on: ON, cx: CX });
  };
  // что открыть по умолчанию: знакомые даты 2023 года, если они есть в данных, иначе самые свежие
  const lastFull = dLast.getUTCDate() === new Date(Date.UTC(dLast.getUTCFullYear(), dLast.getUTCMonth() + 1, 0)).getUTCDate() ? NM - 1 : NM - 2;
  const inR = function (d) { return d >= 0 && d < ND; };
  const dflt = { day: inR(idx(2023, 10, 12)) ? idx(2023, 10, 12) : ND - 1, end: inR(idx(2023, 10, 8)) && idx(2023, 10, 8) >= 6 ? idx(2023, 10, 8) : ND - 1 };
  dflt.a = (2023 - Y0) * 12 + 6 < NM && (2023 - Y0) * 12 + 6 > 0 ? (2023 - Y0) * 12 + 6 : Math.max(0, lastFull);
  dflt.b = Math.max(0, dflt.a - 1);
  const MG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const rangeDays = 'с 1 января ' + Y0 + ' по ' + dLast.getUTCDate() + ' ' + MG[dLast.getUTCMonth()] + ' ' + dLast.getUTCFullYear();
  const rangeMonths = 'с января ' + Y0 + ' по ' + ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'][dLast.getUTCMonth()] + ' ' + dLast.getUTCFullYear();
  const ny = Math.ceil(NM / 12), yearsTxt = ny + ' ' + (ny % 10 === 1 && ny % 100 !== 11 ? 'год' : ny % 10 >= 2 && ny % 10 <= 4 && (ny % 100 < 10 || ny % 100 >= 20) ? 'года' : 'лет');
  railDB.c = { n: n, days: ND, months: NM, years: Math.ceil(NM / 12), y0: Y0, first: 0, last: ND - 1,
    start: start, di: di, train: train, st: st, co: co, ty: ty, kind: kind, plan: plan, dl: dl, rel: rel, ca: ca, fc: fc,
    dayYm: dayYm, dayDom: dayDom, dayWd: dayWd, mStart: mStart, idx: idx, dateOf: dateOf, fmt: fmt, ymName: ymName, MF: MF, ymAgg: ymAgg,
    stName: stName, stRoad: stRoad, roadSt: roadSt, sx: sx, sy: sy, stSorted: stSorted, MW: MW, MH: MH, coList: coList,
    roads: D.roads, comp: D.comp, causes: D.causes, causeShort: D.causeShort, types: D.types, tgroup: D.tgroup,
    defDay: dflt.day, defEnd: dflt.end, defA: dflt.a, defB: dflt.b, defRoad: Math.max(0, D.roads.indexOf('Московская')),
    rangeDays: rangeDays, rangeMonths: rangeMonths, yearsTxt: yearsTxt, rangeYears: Y0 + '–' + dLast.getUTCFullYear(), lastYear: dLast.getUTCFullYear(),
    version: D.version, updated: D.updated };
  return railDB.c;
}
