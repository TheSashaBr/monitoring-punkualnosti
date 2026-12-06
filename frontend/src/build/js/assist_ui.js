  // ---------- строка запроса и отчёт: окна поверх страницы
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
    lastFocus = document.activeElement;
    if (!askEl) {
      askEl = document.createElement('div'); askEl.className = 'modal ask';
      askEl.innerHTML = '<button type="button" class="modal-bg" data-x="close" aria-label="Закрыть" tabindex="-1"></button>' +
        '<div class="modal-box askbox" role="dialog" aria-modal="true" aria-label="Запрос словами">' +
        '<div class="askrow">[[ic:search:18]]<input type="text" class="askin" autocomplete="off" spellcheck="false" aria-label="Что показать" placeholder="Например: грузовые на Московской вчера">' +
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

  function copyText(t, done) {
    var ok = function () { done(true); }, fb = function () {
      var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      var r = false; try { r = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); done(r);
    };
    try { if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, fb); else fb(); } catch (e) { fb(); }
  }
  function openReport() {
    lastFocus = document.activeElement;
    var v = comp(tab).renderVals(), r = RailAssist.report(tab, v), text = RailAssist.reportText(r), h = [];
    h.push('<button type="button" class="modal-bg" data-x="close" aria-label="Закрыть" tabindex="-1"></button><div class="modal-box repbox" role="dialog" aria-modal="true" aria-label="Отчёт">');
    h.push('<header class="rephead"><div><h2>' + hesc(r.title) + '</h2>' + (r.sub ? '<p>Условия: ' + hesc(r.sub) + '</p>' : '') + '</div>');
    h.push('<div class="repact"><button type="button" class="btn" data-x="copy">[[ic:copy:16]]<span>Скопировать</span></button><button type="button" class="btn" data-x="print">[[ic:printer:16]]<span>Печать или PDF</span></button>' +
      '<button type="button" class="btn icon" data-x="close" aria-label="Закрыть">[[ic:x:16]]</button></div></header><div class="repbody">');
    r.sections.forEach(function (s) {
      h.push('<section><h3>' + hesc(s.h) + '</h3>');
      if (s.li.length) { h.push('<ul>'); s.li.forEach(function (l) { h.push('<li>' + hesc(l) + '</li>'); }); h.push('</ul>'); }
      s.p.forEach(function (p) { h.push('<p>' + hesc(p) + '</p>'); });
      h.push('</section>');
    });
    h.push('<p class="repsrc">Отчёт собран автоматически из данных на экране. Источник: дашборд «Мониторинг пунктуальности».</p></div></div>');
    repBox();
    repEl.innerHTML = h.join(''); repEl.setAttribute('data-text', text);
    repEl.style.display = 'flex'; html.style.overflow = 'hidden';
    repEl.querySelector('[data-x="copy"]').focus();
  }
  function repBox() {
    if (!repEl) {
      repEl = document.createElement('div'); repEl.className = 'modal rep'; document.body.appendChild(repEl);
      repEl.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-x]') : null; if (!b) return;
        var x = b.getAttribute('data-x');
        if (x === 'close') closeReport();
        else if (x === 'print') { html.classList.add('printing'); window.print(); setTimeout(function () { html.classList.remove('printing'); }, 300); }
        else if (x === 'copy') copyText(repEl.getAttribute('data-text'), function (ok) { var sp = b.querySelector('span'); sp.textContent = ok ? 'Скопировано' : 'Не удалось скопировать'; setTimeout(function () { sp.textContent = 'Скопировать'; }, 1800); });
      });
    }
  }
  function closeReport() { if (!repEl) return; repEl.style.display = 'none'; html.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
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
      '<div class="repact"><button type="button" class="btn icon" data-x="close" aria-label="Закрыть">[[ic:x:16]]</button></div></header><div class="repbody">');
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
