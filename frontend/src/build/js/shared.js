  S() { return this.state || {}; }
  set(patch) { this.setState(Object.assign({ open: null }, patch)); }
  n1(v, d) {
    if (v == null || isNaN(v)) return '—';
    const dd = d == null ? 1 : d, a = Math.abs(v).toFixed(dd);
    return (v < 0 && parseFloat(a) !== 0 ? '−' : '') + a.replace('.', ',');
  }
  sg(v, d) {
    if (v == null || isNaN(v)) return '—';
    const dd = d == null ? 1 : d, a = Math.abs(v).toFixed(dd);
    if (parseFloat(a) === 0) return a.replace('.', ',');
    return (v > 0 ? '+' : '−') + a.replace('.', ',');
  }
  ints(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  sgi(n) { if (n == null || isNaN(n)) return '—'; if (!n) return '0'; return (n > 0 ? '+' : '−') + this.ints(Math.abs(n)); }
  dl(m) {
    if (m == null) return '—';
    if (m === 0) return '0 мин';
    const a = Math.abs(m);
    const s = a >= 60 ? Math.floor(a / 60) + ' ч ' + String(a % 60).padStart(2, '0') + ' мин' : a + ' мин';
    return (m > 0 ? '+' : '−') + s;
  }
  hm(m) {
    if (m == null || m < 0) return '—';
    const x = ((m % 1440) + 1440) % 1440;
    return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
  }
  pct(a, b) { return b ? a / b * 100 : null; }
  thr() {
    const p = this.props || {};
    let lo = parseInt(p.yellowFromMin, 10); if (!(lo >= 1)) lo = 4;
    let hi = parseInt(p.redAboveMin, 10); if (!(hi >= lo)) hi = Math.max(5, lo);
    return [lo, hi];
  }
  legend() {
    const t = this._thr;
    return { minor: (t[0] === t[1] ? String(t[0]) : t[0] + '–' + t[1]) + ' мин', crit: 'от ' + (t[1] + 1) + ' мин', minorShort: t[0] + '–' + t[1], critShort: 'от ' + (t[1] + 1) };
  }
  // 0 в графике, 1 критично, 2 некритично, 3 отменён
  stOf(fc, dl) {
    const t = this._thr;
    if (fc === 1 || fc === 2) return 3;
    if (dl > t[1]) return 1;
    if (dl >= t[0]) return 2;
    return 0;
  }
  ddModel(id, value, active, options, extra) {
    const self = this, open = (this.S().open || null) === id;
    const m = { open: open, exp: open ? 'true' : 'false', value: value, border: active ? '#1F5FA8' : '#C5CCD3', options: options,
      toggle: function () { self.setState({ open: open ? null : id, stQuery: '' }); } };
    return extra ? Object.assign(m, extra) : m;
  }
  opt(label, selected, patch, hint) {
    const self = this;
    return { label: label, hint: hint || '', bg: selected ? '#E8F0FA' : 'transparent', fw: selected ? 600 : 400, pick: function () { self.set(patch); } };
  }
  segItem(label, on, patch) {
    const self = this;
    return { label: label, bg: on ? '#1F5FA8' : '#FFFFFF', color: on ? '#FFFFFF' : '#1B2530', fw: on ? 600 : 400, pressed: on ? 'true' : 'false', pick: function () { self.set(patch); } };
  }
  causeOptions(sel, counts) {
    const db = this.db(), o = [this.opt('Все причины', sel < 0, { cause: null, page: 0 })];
    for (let c = 1; c <= db.causes.length; c++) o.push(this.opt(db.causeShort[c - 1], sel === c, { cause: c, page: 0 }, counts ? (counts[c] ? String(counts[c]) : '') : ''));
    o.push(this.opt('Не указана', sel === 0, { cause: 0, page: 0 }, counts ? (counts[0] ? String(counts[0]) : '') : ''));
    return o;
  }
  causeName(sel) { const db = this.db(); return sel < 0 ? 'Все' : sel === 0 ? 'Не указана' : db.causeShort[sel - 1]; }
  // календарь на все годы: m — месяц от января первого года; закрашиваются дни selFrom..selTo
  calModel(id, selFrom, selTo, onPick) {
    const self = this, db = this.db(), s = this.S(), open = (s.open || null) === id;
    const MN = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    const m = s.calM == null ? db.dayYm[selTo] : s.calM, y = Math.floor(m / 12), first = db.mStart[m], dim = db.mStart[m + 1] - first, lead = db.dayWd[first];
    const days = [], years = [];
    for (let j = 0; j < lead; j++) days.push({ label: '', vis: 'hidden', bg: 'transparent', color: '#1B2530', fw: 400, pick: function () {} });
    for (let d = 0; d < dim; d++) {
      const idx = first + d, on = idx >= selFrom && idx <= selTo;
      days.push({ label: String(d + 1), vis: 'visible', bg: on ? 'var(--accent-fill)' : 'transparent', color: on ? 'var(--on-fill)' : 'var(--ink)', fw: on ? 600 : 400,
        pick: (function (idx) { return function () { onPick(idx); }; })(idx) });
    }
    for (let yy = 0; yy < db.years; yy++) {
      years.push({ label: String(db.y0 + yy), bg: yy === y ? '#E8F0FA' : 'transparent', fw: yy === y ? 600 : 400,
        pick: (function (yy) { return function () { self.setState({ calM: yy * 12 + m % 12 }); }; })(yy) });
    }
    return { open: open, exp: open ? 'true' : 'false', month: MN[m % 12] + ' ' + (db.y0 + y), days: days, years: years,
      toggle: function () { self.setState({ open: open ? null : id, calM: null, stQuery: '' }); },
      prevM: function () { self.setState({ calM: Math.max(0, m - 1) }); }, nextM: function () { self.setState({ calM: Math.min(db.months - 1, m + 1) }); },
      prevVis: m > 0 ? 'visible' : 'hidden', nextVis: m < db.months - 1 ? 'visible' : 'hidden' };
  }
  // выбор месяца: сначала год, затем месяц
  monthModel(id, sel, key) {
    const self = this, db = this.db(), s = this.S(), open = (s.open || null) === id;
    const MS = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    const y = s.mpY == null ? Math.floor(sel / 12) : s.mpY, years = [], months = [];
    for (let yy = 0; yy < db.years; yy++) {
      years.push({ label: String(db.y0 + yy), bg: yy === y ? '#E8F0FA' : 'transparent', fw: yy === y ? 600 : 400, pick: (function (yy) { return function () { self.setState({ mpY: yy }); }; })(yy) });
    }
    for (let m = 0; m < 12; m++) {
      const ym = y * 12 + m, on = ym === sel;
      months.push({ label: MS[m], ym: ym, bg: on ? 'var(--accent-fill)' : 'transparent', color: on ? 'var(--on-fill)' : 'var(--ink)', fw: on ? 600 : 400,
        pick: (function (ym) { return function () { const pt = { page: 0, mpY: null }; pt[key] = ym; self.set(pt); }; })(ym) });
    }
    return { open: open, exp: open ? 'true' : 'false', value: db.ymName(sel), year: String(db.y0 + y), years: years, months: months,
      toggle: function () { self.setState({ open: open ? null : id, mpY: null, stQuery: '' }); } };
  }
  // медиана, 90-й процентиль и максимум списка минут (линейная интерполяция, как в pandas)
  qstat(arr) {
    const n = arr.length;
    if (!n) return { n: 0, med: null, p90: null, max: null };
    const a = arr.slice().sort(function (x, y) { return x - y; });
    const q = function (p) { const h = (n - 1) * p, i = Math.floor(h); return i + 1 < n ? a[i] + (a[i + 1] - a[i]) * (h - i) : a[i]; };
    return { n: n, med: q(0.5), p90: q(0.9), max: a[n - 1] };
  }
  mins(m) { const v = Math.round(m); return v >= 60 ? Math.floor(v / 60) + ' ч ' + String(v % 60).padStart(2, '0') + ' мин' : v + ' мин'; }
  // «половина — до 8 мин, каждое десятое — от 43 мин»; при малом числе опозданий короче или пусто
  sevText(q) {
    if (q.n < 3) return '';
    return 'половина — до ' + this.mins(q.med) + (q.n >= 10 ? ', каждое десятое — от ' + this.mins(q.p90) : '');
  }
  sevTip(q) {
    if (!q.n) return 'Опозданий нет';
    return 'Насколько опаздывали\nОпозданий от ' + this._thr[0] + ' мин у поездов без отмены: ' + this.ints(q.n) + '\nПоловина из них — не больше ' + this.mins(q.med) +
      (q.n >= 10 ? '\nКаждое десятое — от ' + this.mins(q.p90) : '') + '\nСамое большое — ' + this.mins(q.max);
  }
  // коридор нормы: средняя половина значений (от 25-го до 75-го процентиля); нужно не меньше 3 значений
  band(vals) {
    const a = vals.filter(function (v) { return v != null; }).sort(function (x, y) { return x - y; }), n = a.length;
    if (n < 3) return null;
    const q = function (p) { const h = (n - 1) * p, i = Math.floor(h); return i + 1 < n ? a[i] + (a[i + 1] - a[i]) * (h - i) : a[i]; };
    return { lo: q(0.25), hi: q(0.75), n: n };
  }
  bandTxt(b) { if (!b) return '—'; const a = Math.round(b.lo), c = Math.round(b.hi); return a === c ? 'около ' + a + '%' : a + '–' + c + '%'; }
  // многоугольники коридора для svg 0..100: X(j), Y(v); разрывы там, где нормы нет
  bandPath(bands, X, Y) {
    const out = [];
    let seg = [];
    const flush = function () {
      if (seg.length) {
        const up = seg.map(function (e) { return X(e.j).toFixed(2) + ',' + Y(e.b.hi).toFixed(2); }), dn = seg.slice().reverse().map(function (e) { return X(e.j).toFixed(2) + ',' + Y(e.b.lo).toFixed(2); });
        if (seg.length === 1) { const e = seg[0], x0 = (X(e.j) - 1.2).toFixed(2), x1 = (X(e.j) + 1.2).toFixed(2); out.push('M' + x0 + ',' + Y(e.b.hi).toFixed(2) + ' L' + x1 + ',' + Y(e.b.hi).toFixed(2) + ' L' + x1 + ',' + Y(e.b.lo).toFixed(2) + ' L' + x0 + ',' + Y(e.b.lo).toFixed(2) + ' Z'); }
        else out.push('M' + up.join(' L') + ' L' + dn.join(' L') + ' Z');
      }
      seg = [];
    };
    for (let j = 0; j < bands.length; j++) { if (bands[j]) seg.push({ j: j, b: bands[j] }); else flush(); }
    flush();
    return out.join(' ') || 'M0 0';
  }
  plural(n, a, b, c) { n = Math.abs(n); const t = n % 100, u = n % 10; return t > 10 && t < 20 ? c : u === 1 ? a : u > 1 && u < 5 ? b : c; }
