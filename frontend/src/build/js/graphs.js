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
