// Семь будущих дат. Каждый прогноз использует только восемь предыдущих
// одноимённых дней недели. Для ретроспективной проверки используем тот же
// алгоритм, сдвигая дату прогноза по каждому из последних 28 дней.
function estimate(v, db) {
  const end = v.raw.date,
    names = 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ');
  const sample = (i) => {
    const a = i >= 0 && i <= end ? v.readDay(i) : null;
    return a && a.n ? (100 * a.on) / a.n : null;
  };
  function predict(day) {
    const values = Array.from({ length: 8 }, (_, j) => sample(day - 7 * (j + 1))).filter((x) => x != null);
    return values.length < 4 ? null : values.reduce((sum, n) => sum + n, 0) / values.length;
  }
  function point(day, future) {
    const d = db.dateOf(day);
    return {
      day,
      label: db.fmt(day),
      short: d.getUTCDate() + ' ' + names[d.getUTCMonth()],
      value: future ? predict(day) : sample(day),
      future,
    };
  }
  const history = Array.from({ length: 14 }, (_, k) => end - 13 + k)
    .filter((i) => i >= 0)
    .map((i) => point(i, false));
  const projected = Array.from({ length: 7 }, (_, k) => point(end + 1 + k, true));
  const errors = [];
  for (let day = Math.max(0, end - 27); day <= end; day++) {
    const actual = sample(day),
      pred = predict(day);
    if (actual != null && pred != null) errors.push(Math.abs(actual - pred));
  }
  return {
    history,
    projected,
    count: errors.length,
    mae: errors.length ? errors.reduce((a, b) => a + b) / errors.length : null,
  };
}
