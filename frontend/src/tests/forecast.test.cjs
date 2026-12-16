const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../build/js/forecast.js'), 'utf8');
const estimate = vm.runInNewContext(source + '\nestimate');
const db = {
  dateOf: (d) => new Date(Date.UTC(2023, 0, d + 1)),
  fmt: (d) => String(d),
};

function run(date, observations) {
  return estimate(
    {
      raw: { date },
      readDay(d) {
        assert.ok(d >= 0 && d <= date, 'Не должно быть чтения будущих дат');
        return observations(d);
      },
    },
    db
  );
}

test('Прогноз использует среднее дневных долей за восемь недель', () => {
  const end = 100;
  const result = run(end, (d) => ({ n: 100 * (d + 1), on: d * (d + 1) }));
  assert.equal(result.projected.length, 7);
  result.projected.forEach(({ day, value }, i) => {
    assert.equal(day, end + i + 1);
    assert.equal(value, day - 31.5);
  });
  assert.equal(result.count, 28);
  assert.equal(result.mae, 31.5);
});

test('До накопления четырёх наблюдений прогноз отсутствует', () => {
  const observations = (d) => (d % 7 === 0 ? { n: 10, on: 0 } : { n: 0, on: 0 });
  assert.equal(run(20, observations).projected[0].value, null);
  assert.equal(run(27, observations).projected[0].value, 0);
  assert.equal(run(27, observations).projected[1].value, null);
  assert.equal(run(27, observations).mae, null);
});

test('Пропуски исключаются, в ретроспективе используются только прошлые недели', () => {
  const result = run(55, (d) => (d % 7 === 0 && d !== 14 ? { n: 10, on: d === 49 ? 3 : 8 } : null));
  assert.equal(result.count, 3);
  assert.equal(result.projected[0].value, 510 / 7);
  assert.equal(result.mae, 50 / 3);
});
