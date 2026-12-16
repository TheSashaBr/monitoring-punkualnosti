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
