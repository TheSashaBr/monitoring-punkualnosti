'use strict';
const archive = JSON.parse(document.getElementById('ml-data').textContent);
const el = id => document.getElementById(id);
const number = n => n.toLocaleString('ru-RU');
const percent = n => n.toLocaleString('ru-RU', { style: 'percent', maximumFractionDigits: 1 });
const dateText = iso => iso.split('-').reverse().join('.');
const metrics = archive.validation;
const test = metrics.periods[2];
const pageSize = 50;
let page = 0, matches = [];
function options(id, first, items) {
  el(id).replaceChildren(new Option(first, ''), ...items.map(([value, label]) => new Option(label, value)));
}
const years = [...new Set(archive.rows.map(r => r[0].slice(0, 4)))];
options('year', 'Все годы', years.map(y => [y, y]));
const months = 'Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь'.split(' ');
options('month', 'Все месяцы', months.map((label, i) => [String(i+1).padStart(2,'0'), label]));
options('day', 'Все числа', Array.from({length:31}, (_, i) => [String(i+1).padStart(2,'0'), i+1]));
el('coverage').textContent = 'Архив ' + years.at(-1) + '–' + years[0] + ' · ' + number(archive.rows.length) + ' записей об отменах на станциях';
el('period').textContent = 'Модель проверили на записях с ' + dateText(test.start) + ' по ' + dateText(test.end) + '. Эти записи не использовали для обучения. Ответы модели сравнили с причинами, указанными в архиве.';
el('correct').textContent = number(Math.round(metrics.accuracy * test.rows)) + ' из ' + number(test.rows);
el('accuracy').textContent = percent(metrics.accuracy);
el('selected').textContent = metrics.correct + ' из ' + metrics.accepted + ' · ' + percent(metrics.correct / metrics.accepted);
el('comparison').textContent = 'Если каждый раз выбирать причину «' + archive.causes[metrics.baseline_code].toLowerCase() + '», доля верных ответов составит ' + percent(metrics.baseline_accuracy) + ' верных ответов. Если в архиве причина пропущена, проверить подсказку по этим данным нельзя.';
el('classes').textContent = Object.entries(metrics.accepted_by_class).map(([code, v]) => archive.causes[code] + ' — ' + v.correct + ' из ' + v.n).join('. ') + '.';
el('riskMetric').textContent = 'Столбец «Риск отмены рейса» показывает оценку модели по расписанию. При проверке на более поздних датах модель получила ' + number(archive.risk.model.average_precision) + ' по метрике AP, а прогноз по истории номера поезда — ' + number(archive.risk.history.average_precision) + '. Чем выше AP, тем лучше прогноз выделяет рейсы с отменой.';
const labels = {fact:'Известная причина', guess:'Прогноз модели', auto:'Автоматическая запись', empty:'Недостаточно данных'};
function kind(r) { if (r[4] === '999') return 'auto'; if (r[4]) return 'fact'; return r[5] ? 'guess' : 'empty'; }
function render() {
  const body = el('rows'), start = page * pageSize, end = Math.min(start + pageSize, matches.length);
  body.replaceChildren();
  for (const r of matches.slice(start, end)) {
    const status = kind(r), row = body.insertRow();
    const cells = [dateText(r[0]), r[1], archive.stations[r[2]] || r[2], r[3] === 'Y' ? 'Полная' : 'Частичная',
      status === 'auto' || status === 'empty' ? 'Причина не установлена' : archive.causes[r[4] || r[5]], labels[status], r[6] + '%'];
    cells.forEach((value, i) => { const cell = row.insertCell(); cell.textContent = value; if (i === 5) cell.className = status; });
  }
  if (!matches.length) { const cell = body.insertRow().insertCell(); cell.colSpan = 7; cell.textContent = 'По выбранным условиям записей нет.'; }
  el('count').textContent = matches.length ? number(start+1) + '–' + number(end) + ' из ' + number(matches.length) : 'Найдено 0 записей';
  el('prev').disabled = page === 0; el('next').disabled = end >= matches.length;
  document.querySelector('.ml-table').scrollTop = 0;
}
const filters = ['year','month','day','train','kind'];
function filter() {
  const [year, month, day, train, source] = filters.map(id => el(id).value.trim());
  matches = archive.rows.filter(r => (!year || r[0].startsWith(year)) && (!month || r[0].slice(5,7) === month)
    && (!day || r[0].slice(8) === day) && (!train || String(r[1]) === train) && (!source || kind(r) === source));
  page = 0; render();
}
filters.forEach(id => el(id).addEventListener(id === 'train' ? 'input' : 'change', filter));
el('reset').onclick = () => { filters.forEach(id => el(id).value = ''); filter(); };
el('prev').onclick = () => { if(page > 0) { page--; render(); } };
el('next').onclick = () => { if((page+1)*pageSize < matches.length) { page++; render(); } };
const toggle = document.querySelector('.theme');
function syncTheme() { toggle.setAttribute('aria-checked', String(document.documentElement.dataset.theme === 'dark')); }
toggle.onclick = () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme; try { localStorage.setItem('rail-theme', theme); } catch {} syncTheme();
};
syncTheme(); filter();
