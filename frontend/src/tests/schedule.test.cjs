const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../build/js/schedule_model.js'), 'utf8');
const model = vm.runInNewContext(source + '\nScheduleModel');
const solve = (rows, limit = 15) => model.solve(rows, 10, limit, r => ({buffer: r.buffer || 0}));
const times = result => Array.from(result.rows, r => r.time);

test('Отмена освобождает время, оставшийся поезд использует его для запаса', () => {
  const rows = [{plan: 426, buffer: 2}, {plan: 435}, {plan: 437, fixed: true}];
  assert.deepEqual(times(solve(rows)), [426, 435, 437]);
  rows[2].cancelled = true;
  const result = solve(rows);
  assert.deepEqual(times(result), [426, 438, null]);
  assert.equal(result.before, 3);
  assert.equal(result.after, 0);
  assert.equal(result.changed, 1);
  assert.equal(result.cancelled, 1);
  assert.equal(rows[1].plan, 435);
});

test('Для группы поездов переносит и следующий рейс, чтобы сохранить интервал', () => {
  const result = solve([{plan:25}, {plan:10}, {plan:15}, {plan:48}]);
  assert.deepEqual(times(result), [10,20,30,48]);
  assert.equal(result.after, 0);
  assert.equal(result.changed, 2);
});

test('Соблюдает предел сдвига, конец суток, фиксированное время и показывает нехватку', () => {
  const result = solve([{plan:0}, {plan:1}, {plan:13, fixed:true}, {plan:1435}, {plan:1438}], 4);
  assert.deepEqual(times(result), [0,3,13,1435,1439]);
  assert.equal(result.short, 2);
  assert.equal(result.after, 13);
  assert.deepEqual(times(solve([{plan:2},{plan:3}],0)), [2,3]);
});

test('Без движения или без дефицита изменений нет', () => {
  assert.deepEqual(times(solve([])), []);
  assert.deepEqual(times(solve([{plan:5,cancelled:true}])), [null]);
  assert.deepEqual(times(solve([{plan:3},{plan:13},{plan:60}])), [3,13,60]);
});

test('История отсекает будущие даты, отмены, другую станцию и неизвестное время', () => {
  const db = { last:2, start:[0,14,15,16],
    dl:[-3,0,1,1,1,2,2,3,4,8,-32768,90,90,90,120,120],
    plan:Array(16).fill(600), st:Array(16).fill(1), kind:Array(16).fill(0),
    fc:Array(16).fill(0),train:Array(16).fill(42) };
  db.st[11] = 2;
  db.fc[12] = 1;
  db.kind[13] = 1;
  const estimate = model.history(db,1,1);
  const a = estimate({train:42,kind:0,plan:600});
  assert.equal(a.buffer,3);
  assert.equal(a.n,10);
  assert.equal(estimate({train:1,kind:0,plan:635}).buffer,3);
  assert.equal(estimate({train:1,kind:0,plan:850}).buffer,0);
  assert.equal(model.history(db,0,1)({train:42,kind:0,plan:600}).n,0);
  assert.equal(model.history(db,1000,1)({train:42,kind:0,plan:600}).n,12);
});

test('Вставка из таблицы поддерживает табуляцию и проверяет ошибки', () => {
  const rows = model.parse('42\t9:03\tприбытие\n43;11:00;отправление;отмена');
  assert.equal(rows[0].plan,543);
  assert.equal(rows[1].status,1);
  assert.equal(rows[1].kind,1);
  assert.throws(() => model.parse('1;24:00;прибытие'), /строки 1/);
  assert.throws(() => model.parse('1;09:05;прибытие\n1;10:00;прибытие'), /дважды/);
  assert.throws(() => model.parse('  '), /Добавьте/);
});

test('Для малых расписаний результат совпадает с полным перебором допустимых сдвигов', () => {
  for (let a = 0; a <= 13; a++) for (let b = 0; b <= 13; b++) {
    const rows = [{plan:0}, {plan:a}, {plan:a+b}];
    const result = solve(rows,4);
    let minimum = Infinity;
    for (let x = 0; x <= 4; x++) for (let y = 0; y <= 4; y++) {
      const first = a+x, second = b+y-x;
      if (second < Math.min(10,b)) continue;
      const deficit = Math.max(0,10-first) + Math.max(0,10-second);
      minimum = Math.min(minimum,deficit*10+x+y);
    }
    assert.equal(result.after*10 + result.rows.reduce((sum,r) => sum+r.shift,0), minimum);
  }
});
