/* New Zealand working days: weekends and national public holidays only.
   Dates are UTC-midnight Date objects. Self-check: node js/nz-days.js */
((root) => {
  const DAY = 864e5;
  const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
  const add = (date, n) => new Date(+date + n * DAY);
  const iso = (date) => date.toISOString().slice(0, 10);

  // Matariki is set by law, not by a formula.
  // shortcut: table ends in 2032, extend it from the Te Kāhui o Matariki Public Holiday Act before then
  const MATARIKI = { 2025: [6, 20], 2026: [7, 10], 2027: [6, 25], 2028: [7, 14], 2029: [7, 6], 2030: [6, 21], 2031: [7, 11], 2032: [7, 2] };

  const easter = (y) => {           // Gregorian computus
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4;
    const g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30;
    const i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return utc(y, Math.floor((h + l - 7 * m + 114) / 31), (h + l - 7 * m + 114) % 31 + 1);
  };
  const nthMonday = (y, m, n) => add(utc(y, m, 1), (8 - utc(y, m, 1).getUTCDay()) % 7 + 7 * (n - 1));

  const holidays = (y) => {
    const out = {};
    const put = (date, name) => { out[iso(date)] = name; };
    // A holiday that falls on a weekend is observed on the next free weekday
    const observe = (date, name) => {
      let d = date;
      while (d.getUTCDay() % 6 === 0 || out[iso(d)]) d = add(d, 1);
      put(d, name);
    };
    // For a pair like 25–26 December, the one on a weekday keeps its day and the other moves past it
    const pair = (...days) => {
      days.sort((p, q) => (p[0].getUTCDay() % 6 === 0) - (q[0].getUTCDay() % 6 === 0)).forEach(([d, n]) => observe(d, n));
    };
    pair([utc(y, 1, 1), 'New Year’s Day'], [utc(y, 1, 2), 'Day after New Year’s Day']);
    observe(utc(y, 2, 6), 'Waitangi Day');
    put(add(easter(y), -2), 'Good Friday');
    put(add(easter(y), 1), 'Easter Monday');
    observe(utc(y, 4, 25), 'ANZAC Day');
    put(nthMonday(y, 6, 1), 'King’s Birthday');
    if (MATARIKI[y]) put(utc(y, ...MATARIKI[y]), 'Matariki');
    put(nthMonday(y, 10, 4), 'Labour Day');
    pair([utc(y, 12, 25), 'Christmas Day'], [utc(y, 12, 26), 'Boxing Day']);
    return out;
  };

  const cache = {};
  const holiday = (date) => (cache[date.getUTCFullYear()] ??= holidays(date.getUTCFullYear()))[iso(date)];
  const isWorking = (date) => date.getUTCDay() % 6 !== 0 && !holiday(date);
  const addWorkingDays = (date, n) => {
    let d = date;
    while (n > 0) { d = add(d, 1); if (isWorking(d)) n--; }
    return d;
  };

  root.NZDays = { utc, add, holiday, isWorking, addWorkingDays };

  if (typeof require !== 'undefined' && require.main === module) {
    const eq = (a, b) => { if (a !== b) throw new Error(`${a} should be ${b}`); };
    eq(iso(addWorkingDays(utc(2026, 12, 3), 10)), '2026-12-17');   // same answer as datewisenz.com
    eq(holiday(utc(2026, 4, 3)), 'Good Friday');
    eq(holiday(utc(2026, 4, 27)), 'ANZAC Day');                    // 25 April 2026 is a Saturday
    eq(holiday(utc(2026, 12, 25)), 'Christmas Day');
    eq(holiday(utc(2026, 12, 28)), 'Boxing Day');                  // 26 December 2026 is a Saturday
    eq(holiday(utc(2027, 12, 27)), 'Christmas Day');               // both on a weekend: Monday and Tuesday
    eq(holiday(utc(2027, 12, 28)), 'Boxing Day');
    eq(holiday(utc(2023, 1, 2)), 'Day after New Year’s Day');      // 1 January 2023 is a Sunday
    eq(holiday(utc(2023, 1, 3)), 'New Year’s Day');
    eq(holiday(utc(2026, 10, 26)), 'Labour Day');
    eq(holiday(utc(2026, 6, 1)), 'King’s Birthday');
    console.log('nz-days ok');
  }
})(globalThis);
