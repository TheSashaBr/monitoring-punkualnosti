
class DCLogic {
  constructor(props, onChange) { this.props = props || {}; this.state = {}; this._onChange = onChange; }
  setState(p) { this.state = Object.assign({}, this.state, typeof p === 'function' ? p(this.state) : p); if (this._onChange) this._onChange(); }
}

(()=>{var h=Uint8Array,S=Uint16Array,gr=Int32Array,tr=new h([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),er=new h([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),yr=new h([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),ir=function(r,n){for(var t=new S(31),o=0;o<31;++o)t[o]=n+=1<<r[o-1];for(var i=new gr(t[30]),o=1;o<30;++o)for(var c=t[o];c<t[o+1];++c)i[c]=c-t[o]<<5|o;return{b:t,r:i}},ar=ir(tr,2),or=ar.b,wr=ar.r;or[28]=258,wr[258]=28;var sr=ir(er,0),mr=sr.b,Ir=sr.r,Y=new S(32768);for(a=0;a<32768;++a)g=(a&43690)>>1|(a&21845)<<1,g=(g&52428)>>2|(g&13107)<<2,g=(g&61680)>>4|(g&3855)<<4,Y[a]=((g&65280)>>8|(g&255)<<8)>>1;var g,a,I=(function(r,n,t){for(var o=r.length,i=0,c=new S(n);i<o;++i)r[i]&&++c[r[i]-1];var y=new S(n);for(i=1;i<n;++i)y[i]=y[i-1]+c[i-1]<<1;var p;if(t){p=new S(1<<n);var z=15-n;for(i=0;i<o;++i)if(r[i])for(var U=i<<4|r[i],w=n-r[i],e=y[r[i]-1]++<<w,s=e|(1<<w)-1;e<=s;++e)p[Y[e]>>z]=U}else for(p=new S(o),i=0;i<o;++i)r[i]&&(p[i]=Y[y[r[i]-1]++]>>15-r[i]);return p}),B=new h(288);for(a=0;a<144;++a)B[a]=8;var a;for(a=144;a<256;++a)B[a]=9;var a;for(a=256;a<280;++a)B[a]=7;var a;for(a=280;a<288;++a)B[a]=8;var a,fr=new h(32);for(a=0;a<32;++a)fr[a]=5;var a;var xr=I(B,9,1);var zr=I(fr,5,1),V=function(r){for(var n=r[0],t=1;t<r.length;++t)r[t]>n&&(n=r[t]);return n},u=function(r,n,t){var o=n/8|0;return(r[o]|r[o+1]<<8)>>(n&7)&t},W=function(r,n){var t=n/8|0;return(r[t]|r[t+1]<<8|r[t+2]<<16)>>(n&7)},Ar=function(r){return(r+7)/8|0},Mr=function(r,n,t){return(n==null||n<0)&&(n=0),(t==null||t>r.length)&&(t=r.length),new h(r.subarray(n,t))};var Sr=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],l=function(r,n,t){var o=new Error(n||Sr[r]);if(o.code=r,Error.captureStackTrace&&Error.captureStackTrace(o,l),!t)throw o;return o},Ur=function(r,n,t,o){var i=r.length,c=o?o.length:0;if(!i||n.f&&!n.l)return t||new h(0);var y=!t,p=y||n.i!=2,z=n.i;y&&(t=new h(i*3));var U=function(_){var rr=t.length;if(_>rr){var nr=new h(Math.max(rr*2,_));nr.set(t),t=nr}},w=n.f||0,e=n.p||0,s=n.b||0,x=n.l,Z=n.d,F=n.m,T=n.n,G=i*8;do{if(!x){w=u(r,e,1);var O=u(r,e+1,3);if(e+=3,O)if(O==1)x=xr,Z=zr,F=9,T=5;else if(O==2){var P=u(r,e,31)+257,j=u(r,e+10,15)+4,J=P+u(r,e+5,31)+1;e+=14;for(var D=new h(J),$=new h(19),f=0;f<j;++f)$[yr[f]]=u(r,e+f*3,7);e+=j*3;for(var K=V($),ur=(1<<K)-1,lr=I($,K,1),f=0;f<J;){var Q=lr[u(r,e,ur)];e+=Q&15;var v=Q>>4;if(v<16)D[f++]=v;else{var A=0,E=0;for(v==16?(E=3+u(r,e,3),e+=2,A=D[f-1]):v==17?(E=3+u(r,e,7),e+=3):v==18&&(E=11+u(r,e,127),e+=7);E--;)D[f++]=A}}var X=D.subarray(0,P),m=D.subarray(P);F=V(X),T=V(m),x=I(X,F,1),Z=I(m,T,1)}else l(1);else{var v=Ar(e)+4,q=r[v-4]|r[v-3]<<8,L=v+q;if(L>i){z&&l(0);break}p&&U(s+q),t.set(r.subarray(v,L),s),n.b=s+=q,n.p=e=L*8,n.f=w;continue}if(e>G){z&&l(0);break}}p&&U(s+131072);for(var vr=(1<<F)-1,cr=(1<<T)-1,H=e;;H=e){var A=x[W(r,e)&vr],M=A>>4;if(e+=A&15,e>G){z&&l(0);break}if(A||l(2),M<256)t[s++]=M;else if(M==256){H=e,x=null;break}else{var k=M-254;if(M>264){var f=M-257,C=tr[f];k=u(r,e,(1<<C)-1)+or[f],e+=C}var N=Z[W(r,e)&cr],R=N>>4;N||l(3),e+=N&15;var m=mr[R];if(R>3){var C=er[R];m+=W(r,e)&(1<<C)-1,e+=C}if(e>G){z&&l(0);break}p&&U(s+131072);var d=s+k;if(s<m){var b=c-m,pr=Math.min(m,d);for(b+s<0&&l(3);s<pr;++s)t[s]=o[b+s]}for(;s<d;++s)t[s]=t[s-m]}}n.l=x,n.p=H,n.b=s,n.f=w,x&&(w=1,n.m=F,n.d=Z,n.n=T)}while(!w);return s!=t.length&&y?Mr(t,0,s):t.subarray(0,s)};var Fr=new h(0);var Tr=function(r,n){return((r[0]&15)!=8||r[0]>>4>7||(r[0]<<8|r[1])%31)&&l(6,"invalid zlib data"),(r[1]>>5&1)==+!n&&l(6,"invalid zlib data: "+(r[1]&32?"need":"unexpected")+" dictionary"),(r[1]>>3&4)+2};function hr(r,n){return Ur(r.subarray(Tr(r,n&&n.dictionary),-4),{i:2},n&&n.out,n&&n.dictionary)}var Dr=typeof TextDecoder!="undefined"&&new TextDecoder,Cr=0;try{Dr.decode(Fr,{stream:!0}),Cr=1}catch(r){}globalThis.railInflate=hr;})();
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

class MainLogic extends DCLogic {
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
    const m = { open: open, exp: open ? 'true' : 'false', value: value, border: active ? 'var(--accent)' : 'var(--ctl)', options: options,
      toggle: function () { self.setState({ open: open ? null : id, stQuery: '' }); } };
    return extra ? Object.assign(m, extra) : m;
  }
  opt(label, selected, patch, hint) {
    const self = this;
    return { label: label, hint: hint || '', bg: selected ? 'var(--sel)' : 'transparent', fw: selected ? 600 : 400, pick: function () { self.set(patch); } };
  }
  segItem(label, on, patch) {
    const self = this;
    return { label: label, bg: on ? 'var(--accent-fill)' : 'var(--panel)', color: on ? 'var(--on-fill)' : 'var(--ink)', fw: on ? 600 : 400, pressed: on ? 'true' : 'false', pick: function () { self.set(patch); } };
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
    for (let j = 0; j < lead; j++) days.push({ label: '', vis: 'hidden', bg: 'transparent', color: 'var(--ink)', fw: 400, pick: function () {} });
    for (let d = 0; d < dim; d++) {
      const idx = first + d, on = idx >= selFrom && idx <= selTo;
      days.push({ label: String(d + 1), vis: 'visible', bg: on ? 'var(--accent-fill)' : 'transparent', color: on ? 'var(--on-fill)' : 'var(--ink)', fw: on ? 600 : 400,
        pick: (function (idx) { return function () { onPick(idx); }; })(idx) });
    }
    for (let yy = 0; yy < db.years; yy++) {
      years.push({ label: String(db.y0 + yy), bg: yy === y ? 'var(--sel)' : 'transparent', fw: yy === y ? 600 : 400,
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
      years.push({ label: String(db.y0 + yy), bg: yy === y ? 'var(--sel)' : 'transparent', fw: yy === y ? 600 : 400, pick: (function (yy) { return function () { self.setState({ mpY: yy }); }; })(yy) });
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
        bg: r === road ? 'var(--sel)' : 'transparent', fw: r === road ? 600 : 400,
        pick: (function (r) { return function () { self.set({ road: road === r ? null : r, station: null, page: 0 }); }; })(r) });
    }
    roads.sort(function (a, b) { return a.otv - b.otv || b.n - a.n; });

    const cl = [];
    for (let c = 1; c < cCnt.length; c++) if (cCnt[c]) cl.push(c);
    cl.sort(function (a, b) { return cCnt[b] - cCnt[a] || a - b; });
    const cmax = cl.length ? cCnt[cl[0]] : 1;
    const causes = cl.slice(0, 5).map(function (c) {
      return { name: db.causeShort[c - 1], full: db.causes[c - 1], n: cCnt[c], w: Math.round(cCnt[c] / cmax * 100) + '%',
        bg: c === cause ? 'var(--sel)' : 'transparent', fw: c === cause ? 600 : 400,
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
        bg: t === station ? 'var(--sel)' : 'transparent', fw: t === station ? 600 : 400,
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
        bg: q === 1 ? 'var(--red-tint)' : q === 2 ? 'var(--yel-tint)' : 'transparent',
        train: String(db.train[i]), type: db.types[db.ty[i]], station: db.stName[db.st[i]], road: db.roads[db.stRoad[db.st[i]]], company: db.comp[db.co[i]],
        event: db.kind[i] ? 'Отправление' : 'Прибытие', plan: self.hm(db.plan[i]), fact: d == null || db.plan[i] < 0 ? '—' : self.hm(db.plan[i] + d),
        delay: self.dl(d), dlW: q === 1 || q === 2 ? 600 : 400,
        cause: c ? db.causeShort[c - 1] : 'не указана', causeFull: c ? db.causes[c - 1] : 'Причина не указана', causeColor: c ? 'var(--ink)' : 'var(--muted)' };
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
    const LC = ['var(--neutral)', 'var(--neutral)', 'var(--yel)', 'var(--red)', 'var(--red)', 'var(--red)', 'var(--okc)'];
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
        bg: g === ttype ? 'var(--sel)' : 'transparent', fw: g === ttype ? 600 : 400,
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
        bg: c === carrier ? 'var(--sel)' : 'transparent', fw: c === carrier ? 600 : 400,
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

class RoadLogic extends DCLogic {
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
    const m = { open: open, exp: open ? 'true' : 'false', value: value, border: active ? 'var(--accent)' : 'var(--ctl)', options: options,
      toggle: function () { self.setState({ open: open ? null : id, stQuery: '' }); } };
    return extra ? Object.assign(m, extra) : m;
  }
  opt(label, selected, patch, hint) {
    const self = this;
    return { label: label, hint: hint || '', bg: selected ? 'var(--sel)' : 'transparent', fw: selected ? 600 : 400, pick: function () { self.set(patch); } };
  }
  segItem(label, on, patch) {
    const self = this;
    return { label: label, bg: on ? 'var(--accent-fill)' : 'var(--panel)', color: on ? 'var(--on-fill)' : 'var(--ink)', fw: on ? 600 : 400, pressed: on ? 'true' : 'false', pick: function () { self.set(patch); } };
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
    for (let j = 0; j < lead; j++) days.push({ label: '', vis: 'hidden', bg: 'transparent', color: 'var(--ink)', fw: 400, pick: function () {} });
    for (let d = 0; d < dim; d++) {
      const idx = first + d, on = idx >= selFrom && idx <= selTo;
      days.push({ label: String(d + 1), vis: 'visible', bg: on ? 'var(--accent-fill)' : 'transparent', color: on ? 'var(--on-fill)' : 'var(--ink)', fw: on ? 600 : 400,
        pick: (function (idx) { return function () { onPick(idx); }; })(idx) });
    }
    for (let yy = 0; yy < db.years; yy++) {
      years.push({ label: String(db.y0 + yy), bg: yy === y ? 'var(--sel)' : 'transparent', fw: yy === y ? 600 : 400,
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
      years.push({ label: String(db.y0 + yy), bg: yy === y ? 'var(--sel)' : 'transparent', fw: yy === y ? 600 : 400, pick: (function (yy) { return function () { self.setState({ mpY: yy }); }; })(yy) });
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
    for (let v = lo; v <= hi + 0.01; v += step) ticks.push({ label: String(v), top: ((hi - v) / (hi - lo) * 100).toFixed(2) + '%', color: v === lo ? 'var(--axis)' : 'var(--grid)' });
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
      return { label: (j + 1) + '. ' + db.roads[a[0]], name: db.roads[a[0]], pos: j + 1, v: a[1], me: me, val: self.n1(a[1]), left: pos(a[1]), dot: me ? 'var(--accent)' : 'var(--neutral)', color: me ? 'var(--accent)' : 'var(--ink)', fw: me ? 600 : 400,
        bg: me ? 'var(--sel)' : 'transparent', tip: db.roads[a[0]] + ': ' + self.n1(a[1]) + '% вовремя, рейсов ' + pN[0][a[0]],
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
    const mticks = []; for (let v = 0; v <= mmax + 0.01; v += mstep) mticks.push({ label: String(v), bottom: (v / mmax * 100).toFixed(2) + '%', color: v === 0 ? 'var(--axis)' : 'var(--grid)' });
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
        bg: c === cause ? 'var(--sel)' : 'transparent', fw: c === cause ? 600 : 400, pick: function () { self.set({ cause: cause === c ? null : c }); } };
    });

    // ---- перевозчики
    const kl = []; for (let c = 0; c < NK; c++) if (kN[c]) kl.push(c);
    kl.sort(function (a, b) { return kN[b] - kN[a]; });
    const carriers = kl.slice(0, 7).map(function (c) {
      const o = rate(kOn[c], kN[c]);
      return { name: db.comp[c], n: self.ints(kN[c]), nV: kN[c], on: c === carrier, otV: o, cancV: rate(kCanc[c], kN[c]), ot: self.n1(o), otW: Math.round(o) + '%', cancP: self.n1(rate(kCanc[c], kN[c])), crit: kCrit[c], minor: kMinor[c],
        bg: c === carrier ? 'var(--sel)' : 'transparent', fw: c === carrier ? 600 : 400, pick: function () { self.set({ carrier: carrier === c ? null : c }); } };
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
      return { name: db.causeShort[c - 1], full: db.causes[c - 1], cells: cells, total: String(tC[c]), bg: c === cause ? 'var(--sel)' : 'transparent', fw: c === cause ? 600 : 400,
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

class AnalystLogic extends DCLogic {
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
    const m = { open: open, exp: open ? 'true' : 'false', value: value, border: active ? 'var(--accent)' : 'var(--ctl)', options: options,
      toggle: function () { self.setState({ open: open ? null : id, stQuery: '' }); } };
    return extra ? Object.assign(m, extra) : m;
  }
  opt(label, selected, patch, hint) {
    const self = this;
    return { label: label, hint: hint || '', bg: selected ? 'var(--sel)' : 'transparent', fw: selected ? 600 : 400, pick: function () { self.set(patch); } };
  }
  segItem(label, on, patch) {
    const self = this;
    return { label: label, bg: on ? 'var(--accent-fill)' : 'var(--panel)', color: on ? 'var(--on-fill)' : 'var(--ink)', fw: on ? 600 : 400, pressed: on ? 'true' : 'false', pick: function () { self.set(patch); } };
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
    for (let j = 0; j < lead; j++) days.push({ label: '', vis: 'hidden', bg: 'transparent', color: 'var(--ink)', fw: 400, pick: function () {} });
    for (let d = 0; d < dim; d++) {
      const idx = first + d, on = idx >= selFrom && idx <= selTo;
      days.push({ label: String(d + 1), vis: 'visible', bg: on ? 'var(--accent-fill)' : 'transparent', color: on ? 'var(--on-fill)' : 'var(--ink)', fw: on ? 600 : 400,
        pick: (function (idx) { return function () { onPick(idx); }; })(idx) });
    }
    for (let yy = 0; yy < db.years; yy++) {
      years.push({ label: String(db.y0 + yy), bg: yy === y ? 'var(--sel)' : 'transparent', fw: yy === y ? 600 : 400,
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
      years.push({ label: String(db.y0 + yy), bg: yy === y ? 'var(--sel)' : 'transparent', fw: yy === y ? 600 : 400, pick: (function (yy) { return function () { self.setState({ mpY: yy }); }; })(yy) });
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
      if (e.total != null) { left = 0; width = e.total / SCL * 100; color = 'var(--total)'; v = self.n1(e.total, 2) + '%'; cum = e.total; }
      else { const a = e.d < 0 ? cum + e.d : cum, b = e.d < 0 ? cum : cum + e.d; left = a / SCL * 100; width = (b - a) / SCL * 100; color = e.d < 0 ? 'var(--can-ink)' : 'var(--accent)'; v = self.sg(e.d, 2); cum += e.d; }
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
        d: e.pA == null || e.pB == null ? '—' : self.sg(r1(e.pA) - r1(e.pB)), c: self.sg(e.c, 2), w: Math.round(Math.abs(e.c) / smax * 100) + '%', color: e.c < 0 ? 'var(--can-ink)' : 'var(--accent)',
        bg: on ? 'var(--sel)' : 'transparent', fw: on ? 600 : 400, pick: function () { self.set({ seg: on ? null : e.key, page: 0 }); } };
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
        bg: q === 1 ? 'var(--red-tint)' : q === 2 ? 'var(--yel-tint)' : 'transparent', date: String(db.dayDom[db.di[i]]).padStart(2, '0') + '.' + mm, train: String(db.train[i]),
        station: db.stName[db.st[i]], company: db.comp[db.co[i]], kind: db.kind[i] ? 'отпр.' : 'приб.', plan: self.hm(db.plan[i]),
        fact: d == null || db.plan[i] < 0 ? '—' : self.hm(db.plan[i] + d), delay: self.dl(d), dlW: q === 1 || q === 2 ? 600 : 400,
        cause: c ? db.causeShort[c - 1] : (q === 0 ? '—' : 'не указана'), causeFull: c ? db.causes[c - 1] : 'Причина не указана', causeColor: c ? 'var(--ink)' : 'var(--muted)' };
    });
    const from = list.length ? page * PS + 1 : 0, to = Math.min(list.length, page * PS + PS);
    const scope = seg >= 0 ? (segDim === 'road' ? db.roads[seg] : db.comp[seg]) + (road >= 0 ? ', ' + db.roads[road] : '') : (road >= 0 ? db.roads[road] : 'все дороги');

    // ---- тепловая карта
    const HA = db.ymAgg(road, carrier, cause), hNn = HA.n, hCc = HA.c, hCx = HA.cx, hOo = HA.on, NY = db.years, NYM = db.months;
    const BINS = [[5, 'var(--h0)', 'var(--h0t)'], [10, 'var(--h1)', 'var(--h1t)'], [20, 'var(--h2)', 'var(--h2t)'], [30, 'var(--h3)', 'var(--h3t)'], [45, 'var(--h4)', 'var(--h4t)'], [55, 'var(--h5)', 'var(--h5t)'], [1e9, 'var(--h6)', 'var(--h6t)']];
    const MS = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    const cells = [], years = [], ymA = A, ymB = B;
    for (let y = 0; y < NY; y++) {
      years.push({ label: String(db.y0 + y), top: (y * 19) + 'px' });
      for (let m = 0; m < 12; m++) {
        const ym = y * 12 + m, num = cause < 0 ? hCc[ym] : hCx[ym], v = rate(num, hNn[ym]);
        let bg = 'var(--heat-empty)', fg = 'var(--muted)';
        if (v != null) for (let b = 0; b < BINS.length; b++) if (v < BINS[b][0]) { bg = BINS[b][1]; fg = BINS[b][2]; break; }
        cells.push({ left: (m / 12 * 100).toFixed(3) + '%', top: (y * 19) + 'px', t: v == null ? '–' : String(Math.round(v)), bg: bg, fg: fg,
          outline: ym === ymA ? '2px solid var(--ink)' : ym === ymB ? '2px dashed var(--ink)' : '0 solid transparent', z: ym === ymA || ym === ymB ? 2 : 1,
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
    const LC = ['var(--neutral)', 'var(--neutral)', 'var(--yel)', 'var(--red)', 'var(--red)', 'var(--red)', 'var(--okc)'];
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
        color: e.a < e.b ? 'var(--can-ink)' : 'var(--accent)', aTxt: Math.round(e.a) + '%', dTxt: self.sgi(d), a: e.a, b: e.b,
        bg: on ? 'var(--sel)' : 'transparent', fw: on ? 600 : 400,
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

// Время в минутах от начала суток. Строка — одно событие на выбранной станции.
const ScheduleModel = (() => {
  function archive(db, day, station) {
    const rows = [];
    let missing = 0;
    for (let i = db.start[day]; i < db.start[day + 1]; i++) {
      if (db.st[i] !== station) continue;
      if (db.plan[i] < 0) { missing++; continue; }
      rows.push({ train: db.train[i], plan: db.plan[i], kind: db.kind[i], status: db.fc[i] });
    }
    return { rows, missing };
  }

  // Открываем недавний архивный пример с полной отменой около тесного интервала.
  function example(db) {
    let best = null, score = -1;
    for (let day = db.last; day >= Math.max(0, db.last - 89); day--) {
      const byStation = new Map();
      for (let i = db.start[day]; i < db.start[day + 1]; i++) {
        if (db.plan[i] < 0) continue;
        if (!byStation.has(db.st[i])) byStation.set(db.st[i], []);
        byStation.get(db.st[i]).push(i);
      }
      for (const [station, ids] of byStation) {
        const cancelled = ids.filter(i => db.fc[i] === 1);
        const running = ids.filter(i => db.fc[i] !== 1).sort((a,b) => db.plan[a] - db.plan[b]);
        const close = running.filter((i,k) => k && !db.fc[i] && !db.fc[running[k-1]] &&
          db.plan[i] - db.plan[running[k-1]] < 10);
        if (ids.length >= 5 && close.some(i => cancelled.some(j => Math.abs(db.plan[i] - db.plan[j]) < 30)))
          return { day, station };
        const rank = (cancelled.length && running.length >= 2 ? 10 : 0) + Math.min(6, running.length);
        if (rank > score) { best = { day, station }; score = rank; }
      }
    }
    return best || { day: db.last, station: db.stSorted[0] };
  }

  function history(db, day, station) {
    const samples = [[], []];
    const end = Math.min(day, db.last + 1);
    for (let i = db.start[Math.max(0, end - 180)]; i < db.start[end]; i++) {
      if (db.st[i] !== station || db.fc[i] !== 0 || db.dl[i] === -32768 || db.plan[i] < 0) continue;
      samples[db.kind[i]].push({ train: db.train[i], time: db.plan[i], delay: Math.max(0, db.dl[i]) });
    }
    return row => {
      const pool = samples[row.kind];
      let values = pool.filter(p => p.train === row.train);
      let source = 'по этому поезду';
      if (values.length < 10) {
        values = pool.filter(p => {
          const diff = Math.abs(p.time - row.plan);
          return Math.min(diff, 1440 - diff) <= 120;
        });
        source = 'по станции в пределах двух часов от планового времени';
      }
      const n = values.length;
      const buffer = n < 10 ? 0 : values.sort((a,b) => a.delay - b.delay)[Math.ceil(.8 * n) - 1].delay;
      return { buffer, n, source };
    };
  }

  // Динамическое программирование. Состояние — сдвиг последнего события.
  // Сначала минимизируем суммарную нехватку интервалов, затем сумму сдвигов.
  // Нельзя ухудшить уже короткий интервал или сделать новый короче цели.
  function solve(input, gap, limit, estimate) {
    const rows = input.map(r => ({ ...r, ...estimate(r), time: null, shift: 0 }))
      .sort((a,b) => a.plan - b.plan);
    const active = rows.filter(r => !r.cancelled);
    const layers = [];
    for (let i = 0; i < active.length; i++) {
      const row = active[i], prev = active[i-1];
      if (!prev) { layers.push([{ cost: 0, moved: 0 }]); continue; }
      row.before = row.plan - prev.plan;
      row.target = gap + prev.buffer;
      row.prev = prev.train;
      row.sample = prev.n;
      row.sourceNote = prev.source;
      const layer = [];
      const max = row.fixed ? 0 : Math.min(limit, 1439 - row.plan);
      for (let shift = 0; shift <= max; shift++) {
        let best = null;
        layers[i-1].forEach((state, last) => {
          const space = row.before + shift - last;
          if (!state || space < Math.min(row.target, row.before)) return;
          const cost = state.cost + Math.max(0, row.target - space);
          const moved = state.moved + shift;
          if (!best || cost < best.cost || (cost === best.cost && moved < best.moved))
            best = { cost, moved, last };
        });
        layer.push(best);
      }
      layers.push(layer);
    }
    let shift = 0;
    const final = layers.at(-1) || [];
    final.forEach((s,k) => {
      if (s && (s.cost < final[shift].cost || (s.cost === final[shift].cost && s.moved < final[shift].moved))) shift = k;
    });
    let before = 0, after = 0;
    for (let i = active.length - 1; i >= 0; i--) {
      const row = active[i];
      row.shift = shift;
      row.time = row.plan + shift;
      shift = layers[i][shift].last;
      if (i) {
        row.after = row.before + row.shift - shift;
        before += Math.max(0, row.target - row.before);
        after += Math.max(0, row.target - row.after);
      }
    }
    return { rows, before, after, cancelled: rows.length - active.length,
      changed: active.filter(r => r.shift).length, short: active.filter(r => r.after < r.target).length };
  }

  function parse(text) {
    const seen = new Set(), rows = [];
    const lines = text.trim().split(/\r?\n/);
    if (!text.trim()) throw Error('Добавьте хотя бы один поезд.');
    if (lines.length > 1000) throw Error('Можно добавить до 1 000 строк за один расчёт.');
    lines.forEach((line, i) => {
      if (!line.trim()) return;
      const parts = line.trim().toLowerCase().split(/[;\t]/).map(s => s.trim());
      const [number, time, type, status = ''] = parts;
      if (!/^\d{1,8}$/.test(number) || !/^([01]?\d|2[0-3]):[0-5]\d$/.test(time) ||
          !['прибытие','отправление'].includes(type) || !['','отмена'].includes(status) || parts.length > 4)
        throw Error('Проверьте формат строки ' + (i + 1) + '.');
      if (seen.has(+number)) throw Error('Поезд № ' + number + ' встречается дважды.');
      seen.add(+number);
      const [h,m] = time.split(':').map(Number);
      rows.push({ train:+number, plan:h*60+m, kind:Number(type === 'отправление'), status:Number(!!status) });
    });
    return rows;
  }
  return { archive, example, history, solve, parse };
})();

class ScheduleLogic extends DCLogic {
  constructor(props, onChange) {
    super(props, onChange);
    this.db = railDB();
    this.state = { ...ScheduleModel.example(this.db), gap: 10, limit: 15, overrides: new Set(), filter: 'all' };
  }

  reset(patch) {
    this.setState({ filter: 'all', overrides: new Set(), open: null, focus: null, previousStation:null, ...patch });
  }

  openStations() {
    this.setState({ open: 'stations', stQuery: '' });
  }

  stations(day) {
    const db = this.db, counts = new Map();
    for (let i = db.start[day]; i < db.start[day+1]; i++) {
      const id = db.st[i];
      counts.set(id, (counts.get(id) || 0) + 1);
    }
    return [...counts.keys()].sort((a,b) => counts.get(b) - counts.get(a) || db.stName[a].localeCompare(db.stName[b]));
  }

  chooseDay(value) {
    const db = this.db, day = Math.round((Date.parse(value) - db.dateOf(0).getTime()) / 86400000);
    if (!Number.isInteger(day) || day < 0 || day > db.last) return;
    const ids = this.stations(day);
    const station = ids.includes(this.state.station) ? this.state.station : ids[0] ?? this.state.station;
    this.reset({ day, station, previousStation:station !== this.state.station ? db.stName[this.state.station] : null });
  }

  edit() {
    if (this.state.open) {
      this.setState({open:null});
      requestAnimationFrame(() => this.edit());
      return;
    }
    const dialog = document.getElementById('plan-editor');
    const form = dialog.querySelector('form');
    const s = this.state;
    const now = new Date();
    const today = new Date(now.getTime() - now.getTimezoneOffset()*60000).toISOString().slice(0,10);
    form.elements.date.value = s.custom ? this.iso(s.day) : today;
    form.elements.lines.value = s.custom?.text || '';
    const station = form.elements.station;
    station.replaceChildren(...this.db.stSorted.map(id => new Option(this.db.stName[id], id)));
    station.value = s.station;
    dialog.querySelector('[role=alert]').textContent = '';
    form.onsubmit = e => {
      e.preventDefault();
      try {
        const text = form.elements.lines.value, rows = ScheduleModel.parse(text);
        const day = Math.round((Date.parse(form.elements.date.value) - this.db.dateOf(0).getTime()) / 86400000);
        const archive = s.archive || { day:s.day, station:s.station, overrides:s.overrides };
        dialog.close();
        this.reset({ custom: { rows, text, missing:0 }, archive, day, station:+station.value });
      } catch (error) {
        dialog.querySelector('[role=alert]').textContent = error.message;
      }
    };
    dialog.showModal();
  }

  iso(day) { return this.db.dateOf(day).toISOString().slice(0,10); }

  calculate() {
    const db = this.db, s = this.state;
    const key = [s.day,s.station,s.gap,s.limit,s.custom,s.overrides];
    if (this.cache && key.every((v,i) => this.cache.key[i] === v)) return this.cache.result;
    const data = s.custom || ScheduleModel.archive(db, s.day, s.station);
    const input = data.rows.map(r => {
      const modified = s.overrides.has(r.train);
      return { ...r, modified, cancelled: (r.status === 1) !== modified, fixed: r.status > 1 };
    });
    const result = ScheduleModel.solve(input, s.gap, s.limit, ScheduleModel.history(db, s.day, s.station));
    result.missing = data.missing;
    this.cache = { key, result };
    return result;
  }

  renderVals() {
    const s = this.state, db = this.db, result = this.calculate();
    const time = t => t == null ? '—' : String(Math.floor(t/60)).padStart(2,'0') + ':' + String(t%60).padStart(2,'0');
    const label = db.stName[s.station], date = db.fmt(s.day,true);
    const toggle = train => {
      const overrides = new Set(s.overrides);
      if (overrides.has(train)) overrides.delete(train);
      else overrides.add(train);
      this.setState({ overrides, open:null, focus:null, filter:'all' });
    };
    const rows = result.rows.map(r => {
      const status = ['По плану','Полная отмена','Частичная отмена','Замена автобусом','Статус неизвестен'][r.status];
      const short = r.after < r.target;
      const note = r.cancelled ? 'Время свободно в этом сценарии.' :
        r.fixed ? 'Время зарезервировано до уточнения статуса на станции.' :
        r.shift ? (r.after > r.before ? 'Увеличиваем интервал после № ' + r.prev + '.' :
          'Сохраняем интервал после сдвига № ' + r.prev + '.') :
        short ? 'Не хватает места для сдвига в заданных пределах.' : 'Сохраняем плановое время.';
      return {
        ...r, planText:time(r.plan), proposed:time(r.time), kindText:r.kind ? 'Отправление' : 'Прибытие',
        status:r.modified ? (r.cancelled ? 'Отмена в сценарии' : 'Возвращён в план') : status,
        cls:r.cancelled ? 'cancelled' : short ? 'short' : r.shift ? 'shifted' : '',
        shiftText:r.shift ? '+' + r.shift + ' мин' : '—',
        interval:r.before == null ? '—' : r.before + ' → ' + r.after + ' мин',
        note, short, pair:r.before != null, single:r.before == null,
        shortage:r.target-r.after,
        inspect:() => {
          this.setState({ focus:r.train });
          requestAnimationFrame(() => {
            const chart = document.querySelector('.plan-chart');
            if (chart) { chart.focus({preventScroll:true}); chart.scrollIntoView({block:'center'}); }
          });
        },
        action:r.cancelled ? 'Вернуть' : 'Отменить',
        actionLabel:(r.cancelled ? 'Вернуть' : 'Отменить') + ' № ' + r.train + ' в сценарии',
        toggle:() => toggle(r.train),
      };
    });
    const pairs = rows.filter(r => r.pair);
    const selected = pairs.find(r => r.train === s.focus) || pairs.find(r => r.shift) ||
      pairs.find(r => r.short) || pairs.slice().sort((a,b) => a.before-b.before)[0];
    const focus = selected && this.inspect(selected, pairs, rows);
    const options = (field, values) => ({
      value:s[field] + ' мин', expanded:String(s.open === field), open:s.open === field,
      toggle:() => this.setState({open:s.open === field ? null : field}),
      items:values.map(x => ({name:x + ' мин', pick:() => this.setState({ [field]:x, open:null, focus:null })})),
    });
    const filters = [['all','Все',rows],['shifted','Сдвиги',rows.filter(r => r.shift)],
      ['cancelled','Отмены',rows.filter(r => r.cancelled)]];
    const visible = filters.find(f => f[0] === s.filter)[2];
    const query = (s.stQuery || '').toLowerCase().replaceAll('ё','е');
    const ids = s.open === 'stations' ? (s.custom ? db.stSorted : this.stations(s.day)) : [];
    const stations = ids.filter(id => db.stName[id].toLowerCase().replaceAll('ё','е').includes(query))
      .map(id => ({ name:db.stName[id], road:db.roads[db.stRoad[id]], pick:() => this.reset({ station:id }) }));
    const sub = [label,date,s.custom ? 'Свой план' : 'Архив', 'интервал ' + s.gap + ' мин', 'сдвиг до ' + s.limit + ' мин'].join(' · ');
    const caution = 'Расчёт для одной станции. Данные о путях, маршрутах и пересадках не учитываются. Изменения требуют проверки диспетчером.';
    const caption = 'Дефицит интервалов сократился с ' + result.before + ' до ' + result.after + ' мин.';
    return {
      ...result, previousStation:s.previousStation, date:this.iso(s.day), min:this.iso(0), max:this.iso(db.last), label, dateText:date,
      archive:!s.custom, custom:!!s.custom, edit:() => this.edit(), closeEditor:() => document.getElementById('plan-editor').close(),
      back:() => this.reset({ ...s.archive, custom:null, archive:null }),
      stationOpen:s.open === 'stations', stationExp:String(s.open === 'stations'), stations, noStations:!stations.length,
      search:s.stQuery || '', onSearch:e => this.setState({stQuery:e.target.value}),
      toggleStations:() => s.open === 'stations' ? this.setState({open:null}) : this.openStations(),
      open:!!s.open, close:() => this.setState({open:null}),
      settings:[{name:'Интервал', ...options('gap',[3,5,7,10,12,15,20,30])},
        {name:'Сдвиг до', ...options('limit',[0,5,10,15,20,30,45,60])}],
      count:rows.length, running:rows.length-result.cancelled, focus, noPairs:!focus,
      summary:!rows.length ? 'На эту дату нет записей с плановым временем. Выберите другую дату или добавьте свой план.' :
        !pairs.length ? 'Для сравнения интервалов нужны хотя бы два поезда. Верните поезда в сценарий или выберите другую дату.' : '',
      filters:filters.map(([id,name,list]) => ({label:name+' '+list.length, active:String(id===s.filter), pick:() => this.setState({filter:id})})),
      rows:visible, hasRows:!!rows.length, empty:!visible.length, caution,
      reset:() => this.reset({}), modified:s.overrides.size > 0,
      exportCsv:() => this.download(rows,label,date),
      report:{ title:'Предлагаемое расписание', sub, sections:[
        {h:'Результат',p:[rows.length ? 'Отменено поездов — '+result.cancelled+'. Сдвигов — '+result.changed+'. '+
          (result.before === result.after ? 'Дефицит интервалов — '+result.after+' мин.' : caption) : 'Нет записей.',caution]},
        {h:'Поезда',li:rows.map(r => '№ '+r.train+' · '+r.kindText+' · '+r.planText+' → '+r.proposed+' · '+r.status+'. '+r.note)}
      ]},
    };
  }

  inspect(r, pairs, rows) {
    const index = pairs.indexOf(r);
    const step = delta => this.setState({focus:pairs[(index+delta+pairs.length)%pairs.length].train});
    const scale = Math.max(r.target,r.after,r.before);
    const bars = [['По плану',r.before,'base'],['Предложение',r.after,'suggested']].map(([label,value,cls]) =>
      ({label,cls,value,width:100*value/scale+'%'}));
    const freed = rows.filter(x => x.cancelled && x.plan >= r.plan && x.plan <= r.time && r.shift);
    const decision = r.shift ? '№ '+r.train+' · '+r.planText+' → '+r.proposed :
      '№ '+r.train+' · без сдвига';
    const reason = r.sample < 10 ? 'Меньше 10 наблюдений. Используем только заданный интервал.' :
      'Интервал '+this.state.gap+' мин и запас '+(r.target-this.state.gap)+' мин. Наблюдений '+r.sourceNote+' — '+r.sample+'.';
    return { ...r, bars, decision, reason, targetLeft:100*r.target/scale+'%',
      freed:freed.length ? 'Отмена № '+freed.map(x => x.train).join(', № ')+' освободила время для сдвига.' : '',
      pos:index+1, total:pairs.length, many:pairs.length>1, previous:() => step(-1), next:() => step(1) };
  }

  download(rows, station, date) {
    const columns = ['Дата','Станция','Поезд','Событие','Статус','План','Предложение','Сдвиг, мин','Интервал до, мин','После, мин','Цель, мин'];
    const values = rows.map(r => [date, station, r.train, r.kindText, r.status, r.planText, r.proposed,
      r.cancelled ? '' : r.shift, r.before, r.after, r.target]);
    const cell = v => '"' + String(v ?? '').replace(/^([\s]*[=+@-])/, "'$1").replaceAll('"','""') + '"';
    const csv = [columns,...values].map(line => line.map(cell).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
    a.download = 'Расписание-' + date + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href),1000);
  }
}

function startApp() {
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
  var TPL = { head: document.getElementById('tpl-head').content, main: document.getElementById('tpl-main').content, road: document.getElementById('tpl-road').content, analyst: document.getElementById('tpl-analyst').content, schedule: document.getElementById('tpl-schedule').content };
  var LOGIC = { main: MainLogic2, road: RoadLogic2, analyst: AnalystLogic2, schedule: ScheduleLogic }, PROPS = { main: { pageSize: 5 }, road: {}, analyst: { pageSize: 5, defaultDim: 'cause' } }, view = 'simple', tipEl = null, comps = {}, handlers = [], pending = false, hadAf = false;
  var store = { get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} } };
  var tab = (location.hash || '').replace('#', ''); if (!Object.hasOwn(LOGIC, tab)) tab = 'main';
  var theme = store.get('rail-theme') === 'light' ? 'light' : 'dark';
  html.setAttribute('data-theme', theme);
  function schedule() { if (pending) return; pending = true; (window.requestAnimationFrame || setTimeout)(function () { pending = false; draw(); }); }
  function comp(t) { if (!comps[t]) comps[t] = new LOGIC[t](PROPS[t], schedule); return comps[t]; }
  function tabVals(t) {
    var on = t === tab;
    return { cls: on ? 'on' : '', cur: on ? 'true' : 'false', color: on ? 'var(--ink)' : 'var(--ink2)', line: on ? 'var(--accent)' : 'transparent', ic: on ? 'var(--accent)' : 'var(--muted)',
      pick: function () { if (tab === t) return; var c = comps[tab]; if (c && c.state.open) c.state = Object.assign({}, c.state, { open: null }); tab = t; view = 'simple'; try { history.replaceState(null, '', '#' + t); } catch (e) {} draw(); window.scrollTo(0, 0); } };
  }
  function viewItem(label, key) {
    var on = view === key;
    return { label: label, pressed: on ? 'true' : 'false', bg: on ? 'var(--accent-fill)' : 'var(--panel)', color: on ? 'var(--on-fill)' : 'var(--ink)', fw: on ? 600 : 400,
      pick: function () { if (view === key) return; var c = comps[tab]; if (c && c.state.open) c.state = Object.assign({}, c.state, { open: null }); view = key; draw(); window.scrollTo(0, 0); var b = root.querySelector('.more-btn'); if (b) b.focus({preventScroll:true}); } };
  }
  function draw() {
    var vals = comp(tab).renderVals();
    var appv = { tabMain: tabVals('main'), tabRoad: tabVals('road'), tabAnalyst: tabVals('analyst'), tabSchedule: tabVals('schedule'), isDark: theme === 'dark', isLight: theme !== 'dark',
      themeChecked: theme === 'dark' ? 'true' : 'false',
      toggleTheme: function () { theme = theme === 'dark' ? 'light' : 'dark'; html.setAttribute('data-theme', theme); store.set('rail-theme', theme); var sw = root.querySelector('.theme'); if (sw) sw.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false'); },
      openAsk: function () { openAsk(); }, openReport: function () { openReport(); }, openMethod: function () { openMethod(); }, dataLine: dataLine(),
      rangeDays: railDB().rangeDays, rangeMonths: railDB().rangeMonths, yearsTxt: railDB().yearsTxt, rangeYears: railDB().rangeYears,
      isSimple: view === 'simple', isDetail: view === 'detail', viewA: viewItem('Главное', 'simple'), viewB: viewItem('Подробно', 'detail') };
    html.style.overflow = vals.mapOpen ? 'hidden' : '';
    designValues(tab, view, comp(tab), vals); var scope = [appv, vals], out = [], ctx = { handlers: [], path: [] }, i, k;
    k = TPL.head.childNodes; for (i = 0; i < k.length; i++) render(k[i], scope, out, ctx);
    out.push('<div style="position:relative; flex:1; display:flex; flex-direction:column">');
    k = TPL[tab].childNodes; for (i = 0; i < k.length; i++) render(k[i], scope, out, ctx);
    out.push('</div>');
    var ae = document.activeElement, fk = null, sel = null;
    if (ae && root.contains(ae) && ae.getAttribute('data-k')) { fk = ae.getAttribute('data-k'); if (ae.tagName === 'INPUT') { try { sel = [ae.selectionStart, ae.selectionEnd]; } catch (e) {} } }
    var sc = [], els = root.querySelectorAll('[data-sk]');
    for (i = 0; i < els.length; i++) sc.push([els[i].getAttribute('data-sk'), els[i].scrollLeft, els[i].scrollTop]);
    if (tipEl) tipEl.style.display = 'none';
    root.innerHTML = out.join(''); handlers = ctx.handlers; mountDashboard(tab, view, vals);
    for (i = 0; i < sc.length; i++) { var e2 = root.querySelector('[data-sk="' + sc[i][0] + '"]'); if (e2) { e2.scrollLeft = sc[i][1]; e2.scrollTop = sc[i][2]; } }
    var af = root.querySelector('[data-af]');
    if (af && !hadAf) { af.focus(); }
    else if (fk) { var all = root.querySelectorAll('[data-k]'); for (i = 0; i < all.length; i++) if (all[i].getAttribute('data-k') === fk) { all[i].focus(); if (sel && all[i].tagName === 'INPUT') { try { all[i].setSelectionRange(sel[0], sel[1]); } catch (e) {} } break; } }
    hadAf = !!af;
  }
  function closest(el, attr) { while (el && el !== root) { if (el.getAttribute && el.getAttribute(attr) != null) return el; el = el.parentNode; } return null; }
  root.addEventListener('click', function (e) { var el = closest(e.target, 'data-c'); if (el) { var fn = handlers[+el.getAttribute('data-c')]; if (fn) fn(e); } });
  root.addEventListener('input', function (e) { var el = closest(e.target, 'data-i'); if (el) { var fn = handlers[+el.getAttribute('data-i')]; if (fn) fn(e); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var c = comps[tab]; if (c && c.state.open) c.setState({ open: null, stQuery: '' }); else if (c && c.state.mapOpen) c.setState({ mapOpen: false }); } });
  window.addEventListener('hashchange', function () { var t = (location.hash || '').replace('#', ''); if (Object.hasOwn(LOGIC, t) && t !== tab) { tab = t; view = 'simple'; draw(); window.scrollTo(0, 0); } });// ---------- строка запроса и отчёт: окна поверх страницы
  var askEl = null, repEl = null, askLast = null, lastFocus = null;
  function ctxNow() {
    var cur = {}; ['main', 'road', 'analyst'].forEach(function (t) { cur[t] = comps[t] ? comps[t].state || {} : {}; });
    var c = comp(tab); return { db: railDB(), tab: tab, cur: cur, hi: c.thr ? c.thr()[1] : 5 };
  }
  function hesc(s) { return esc(s == null ? '' : s); }
  function askPreview(text) {
    var box = askEl.querySelector('.askprev'), r = RailAssist.parse(text, ctxNow()), h = [];
    askLast = r;
    if (r.empty) {
      h.push('<p class="askhint">Напишите, что показать: дорогу, станцию, дату или месяц, тип поезда, причину, перевозчика.</p><div class="askex">');
      RailAssist.EXAMPLES[tab].forEach(function (x) { h.push('<button type="button" class="askx" data-x="ex" data-v="' + hesc(x) + '">' + hesc(x) + '</button>'); });
      h.push('</div>');
    } else {
      if (r.items.length) {
        h.push('<div class="askitems" aria-label="Как понят запрос">');
        r.items.forEach(function (it) { h.push('<span class="qchip' + (it.off ? ' off' : '') + '"><span class="k">' + hesc(it.k) + '</span>' + hesc(it.v) + '</span>'); });
        h.push('</div>');
      }
      if (r.unknown.length) h.push('<p class="asknote">Проверьте эту часть запроса: ' + hesc(r.unknown.join(', ')) + '</p>');
      r.notes.forEach(function (n) { h.push('<p class="asknote">' + hesc(n) + '</p>'); });
    }
    box.innerHTML = h.join('');
    askEl.querySelector('.askgo').disabled = !r.ok;
  }
  function askApply() {
    var r = askLast; if (!r || !r.ok) return;
    var c = comp(r.tab); c.state = Object.assign({}, c.state, { open: null }, r.patch);
    if (r.view) view = r.view;
    if (r.tab !== tab) { var o = comps[tab]; if (o && o.state.open) o.state = Object.assign({}, o.state, { open: null }); tab = r.tab; try { history.replaceState(null, '', '#' + tab); } catch (e) {} }
    closeAsk(true); draw(); window.scrollTo(0, 0);
  }
  function openAsk() {
    if (tab === 'schedule') {
      if (!document.querySelector('#plan-editor[open]')) comp(tab).openStations();
      return;
    }
    lastFocus = document.activeElement;
    if (!askEl) {
      askEl = document.createElement('div'); askEl.className = 'modal ask';
      askEl.innerHTML = '<button type="button" class="modal-bg" data-x="close" aria-label="Закрыть" tabindex="-1"></button>' +
        '<div class="modal-box askbox" role="dialog" aria-modal="true" aria-label="Запрос словами">' +
        '<div class="askrow"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:18px; height:18px; flex:none; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round"><path d="m21 21-4.34-4.34"></path><circle cx="11" cy="11" r="8"></circle></svg><input type="text" class="askin" autocomplete="off" spellcheck="false" aria-label="Что показать" placeholder="Например: грузовые на Московской вчера">' +
        '<button type="button" class="btn primary askgo" data-x="go">Показать</button></div><div class="askprev" aria-live="polite"></div>' +
        '<p class="askfoot"><kbd>Enter</kbd> показать<kbd>Esc</kbd> закрыть</p></div>';
      document.body.appendChild(askEl);
      var inp = askEl.querySelector('.askin');
      inp.addEventListener('input', function () { askPreview(inp.value); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); askApply(); } });
      askEl.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-x]') : null; if (!b) return;
        var x = b.getAttribute('data-x');
        if (x === 'close') closeAsk(); else if (x === 'go') askApply();
        else if (x === 'ex') { inp.value = b.getAttribute('data-v'); askPreview(inp.value); inp.focus(); }
      });
    }
    askEl.style.display = 'flex'; html.style.overflow = 'hidden';
    var i2 = askEl.querySelector('.askin'); i2.value = ''; askPreview(''); i2.focus();
  }
  function closeAsk(applied) { if (!askEl) return; askEl.style.display = 'none'; html.style.overflow = ''; if (!applied && lastFocus && lastFocus.focus) lastFocus.focus(); }

  function openReport() { showReport(RailAssist.report(tab, comp(tab).renderVals())); }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (askEl && askEl.style.display === 'flex') { closeAsk(); e.stopImmediatePropagation(); } else if (repEl && repEl.style.display === 'flex') { closeReport(); e.stopImmediatePropagation(); } return; }
    var t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if (!typing && (e.key === '/' || ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'л')))) { e.preventDefault(); openAsk(); }
  }, true);
  // ---------- как считаются показатели: определения и контрольный пересчёт из данных
  var methStat = null;
  function dataLine() {
    var db = railDB(), MN = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'], dl = db.dateOf(db.last);
    var up = db.updated ? ' · обновлено ' + new Date(db.updated).toLocaleDateString('ru-RU') : '';
    return 'Данные: ' + db.n.toLocaleString('ru-RU') + ' записей о движении поездов, январь ' + db.y0 + ' — ' + MN[dl.getUTCMonth()] + ' ' + dl.getUTCFullYear() + up;
  }
  function methNumbers() {
    if (methStat) return methStat;
    var db = railDB(), d = db.defDay, r = { n: 0, on: 0, canc: 0, dev: 0, late: 0, lateNo: 0 };
    for (var i = db.start[d]; i < db.start[d + 1]; i++) { var c = db.ca[i], f = db.fc[i], cn = f === 1 || f === 2; r.n++; if (c === 0 && f === 0) r.on++; if (cn) r.canc++; if (c > 0 || cn) r.dev++; }
    for (i = 0; i < db.n; i++) { var f2 = db.fc[i]; if (f2 === 1 || f2 === 2) continue; if (db.dl[i] !== -32768 && db.dl[i] >= 4) { r.late++; if (db.ca[i] === 0) r.lateNo++; } }
    r.st = db.stName.length; r.roads = db.roads.length; r.comp = db.coList.length;
    return (methStat = r);
  }
  function openMethod() {
    lastFocus = document.activeElement;
    var db = railDB(), m = methNumbers(), th = comp('main').thr ? comp('main').thr() : [4, 5], LO = th[0], HI = th[1];
    var pc = function (a, b) { return (a / b * 100).toFixed(1).replace('.', ','); }, ns = function (v) { return v.toLocaleString('ru-RU'); };
    var dl = function (items) { return '<dl>' + items.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl>'; };
    var h = [];
    h.push('<button type="button" class="modal-bg" data-x="close" aria-label="Закрыть" tabindex="-1"></button><div class="modal-box repbox methbox" role="dialog" aria-modal="true" aria-label="Как считаются показатели">');
    h.push('<header class="rephead"><div><h2>Как считаются показатели</h2><p>Что означает «вовремя», как учитываются отмены и с чем сравниваются результаты.</p></div>' +
      '<div class="repact"><button type="button" class="btn icon" data-x="close" aria-label="Закрыть"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:16px; height:16px; flex:none; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div></header><div class="repbody">');
    h.push('<section><h3>Данные</h3>' + dl([
      ['Период и охват', ns(db.n) + ' записей, ' + db.rangeDays + '. ' + m.st + ' станций, ' + m.roads + ' дорог, ' + m.comp + ' перевозчиков.'],
      ['Одна запись', 'Одна строка относится к одному поезду на одной станции. На начальной станции учитываем отправление, на остальных — прибытие. Названия станций в данных изменены.']]) + '</section>');
    h.push('<section><h3>Показатели</h3>' + dl([
      ['Вовремя', 'Рейс не отменён и у него не записана причина отклонения — по правилам заказчика. Поэтому опоздание без записанной причины тоже попадает во «вовремя».'],
      ['Опоздание', 'Фактическое время минус время по расписанию, в минутах. Небольшое — ' + LO + '–' + HI + ' мин, сильное — больше ' + HI + ' мин. Причину отклонения диспетчер записывает начиная с ' + LO + ' мин.'],
      ['Отменено', 'Рейс отменён полностью или частично — на части маршрута.'],
      ['Без учёта отмен', 'Доля поездов, опоздавших не больше чем на ' + HI + ' мин, среди неотменённых, у которых записано время. Показывает пунктуальность отдельно от отмен.'],
      ['Насколько опаздывали', '«Половина — до …» — медиана опозданий от ' + LO + ' мин, «каждое десятое — от …» — 90-й процентиль.']]) + '</section>');
    h.push('<section><h3>Обычный уровень и «Требует внимания»</h3>' + dl([
      ['Обычно в этот день недели', 'Тот же день недели за 8 предыдущих недель. Серая полоса — средняя половина этих значений: от 25-го до 75-го процентиля.'],
      ['Прошлые годы', 'На вкладке «По дороге» полоса — те же недели в 5 предыдущих годах. Пунктуальность с годами снижалась, поэтому полоса показывает прошлый уровень, а не цель.'],
      ['Когда появляется предупреждение', 'Дорога — доля вовремя ниже обычной на 15 п.п. и больше. Станция — сильных опозданий и отмен не меньше 3 и вдвое больше обычного. Поезд — сильно опоздал в 4 из 8 последних дней. Отмены — их доля выше обычной на 10 п.п. и больше.']]) + '</section>');
    h.push('<section><h3>Пример расчёта за ' + db.fmt(db.defDay, true) + '</h3><div class="ctrl"><div><b>' + m.n + '</b><span>записей</span></div><div><b>' + m.on + '</b><span>вовремя, ' + pc(m.on, m.n) + '%</span></div>' +
      '<div><b>' + m.canc + '</b><span>отменено</span></div><div><b>' + m.dev + '</b><span>с отклонением</span></div></div><p>Считается заново из данных при каждом открытии — можно сверить с выгрузкой вручную.</p></section>');
    h.push('<section><h3>Ограничения данных</h3><ul><li>У ' + pc(m.lateNo, m.late) + '% опозданий от ' + LO + ' мин не записана причина — они считаются прошедшими вовремя.</li>' +
      '<li>Маршрутов нет: нельзя посчитать, как задержка одного поезда передалась другим.</li><li>Нормативов нет: показатели сравниваются с прошлым, а не с планом.</li></ul></section>');
    h.push('</div></div>');
    repBox();
    repEl.innerHTML = h.join(''); repEl.style.display = 'flex'; html.style.overflow = 'hidden';
    repEl.querySelector('[data-x="close"].btn').focus();
  }
function copyText(t, done) {
  var ok = function () {
      done(true);
    },
    fb = function () {
      var ta = document.createElement('textarea');
      ta.value = t;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var r = false;
      try {
        r = document.execCommand('copy');
      } catch (e) {}
      document.body.removeChild(ta);
      done(r);
    };
  try {
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, fb);
    else fb();
  } catch (e) {
    fb();
  }
}
function showReport(r) {
  lastFocus = document.activeElement;
  var text = RailAssist.reportText(r),
    h = [];
  h.push(
    '<button type="button" class="modal-bg" data-x="close" aria-label="Закрыть" tabindex="-1"></button><div class="modal-box repbox" role="dialog" aria-modal="true" aria-label="Отчёт">'
  );
  h.push(
    '<header class="rephead"><div><h2>' +
      hesc(r.title) +
      '</h2>' +
      (r.sub ? '<p>Условия: ' + hesc(r.sub) + '</p>' : '') +
      '</div>'
  );
  h.push(
    '<div class="repact"><button type="button" class="btn" data-x="copy"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:16px; height:16px; flex:none; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg><span>Скопировать</span></button><button type="button" class="btn" data-x="print"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:16px; height:16px; flex:none; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"></path><rect x="6" y="14" width="12" height="8" rx="1"></rect></svg><span>Печать или PDF</span></button>' +
      '<button type="button" class="btn icon" data-x="close" aria-label="Закрыть"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="width:16px; height:16px; flex:none; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div></header><div class="repbody">'
  );
  r.sections.forEach(function (s) {
    h.push('<section><h3>' + hesc(s.h) + '</h3>');
    if (s.li.length) {
      h.push('<ul>');
      s.li.forEach(function (l) {
        h.push('<li>' + hesc(l) + '</li>');
      });
      h.push('</ul>');
    }
    s.p.forEach(function (p) {
      h.push('<p>' + hesc(p) + '</p>');
    });
    h.push('</section>');
  });
  h.push(
    '<p class="repsrc">Отчёт собран автоматически из данных на экране. Источник: дашборд «Мониторинг пунктуальности».</p></div></div>'
  );
  repBox();
  repEl.innerHTML = h.join('');
  repEl.setAttribute('data-text', text);
  repEl.style.display = 'flex';
  html.style.overflow = 'hidden';
  repEl.querySelector('[data-x="copy"]').focus();
}
function repBox() {
  if (!repEl) {
    repEl = document.createElement('div');
    repEl.className = 'modal rep';
    document.body.appendChild(repEl);
    repEl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-x]') : null;
      if (!b) return;
      var x = b.getAttribute('data-x');
      if (x === 'close') closeReport();
      else if (x === 'print') {
        html.classList.add('printing');
        window.print();
        setTimeout(function () {
          html.classList.remove('printing');
        }, 300);
      } else if (x === 'copy')
        copyText(repEl.getAttribute('data-text'), function (ok) {
          var sp = b.querySelector('span');
          sp.textContent = ok ? 'Скопировано' : 'Не удалось скопировать';
          setTimeout(function () {
            sp.textContent = 'Скопировать';
          }, 1800);
        });
    });
  }
}
function closeReport() {
  if (!repEl) return;
  repEl.style.display = 'none';
  html.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
// Семь будущих дат. Каждый прогноз использует только восемь предыдущих
// одноимённых дней недели. Для ретроспективной проверки используем тот же
// алгоритм, сдвигая дату прогноза по каждому из последних 28 дней.
function estimate(v, db) {
  const end = v.raw.date,
    names = 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ');
  const sample = (i) => {
    const a = i >= 0 && i <= end ? v.readDay(i) : null;
    return a && a.n ? (100 * a.on) / a.n : null;
  };
  function predict(day) {
    const values = Array.from({ length: 8 }, (_, j) => sample(day - 7 * (j + 1))).filter((x) => x != null);
    return values.length < 4 ? null : values.reduce((sum, n) => sum + n, 0) / values.length;
  }
  function point(day, future) {
    const d = db.dateOf(day);
    return {
      day,
      label: db.fmt(day),
      short: d.getUTCDate() + ' ' + names[d.getUTCMonth()],
      value: future ? predict(day) : sample(day),
      future,
    };
  }
  const history = Array.from({ length: 14 }, (_, k) => end - 13 + k)
    .filter((i) => i >= 0)
    .map((i) => point(i, false));
  const projected = Array.from({ length: 7 }, (_, k) => point(end + 1 + k, true));
  const errors = [];
  for (let day = Math.max(0, end - 27); day <= end; day++) {
    const actual = sample(day),
      pred = predict(day);
    if (actual != null && pred != null) errors.push(Math.abs(actual - pred));
  }
  return {
    history,
    projected,
    count: errors.length,
    mae: errors.length ? errors.reduce((a, b) => a + b) / errors.length : null,
  };
}

const graphsChosen = {};
function tabsFor(node, key, names) {
  const panels = node.querySelectorAll('.visual'),
    switches = node.querySelectorAll('[data-viz]');
  function switchTo(i) {
    node.querySelector('.chart-name').textContent = names[i];
    panels.forEach((p, j) => (p.hidden = j !== i));
    switches.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    graphsChosen[key] = i;
  }
  switches.forEach((b, i) => (b.onclick = () => switchTo(i)));
  switchTo(graphsChosen[key] || 0);
}

function displayRate(x) {
  return x == null ? '—' : x.toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + '%';
}
function gridLine(box, points, legend, sub) {
  const count = points.length,
    cut = points.findIndex((q) => q.future),
    dims = points.flatMap((q) => [q.value, q.alt, q.lo, q.hi]).filter(Number.isFinite);
  if (!dims.length) {
    box.innerHTML = '<div class="empty">Нет записей за выбранный период</div>';
    return;
  }
  let bot = Math.max(0, Math.floor((Math.min(...dims) - 3) / 10) * 10),
    top = Math.min(100, Math.ceil((Math.max(...dims) + 3) / 10) * 10);
  if (top - bot < 30) {
    top = Math.min(100, bot + 30);
    bot = Math.max(0, top - 30);
  }
  const steps = top - bot > 50 ? Math.ceil((top - bot) / 20) : (top - bot) / 10;
  if (top - bot > 50) bot = Math.max(0, top - steps * 20);
  const xx = (i) => (100 * (i + 0.33)) / (count - 0.34),
    yy = (n) => ((top - n) * 100) / (top - bot);
  const x = (i) => +(xx(i) * 10).toFixed(2),
    y = (n) => +(yy(n) * 2).toFixed(2);
  const path = (key, start, stop, area = false) => {
    let str = '',
      prev = null;
    for (let i = start; i <= stop; i++) {
      const n = points[i][key];
      if (n == null) {
        prev = null;
        continue;
      }
      if (prev === null) str += 'M' + x(i) + ' ' + y(n);
      else {
        const k = (x(i) - x(i - 1)) * 0.29;
        str += ' C' + (x(i - 1) + k) + ' ' + y(prev) + ' ' + (x(i) - k) + ' ' + y(n) + ' ' + x(i) + ' ' + y(n);
      }
      if (area && (i === stop || points[i + 1][key] == null)) {
        let j = i;
        while (j > start && points[j - 1][key] != null) j--;
        str += 'V200 H' + x(j) + 'Z';
      }
      prev = n;
    }
    return str;
  };
  const last = cut > 0 ? cut - 1 : count - 1;
  const grid = Array.from(
    { length: steps + 1 },
    (_, i) =>
      '<div class="axis-line" style="top:' +
      (100 * i) / steps +
      '%"><span>' +
      Math.round(top - ((top - bot) * i) / steps) +
      '%</span></div>'
  ).join('');
  const svg = (d, cls) => '<path d="' + d + '" class="' + cls + '" vector-effect="non-scaling-stroke"/>';
  let band = '';
  if (points.every((p) => p.hi != null && p.lo != null)) {
    band = svg(
      'M' +
        points.map((p, i) => x(i) + ' ' + y(p.hi)).join(' L') +
        ' L' +
        points
          .map((p, i) => x(i) + ' ' + y(p.lo))
          .reverse()
          .join(' L') +
        ' Z',
      'history-fill'
    );
  }
  const shade = cut > 0 ? '<div class="ahead" style="left:' + xx(last) + '%"></div>' : '';
  let line =
    '<svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="tint" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".19"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".012"/></linearGradient></defs>' +
    band +
    svg(path('value', 0, last, true), 'graph-fill') +
    svg(path('alt', 0, count - 1), 'second-line') +
    svg(path('value', 0, last), 'main-line') +
    (cut > 0 ? svg(path('value', last, count - 1), 'main-line dash') : '') +
    '</svg>';
  let html =
    '<div class="graph-key">' +
    legend.map(([label, cls]) => '<span><i class="swatch ' + cls + '"></i>' + hesc(label) + '</span>').join('') +
    '</div><div class="plot-inner">' +
    grid +
    shade +
    line;
  const focus = points.findIndex((q) => q.focus);
  points.forEach((p, i) => {
    const left = xx(i),
      pos = 'left:' + left + '%;';
    const small =
      i === 0 ||
      i === count - 1 ||
      i === focus ||
      (count <= 8
        ? i % 2 === 0 && i < count - 2
        : i % (count > 24 ? 5 : 6) === 0 && Math.abs(i - focus) > 3 && count - i > 4);
    const label =
      count > 24 ? small : small || count <= 14 || (i % 2 === 0 && Math.abs(i - focus) > 1 && i < count - 2);
    if (label)
      html +=
        '<span class="time-label ' +
        (small ? 'compact ' : '') +
        (p.focus ? 'emph' : '') +
        '" style="' +
        pos +
        '">' +
        hesc(p.label) +
        '</span>';
    const tip = p.tip || p.short + ' · ' + (p.future ? 'Прогноз' : 'По журналу') + ' ' + displayRate(p.value);
    const marker = (n, style) =>
      n == null ? '' : '<i class="dot-point ' + style + '" style="top:' + yy(n) + '%"></i>';
    const point =
      '<span class="dots">' +
      marker(p.alt, 'alt') +
      marker(p.value, (p.future ? 'future ' : '') + (p.focus ? 'selected' : '')) +
      '</span>';
    html +=
      '<button type="button" class="hotspot ' +
      (count > 24 ? 'dense ' : '') +
      (p.pick ? 'pickable' : '') +
      '" style="' +
      pos +
      'width:' +
      100 / (count - 0.34) +
      '%" data-tip="' +
      hesc(tip) +
      '" aria-label="' +
      hesc(tip) +
      '">' +
      point +
      '</button>';
    if (p.focus && p.value != null)
      html +=
        '<span class="tag-num ' +
        (yy(p.value) > 55 ? 'above' : 'below') +
        '" style="' +
        pos +
        'top:' +
        yy(p.value) +
        '%">' +
        displayRate(p.value) +
        '</span>';
  });
  box.innerHTML = html + '</div>' + (sub ? '<div class="graph-caption">' + sub + '</div>' : '');
  box.querySelectorAll('.hotspot').forEach((el, i) => {
    if (points[i].pick) el.onclick = points[i].pick;
  });
}
function mountGraph(tab, v) {
  const node = root.querySelector('.graphs'),
    box = node.querySelector('.line-chart');
  if (tab === 'main') {
    tabsFor(node, tab, [
      'Пунктуальность по дням',
      'Сбои на станциях',
      'Пунктуальность по дорогам',
      'Причины отклонений',
    ]);
    const m = v.projection,
      points = [...m.history, ...m.projected];
    m.history.at(-1).focus = true;
    const score =
      m.mae == null
        ? 'Недостаточно данных для оценки ошибки'
        : m.mae.toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' п.п.';
    gridLine(
      box,
      points,
      [
        ['Факт', 'fact'],
        ['Прогноз на 7 дней', 'projected'],
      ],
      ''
    );
    const info = node.querySelector('.forecast-info');
    info.querySelector('.test-error').textContent =
      m.mae == null
        ? score
        : 'Проверка за последние 28 дней. Для каждого дня брали только более ранние данные. Дней с прогнозом и фактом — ' +
          m.count +
          '. Средняя абсолютная ошибка — ' +
          score +
          '.';
    info.querySelector('.forecast-grid').innerHTML = m.projected
      .map((q) => '<div>' + q.label + '<b>' + displayRate(q.value) + '</b></div>')
      .join('');
    const small = document.createElement('span');
    small.textContent = m.mae == null ? score : 'Средняя ошибка за 28 дней · ' + score;
    info.before(small);
    const highlight = root.querySelector('.outlook');
    highlight.tabIndex = 0;
    highlight.setAttribute('role', 'button');
    highlight.setAttribute('aria-label', 'Показать расчёт прогноза на семь дней');
    highlight.onclick = () => {
      node.querySelector('[data-viz="0"]').click();
      info.open = !info.open;
      if (info.open) info.scrollIntoView({ block: 'nearest' });
    };
    highlight.onkeydown = (e) => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        highlight.click();
      }
    };
  } else if (tab === 'road') {
    tabsFor(node, tab, ['Пунктуальность по неделям', 'Место среди дорог', 'Причины отклонений']);
    const mark = v.weekReadout;
    const series = v.weekly.map((q, i) => ({
      label: v.weekPoints[i].week,
      value: q.road,
      alt: q.network,
      lo: q.history?.lo,
      hi: q.history?.hi,
      focus: v.weekPoints[i].active === 'true',
      tip: v.weekPoints[i].label,
      pick: v.weekPoints[i].pick,
    }));
    const keys = [
      [v.roadName, 'fact'],
      ['Вся сеть', 'other'],
    ];
    if (series.every((q) => q.lo != null)) keys.push(['Диапазон прошлых лет', 'band']);
    gridLine(
      box,
      series,
      keys,
      [
        'Неделя ' + mark.dates,
        v.roadName + ' ' + mark.road,
        'Вся сеть ' + mark.network,
        'Прошлые годы ' + mark.history,
      ]
        .map((s) => '<span>' + hesc(s) + '</span>')
        .join('')
    );
  } else {
    tabsFor(node, tab, ['Пунктуальность по дням', 'Доля отмен по месяцам', 'Что изменило пунктуальность']);
    const t = v.daily;
    let points = t.va.map((value, i) => ({
      label: String(i + 1),
      value,
      alt: t.vb[i],
      focus: t.minimum === i + 1,
      tip:
        i +
        1 +
        '-е число\n' +
        v.aShort +
        ' · ' +
        displayRate(value) +
        '\n' +
        v.bShort +
        ' · ' +
        displayRate(t.vb[i]),
    }));
    while (points.length > 1 && points.at(-1).value == null && points.at(-1).alt == null) points.pop();
    gridLine(
      box,
      points,
      [
        [v.aName, 'fact'],
        [v.bName, 'other'],
      ],
      '<span>' + hesc(v.precisionNote) + '</span>'
    );
  }
}

function designValues(tab, view, c, v) {
  if (tab === 'schedule') return;
  const db = c.db(),
    s = c.state,
    R = v.raw,
    detail = view === 'detail',
    pad = (x) => String(x).padStart(2, '0'),
    range = (h) => pad(h) + ':00–' + pad((h + 1) % 24) + ':00';
  const fmt = (x) => (x == null ? '—' : x.toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + '%');
  const item = (label, value) => ({ label, value });
  function flip(n, fn) {
    return { prev: () => fn(n - 1), next: () => fn(n + 1) };
  }
  function sections(names, first) {
    const cur = s.panel || 0;
    v.panels = names.map((name, i) => {
      v['show' + i] = cur === i;
      return { name, on: String(cur === i), pick: () => c.set({ panel: i }) };
    });
    v.panelTitle = cur ? names[cur] : first;
  }
  if (tab === 'main') {
    v.displayPunctuality = R.a0.n ? v.k.ot + '%' : '—';
    v.displayCancelled = R.a0.n ? v.k.cancP + '%' : '—';
    v.projection = estimate(v, db);
    v.nextDate = v.projection.projected[0].short;
    v.nextScore = displayRate(v.projection.projected[0].value);
    const rows = v.eventIndices.filter((i) => c.stOf(db.fc[i], db.dl[i]) !== 0);
    const late = rows
      .filter((i) => c.stOf(db.fc[i], db.dl[i]) < 3)
      .sort((a, b) => db.dl[b] - db.dl[a] || db.plan[a] - db.plan[b]);
    const marked = [...new Set(late.slice(0, 2).map((i) => db.st[i]))];
    v.featured = marked.map((t, idx) => {
      const x = db.sx[t],
        y = db.sy[t],
        dir = x > 420 ? -1 : 1;
      let y1 = idx === 0 ? 204 : 54;
      if (Math.abs(y - y1) < 36) y1 = idx === 0 ? 132 : 115;
      const offset = idx ? 54 : 40,
        dy = Math.sign(y1 - y),
        x1 = x + offset * dir;
      return {
        x,
        y,
        x1,
        y1,
        y2: y1 + 14,
        align: dir > 0 ? 'start' : 'end',
        label: db.stName[t],
        delay: c.dl(db.dl[late.find((j) => db.st[j] === t)]),
        path:
          'M' +
          x +
          ' ' +
          (y + 10 * dy) +
          'V' +
          (y1 - 3 - dy * 16) +
          'l' +
          dir * 16 +
          ' ' +
          dy * 16 +
          'H' +
          (x1 - 6 * dir),
      };
    });
    v.map.labels.forEach((l) => {
      l.hot = marked.some((t) => db.stName[t] === l.name) ? 'hot' : '';
    });
    if (!detail) return;
    const max = Math.max(...v.hours.map((h) => h.total)),
      peaks = v.hours.flatMap((h, j) => (max && h.total === max ? [j] : []));
    const h = s.hourFocus ?? peaks[0] ?? 0,
      dt = v.det,
      pc = (n) => (n / Math.max(1, max)) * 76 + '%',
      pick = (h) => c.set({ hourFocus: (h + 24) % 24, panel: 0 });
    v.bins = v.hours.map((x, j) => ({
      hr: pad(j),
      tip: x.tip,
      total: x.total || '',
      active: String(h === j),
      cls: peaks.includes(j) ? 'peak' : '',
      pick: () => pick(j),
      high: pc(dt.hCrit[j]),
      low: pc(dt.hMinor[j]),
      cancel: pc(dt.hCanc[j]),
    }));
    v.inspect = {
      ...flip(h, pick),
      label: range(h),
      value: v.hours[h].total,
      base: 'из ' + v.hourTotals[h],
      desc: 'Сбои среди рейсов по расписанию',
      items: [
        item('Отмены', dt.hCanc[h]),
        item('Задержки ' + v.lg.crit, dt.hCrit[h]),
        item('Задержки ' + v.lg.minor, dt.hMinor[h]),
      ],
      note: 'Время отправления или прибытия по плану.',
    };
    v.hourEvents = rows
      .filter((i) => db.plan[i] >= 0 && Math.floor(db.plan[i] / 60) % 24 === h)
      .sort((i, j) => db.plan[i] - db.plan[j])
      .map((i) => ({
        time: c.hm(db.plan[i]),
        train: db.train[i],
        station: db.stName[db.st[i]],
        kind: db.kind[i] ? 'Отправление' : 'Прибытие',
        reason: db.ca[i] ? db.causeShort[db.ca[i] - 1] : 'не указана',
        status: db.fc[i] === 1 ? 'Отменён' : db.fc[i] === 2 ? 'Отменён частично' : c.dl(db.dl[i]),
        cls: c.stOf(db.fc[i], db.dl[i]) === 3 ? '' : 'late',
      }));
    v.emptyHour = !v.hourEvents.length;
    sections(['Записи', 'Станции', 'Задержки', '14 дней', 'Типы поездов', 'Перевозчики'], 'Записи · ' + range(h));
  } else if (tab === 'road') {
    v.carriersV.forEach((q) => (q.share = q.canc.replace('отменено ', '')));
    if (!detail) return;
    const w = v.busiest;
    const id = s.slotFocus ?? (w ? w.d * 24 + w.h : 0),
      d = Math.floor(id / 24),
      h = id % 24,
      n = R.hwN[id],
      bad = R.hwBad[id],
      row = v.whRows[d];
    const pick = (x) => c.set({ slotFocus: (x + 168) % 168 });
    v.whRows.forEach((r, j) =>
      r.cells.forEach((cell, k) => {
        cell.pick = () => pick(j * 24 + k);
        cell.active = String(j * 24 + k === id);
      })
    );
    v.inspect = {
      ...flip(id, pick),
      label: row.cells[h].tip.split('\n')[0],
      value: bad,
      base: 'из ' + n,
      desc: 'Не вовремя по журналу',
      items: [
        item('Доля сбоев', n >= 3 ? fmt((bad / n) * 100) : '—'),
        item('Вовремя за весь день недели', row.pct),
        item('Вовремя за период', v.journalValue),
      ],
      note: 'Цвет показан для интервалов с тремя рейсами и более.',
    };
    sections(
      ['Причины по неделям', 'Динамика', 'Группы причин', 'Отмены', 'Поезда и станции'],
      'Причины по неделям'
    );
  } else {
    v.noReason = R.TA.cancAll ? v.k.ncA + '%' : '—';
    const t = v.daily;
    v.precisionNote =
      t.minimum > 0
        ? 'Минимум за месяц · ' +
          t.minimum +
          '-е число (' +
          v.aName +
          ') · вовремя ' +
          t.on[0][t.minimum] +
          ' из ' +
          t.volume[0][t.minimum] +
          ' · ' +
          fmt(t.va[t.minimum - 1])
        : t.note;
    if (!detail) return;
    const ids = t.strips.map((x) => Math.round((parseFloat(x.sl) * 31) / 100) + 1);
    const d = ids.includes(s.domFocus) ? s.domFocus : t.minimum > 0 ? t.minimum : ids[0] || 1;
    const pick = (j) => ids.length && c.set({ domFocus: ids[(j + ids.length) % ids.length] });
    t.strips.forEach((x, j) => {
      x.pick = () => pick(j);
      x.active = String(ids[j] === d);
    });
    const x = t.va[d - 1],
      y = t.vb[d - 1],
      delta =
        x == null || y == null
          ? '—'
          : (x > y ? '+' : '') + (x - y).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' п.п.';
    v.inspect = {
      ...flip(ids.indexOf(d), pick),
      label: d + '-е число',
      value: fmt(x),
      base: v.aName,
      desc: 'Вовремя по журналу',
      items: [
        item(v.bName, fmt(y)),
        item('Разница', delta),
        item('Вовремя · ' + v.aShort, t.volume[0][d] ? t.on[0][d] + ' из ' + t.volume[0][d] : '—'),
        item('Вовремя · ' + v.bShort, t.volume[1][d] ? t.on[1][d] + ' из ' + t.volume[1][d] : '—'),
      ],
      note: 'Сравнение одного и того же числа двух месяцев.',
    };
    sections(['Дороги', 'Полнота данных', 'История', 'Часы', 'Задержки'], 'Пунктуальность дорог');
  }
}

function mountDashboard(tab, view, values) {
  root.dataset.tab = tab;
  root.dataset.view = view;
  if (tab === 'schedule') {
    const search = root.querySelector('.hacts .hbtn');
    search.title = 'Найти станцию — клавиша /';
    search.setAttribute('aria-label', 'Найти станцию');
    const date = root.querySelector('#plan-date');
    if (date) date.onchange = () => {
      if (date.validity.valid && date.value) comp(tab).chooseDay(date.value);
      else date.value = values.date;
    };
    return;
  }
  root.querySelectorAll('.day-metrics .reading span').forEach((span, i) => {
    const sign = span.textContent.trim()[0];
    if (!['+', '−', '-'].includes(sign) || (tab === 'analyst' && i === 2)) return;
    span.classList.add((sign === '+') === (i === 0) ? 'positive' : 'negative');
  });
  if (view === 'simple') mountGraph(tab, values);
}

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
}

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
