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
