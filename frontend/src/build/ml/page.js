'use strict';
const html = document.documentElement;
let lastFocus, repEl;
function hesc(value) {
  const text = document.createElement('span');
  text.textContent = value;
  return text.innerHTML.replaceAll('"', '&quot;');
}
const mlNode = document.getElementById('ml-screen');
const toggle = document.querySelector('.theme');
function syncTheme() {
  toggle.setAttribute('aria-checked', String(html.dataset.theme === 'dark'));
}
toggle.onclick = () => {
  const theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
  html.dataset.theme = theme;
  try {
    localStorage.setItem('rail-theme', theme);
  } catch {}
  syncTheme();
};
syncTheme();

function renderArchive(archive) {
  const el = (id) => document.getElementById(id);
  const number = (n) => n.toLocaleString('ru-RU');
  const percent = (n) => n.toLocaleString('ru-RU', { style: 'percent', maximumFractionDigits: 1 });
  const dateText = (iso) => iso.split('-').reverse().join('.');
  const metrics = archive.evaluation;
  const pageSize = 50;
  let page = 0,
    matches = [];
  function options(id, first, items) {
    el(id).replaceChildren(new Option(first, ''), ...items.map(([value, label]) => new Option(label, value)));
  }
  const years = [...new Set(archive.rows.map((r) => r[0].slice(0, 4)))];
  options(
    'year',
    'Все годы',
    years.map((y) => [y, y])
  );
  const months = 'Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь'.split(' ');
  options(
    'month',
    'Все месяцы',
    months.map((label, i) => [String(i + 1).padStart(2, '0'), label])
  );
  options(
    'day',
    'Все числа',
    Array.from({ length: 31 }, (_, i) => [String(i + 1).padStart(2, '0'), i + 1])
  );
  el('coverage').textContent = archive.rows.length
    ? 'Станционных записей по отменённым рейсам: ' +
      number(archive.rows.length) +
      ' · Подсказок для пропусков: ' +
      number(metrics.suggested)
    : 'В загруженных данных пока нет полностью или частично отменённых рейсов.';

  const { known, correct, accepted, accepted_correct: hits, suggested } = metrics;
  const accuracy = (n, total) => (total ? percent(n / total) : '—');
  const fraction = (n, total) =>
    total ? 'Верно ' + number(n) + ' из ' + number(total) : 'Нет данных для сравнения';
  el('accuracy').textContent = accuracy(correct, known);
  el('correct').textContent = fraction(correct, known);
  el('selected').textContent = accuracy(hits, accepted);
  el('acceptedCount').textContent = fraction(hits, accepted);
  el('suggested').textContent = number(suggested);
  const labels = {
    fact: 'Известная причина',
    guess: 'Прогноз модели',
    auto: 'Автоматическая запись',
    empty: 'Недостаточно данных',
  };
  function kind(r) {
    if (r[4] === '999') return 'auto';
    if (r[4]) return 'fact';
    return r[5] ? 'guess' : 'empty';
  }
  function scale(value) {
    const track = document.createElement('span'),
      bar = document.createElement('span');
    track.className = 'ml-scale';
    track.setAttribute('aria-hidden', 'true');
    bar.style.width = value + '%';
    track.append(bar);
    return track;
  }
  function render() {
    const body = el('rows'),
      start = page * pageSize,
      end = Math.min(start + pageSize, matches.length);
    body.replaceChildren();
    for (const r of matches.slice(start, end)) {
      const status = kind(r),
        row = body.insertRow();
      row.setAttribute('role', 'row');
      const cells = [
        dateText(r[0]),
        '№ ' + r[1],
        archive.stations[r[2]] || r[2],
        r[3] === 'Y' ? 'Полная' : 'Частичная',
        status === 'auto' || status === 'empty' ? 'Причина не установлена' : archive.causes[r[4] || r[5]],
        labels[status],
        r[6] + '%',
      ];
      cells.forEach((value, i) => {
        const cell = row.insertCell();
        cell.setAttribute('role', 'cell');
        cell.textContent = value;
        if (i === 5) cell.className = status;
        if (i === 6) {
          const risk = document.createElement('span');
          risk.textContent = value;
          cell.replaceChildren(scale(r[6]), risk);
        }
      });
    }
    if (!matches.length) {
      const cell = body.insertRow().insertCell();
      cell.className = 'ml-empty';
      cell.colSpan = 7;
      cell.textContent = 'По выбранным условиям записей нет.';
    }
    el('count').textContent = matches.length
      ? number(start + 1) + '–' + number(end) + ' из ' + number(matches.length)
      : 'Найдено 0 записей';
    el('prev').disabled = page === 0;
    el('next').disabled = end >= matches.length;
    document.querySelector('.ml-table').scrollTop = 0;
  }
  const filters = ['year', 'month', 'day', 'train', 'kind'];
  function filter() {
    const [year, month, day, train, source] = filters.map((id) => el(id).value.trim());
    matches = archive.rows.filter(
      (r) =>
        (!year || r[0].startsWith(year)) &&
        (!month || r[0].slice(5, 7) === month) &&
        (!day || r[0].slice(8) === day) &&
        (!train || String(r[1]) === train) &&
        (!source || kind(r) === source)
    );
    el('reset').disabled = !(year || month || day || train || source);
    page = 0;
    render();
    mountArchive();
  }
  filters.forEach((id) => el(id).addEventListener(id === 'train' ? 'input' : 'change', filter));
  el('reset').onclick = () => {
    filters.forEach((id) => (el(id).value = ''));
    filter();
  };
  el('prev').onclick = () => {
    if (page > 0) {
      page--;
      render();
    }
  };
  el('next').onclick = () => {
    if ((page + 1) * pageSize < matches.length) {
      page++;
      render();
    }
  };

  const models = [
    ['Все прогнозы', correct, known, 'Все подтверждённые отмены на станции с известной причиной.'],
    [
      'После отбора',
      hits,
      accepted,
      'Учитываются только прогнозы, прошедшие порог уверенности для данной причины.',
    ],
  ];
  const kinds = [
    ['Верно', hits, 'ok'],
    ['Ошибка', accepted - hits, 'miss'],
    ['Без уверенного прогноза', known - accepted, 'skip'],
  ];
  el('matrix').setAttribute('aria-label', kinds.map(([label, count]) => label + ' — ' + number(count)).join('. '));
  // Ограничиваем число элементов при росте базы. В легенде всегда точные значения.
  const size = Math.min(800, known);
  el('matrixScale').textContent = !known
    ? 'Нет известных причин'
    : size === known
      ? 'Одна ячейка — один прогноз'
      : 'Доли от ' + number(known) + ' прогнозов';
  let cumulative = 0,
    filled = 0;
  for (const [label, count, key] of kinds) {
    const item = document.createElement('span');
    item.className = key;
    item.textContent = label + ' · ' + number(count);
    el('matrixLegend').append(item);
    cumulative += count;
    while (filled < Math.round((size * cumulative) / (known || 1))) {
      const point = document.createElement('i');
      point.className = key;
      el('matrix').append(point);
      filled++;
    }
  }
  function chooseModel(i) {
    const [title, n, total, desc] = models[i];
    el('modelOptions')
      .querySelectorAll('button')
      .forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    const wrap = el('modelRead');
    wrap.innerHTML = '<h2></h2><div class="focus-num"></div><p></p><div class="inspect-list"></div><p></p>';
    wrap.children[0].textContent = title;
    wrap.children[1].textContent = accuracy(n, total);
    wrap.children[2].textContent = 'Точность определения причины';
    for (const [label, value] of [
      ['Верно', n],
      ['Ошибки', total - n],
      ['Пропущено', known - total],
    ]) {
      const row = document.createElement('div'),
        b = document.createElement('b');
      b.textContent = number(value);
      row.append(label, b);
      wrap.children[3].append(row);
    }
    wrap.lastElementChild.textContent = desc;
  }
  models.forEach(([label, n, total], i) => {
    const btn = document.createElement('button'),
      val = document.createElement('b');
    btn.type = 'button';
    val.textContent = accuracy(n, total);
    btn.append(label, val, scale(total ? (n * 100) / total : 0));
    btn.onclick = () => chooseModel(i);
    el('modelOptions').append(btn);
  });
  chooseModel(1);
  function detail(open) {
    mlNode.classList.toggle('ml-detailed', open);
    window.scrollTo(0, 0);
    el(open ? 'ml-back' : 'ml-more').focus({ preventScroll: true });
  }
  el('ml-more').onclick = () => detail(true);
  el('ml-back').onclick = () => detail(false);
  el('archive-search').disabled = el('archive-report').disabled = false;
  el('archive-search').onclick = () => {
    el('train').focus();
    el('train').scrollIntoView({ block: 'center' });
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && repEl?.style.display === 'flex') closeReport();
    if (e.target.matches('input,select,textarea') || repEl?.style.display === 'flex') return;
    if (e.key === '/' || ((e.ctrlKey || e.metaKey) && ['k', 'л'].includes(e.key))) {
      e.preventDefault();
      el('archive-search').click();
    }
  });
  el('archive-report').onclick = () => {
    const query = filters
      .filter((id) => el(id).value)
      .map((id) => (id === 'train' ? '№ ' + el(id).value : el(id).selectedOptions[0].textContent));
    showReport({
      title: 'Отмены по станциям',
      sub: query.join(' · ') || 'Весь архив',
      sections: [
        {
          h: 'Источники причин',
          p: ['Всего записей по выборке — ' + number(matches.length) + '.'],
          li: Object.keys(labels).map(
            (k) => labels[k] + ' — ' + number(matches.filter((r) => kind(r) === k).length)
          ),
        },
        {
          h: 'Точность модели в текущей базе',
          p: [el('period').textContent, 'Фильтры архива не меняют результаты проверки.'],
          li: models.map(([label, n, total]) => label + ' — ' + accuracy(n, total) + ' · ' + fraction(n, total)),
        },
      ],
    });
  };
  function mountArchive() {
    const node = mlNode.querySelector('.graphs');
    const yr = el('year').value,
      yearly = !yr;
    const range = years.length > 1 ? years.at(-1) + '–' + years[0] : years[0] || 'нет данных';
    const labels = yearly ? years.slice().reverse() : months.map((m) => m.slice(0, 3).toLowerCase());
    const data = labels.map((label) => ({ label, full: 0, part: 0 }));
    for (const row of matches) {
      const i = yearly ? labels.indexOf(row[0].slice(0, 4)) : Number(row[0].slice(5, 7)) - 1;
      data[i][row[3] === 'Y' ? 'full' : 'part']++;
    }
    const max = Math.max(1, ...data.map((q) => q.full + q.part));
    el('archiveSize').textContent = number(matches.length);
    el('archiveSpan').textContent =
      matches.length === archive.rows.length ? 'По станциям · ' + range : 'По выбранным условиям';
    el('archiveRange').textContent = 'Архив отмен · ' + (yr || range);
    tabsFor(node, 'cancel', [
      yearly ? 'Отмены по годам' : 'Отмены по месяцам · ' + yr,
      'Проверка прогноза причин',
    ]);
    const box = mlNode.querySelector('.volume-chart');
    if (!matches.length) {
      box.textContent = 'По выбранным условиям записей нет.';
      return;
    }
    box.innerHTML =
      '<div class="graph-key"><span><i class="swatch solid"></i>Полные</span><span><i class="swatch gray"></i>Частичные</span></div><div class="columns">' +
      data
        .map((q, i) => {
          const tip = q.label + '\nПолные · ' + number(q.full) + '\nЧастичные · ' + number(q.part);
          return (
            '<button type="button" title="' +
            hesc(tip) +
            '" aria-label="' +
            hesc(tip) +
            '"><b>' +
            number(q.full + q.part) +
            '</b><i class="part" style="height:' +
            (q.part * 79) / max +
            '%"></i><i style="height:' +
            (q.full * 79) / max +
            '%"></i><span>' +
            hesc(q.label) +
            '</span></button>'
          );
        })
        .join('') +
      '</div><div class="graph-caption">Выберите ' +
      (yearly ? 'год' : 'месяц') +
      ', чтобы отфильтровать записи по станциям</div>';
    box.querySelectorAll('button').forEach((b, i) => {
      b.onclick = () => {
        el(yearly ? 'year' : 'month').value = yearly ? labels[i] : String(i + 1).padStart(2, '0');
        filter();
      };
    });
  }

  filter();
}

async function loadArchive() {
  const status = document.getElementById('load-status');
  try {
    const response = await protectedFetch('/site-api/cancellations');
    if (!response.ok) throw new Error('Не удалось получить прогнозы.');
    renderArchive(await response.json());
    status.hidden = true;
    mlNode.hidden = false;
  } catch (error) {
    status.textContent = error.message;
  }
}
loadArchive();
