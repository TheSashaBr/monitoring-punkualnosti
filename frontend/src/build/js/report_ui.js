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
    '<div class="repact"><button type="button" class="btn" data-x="copy">[[ic:copy:16]]<span>Скопировать</span></button><button type="button" class="btn" data-x="print">[[ic:printer:16]]<span>Печать или PDF</span></button>' +
      '<button type="button" class="btn icon" data-x="close" aria-label="Закрыть">[[ic:x:16]]</button></div></header><div class="repbody">'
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
