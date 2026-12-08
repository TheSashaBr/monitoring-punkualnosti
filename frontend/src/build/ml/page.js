'use strict';
function renderArchive(archive) {
const el = id => document.getElementById(id);
const number = n => n.toLocaleString('ru-RU');
const percent = n => n.toLocaleString('ru-RU', { style: 'percent', maximumFractionDigits: 1 });
const dateText = iso => iso.split('-').reverse().join('.');
const metrics = archive.evaluation;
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
el('coverage').textContent = archive.rows.length
  ? 'Станционных записей по отменённым рейсам: ' + number(archive.rows.length) + ' · Подсказок для пропусков: ' + number(metrics.suggested)
  : 'В загруженных данных пока нет полностью или частично отменённых рейсов.';
el('correct').textContent = number(metrics.correct) + ' из ' + number(metrics.known);
el('accuracy').textContent = metrics.known ? percent(metrics.correct / metrics.known) : 'Нет известных причин';
el('selected').textContent = metrics.accepted
  ? metrics.accepted_correct + ' из ' + metrics.accepted + ' · ' + percent(metrics.accepted_correct / metrics.accepted)
  : 'Нет примеров для сравнения';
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
}

async function loadArchive() {
  const status = document.getElementById('coverage');
  try {
    const response = await protectedFetch('/site-api/cancellations');
    if (!response.ok) throw new Error('Не удалось получить прогнозы.');
    renderArchive(await response.json());
    document.querySelectorAll('.ml-main section').forEach(section => { section.hidden = false; });
  } catch (error) {
    status.textContent = error.message;
  }
}
loadArchive();
