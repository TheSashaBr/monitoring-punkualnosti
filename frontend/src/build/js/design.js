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
