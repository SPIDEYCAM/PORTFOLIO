# DatewiseNZ — Working-Day Calendar Strip (HTML, CSS, JS & React Port)

Extracted verbatim from the portfolio's **Projects** section (`projects.html`, `css/pages.css`, `js/nz-days.js`, and `js/projects.js`) so you can drop it into the original **DatewiseNZ** React/Next.js codebase.

---

## 1. HTML Markup (`projects.html`)

```html
<div class="days" data-days>
  <p class="days__line">
    <output data-days-n>10</output> working days from today in New Zealand is
    <output class="days__out" data-days-out>…</output>
  </p>
  <input class="range" type="range" min="1" max="40" value="10" aria-label="Working days" data-days-range>
  <ol class="days__strip" data-days-strip aria-hidden="true"></ol>
  <p class="note" data-days-why>Skips weekends and national public holidays.</p>
</div>
```

---

## 2. CSS Styles (`css/pages.css` + shared tokens)

### Theme Tokens
```css
/* Shared tokens used by the calendar */
:root {
  --serif: "Instrument Serif", "Cardinal Fruit", Georgia, serif;
  --ease-out: cubic-bezier(.23, 1, .32, 1);
}

.sheet--datewise {
  --bg: #e9ebdf;
  --fg: #1c2b20;
  --soft: #4c5a4e;
}

.sheet--datewise .hl-nz,
.days__out {
  color: #2f7d50;
}
```

### Calendar & Slider Styles
```css
.days__line {
  max-width: 22em;
  text-wrap: balance;
  font-family: var(--serif);
  font-size: clamp(30px, 4.2vw, 66px);
  line-height: 1.04;
  letter-spacing: -.035em;
}

.days__out {
  font-style: italic;
}

.range {
  -webkit-appearance: none;
  appearance: none;
  display: block;
  width: min(100%, 560px);
  height: 44px;
  margin: 14px 0 10px;
  background:
    linear-gradient(currentColor, currentColor) 0 50% / var(--fill, 25%) 3px no-repeat,
    linear-gradient(currentColor, currentColor) 0 50% / 100% 1px no-repeat;
  color: inherit;
  cursor: grab;
}

.range:active {
  cursor: grabbing;
}

.range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 50%;
  background: #2f7d50;
  transition: transform .4s var(--ease-out);
}

.range::-moz-range-thumb {
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 50%;
  background: #2f7d50;
}

.range:active::-webkit-slider-thumb {
  transform: scale(1.2);
}

.days__strip {
  display: flex;
  height: 84px;
  margin: 0 0 12px;
  padding: 0;
  list-style: none;
}

.days__strip li {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  margin-right: 2px;
  padding-bottom: 5px;
  background: rgba(28, 43, 32, .09);
  transition: background-color .35s, color .35s, flex-grow .6s var(--ease-out);
}

.days__strip b {
  font-size: 10px;
  font-weight: 400;
  letter-spacing: -.05em;
}

.days__strip i {
  position: absolute;
  left: 0;
  top: -16px;
  font-size: 10px;
  font-style: normal;
  color: var(--soft);
}

.days__strip li.is-in {
  background: var(--fg);
  color: var(--bg);
}

.days__strip li.is-off {
  background: none;
  color: var(--soft);
  box-shadow: inset 0 -1px 0 currentColor;
}

.days__strip li.is-holiday {
  background: repeating-linear-gradient(135deg, #2f7d50 0 2px, transparent 2px 6px);
  color: var(--fg);
}

.days__strip .is-holiday b {
  padding: 0 2px;
  background: var(--bg);
}

.days__strip li.is-end {
  flex-grow: 2.6;
  background: #2f7d50;
  color: #fff;
}

.days__strip .is-end b {
  font-size: 18px;
}
```

---

## 3. NZ Working-Day & Holiday Engine (`js/nz-days.js`)

```js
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
})(globalThis);
```

---

## 4. Calendar Strip & Slider Controller (`js/projects.js`)

```js
const days = document.querySelector('[data-days]');
if (days && NZDays) {
  const range = days.querySelector('[data-days-range]');
  const strip = days.querySelector('[data-days-strip]');
  const why = days.querySelector('[data-days-why]');
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-NZ', {
      timeZone: 'Pacific/Auckland',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric'
    }).formatToParts(new Date()).map((p) => [p.type, Number(p.value)])
  );
  const today = NZDays.utc(parts.year, parts.month, parts.day);
  const long = new Intl.DateTimeFormat('en-NZ', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const month = new Intl.DateTimeFormat('en-NZ', { timeZone: 'UTC', month: 'short' });
  const span = (NZDays.addWorkingDays(today, Number(range.max)) - today) / 864e5;

  const cells = Array.from({ length: span + 1 }, (_, i) => {
    const date = NZDays.add(today, i), n = date.getUTCDate();
    const el = document.createElement('li');
    el.innerHTML = `<b>${n}</b>${i === 0 || n === 1 ? `<i>${month.format(date)}</i>` : ''}`;
    if (i && !NZDays.isWorking(date)) el.className = NZDays.holiday(date) ? 'is-holiday' : 'is-off';
    strip.append(el);
    return { el, date };
  });

  const update = () => {
    const n = Number(range.value), end = NZDays.addWorkingDays(today, n);
    days.querySelector('[data-days-n]').textContent = n;
    days.querySelector('[data-days-out]').textContent = long.format(end);
    let weekend = 0;
    const names = [];
    cells.forEach(({ el, date }) => {
      el.classList.toggle('is-in', date <= end);
      el.classList.toggle('is-end', +date === +end);
      if (date <= today || date > end || NZDays.isWorking(date)) return;
      if (NZDays.holiday(date)) names.push(NZDays.holiday(date)); else weekend++;
    });
    why.textContent = `Skipped ${weekend} weekend day${weekend === 1 ? '' : 's'}${names.length ? `, plus ${names.join(', ')}` : ''}.`;
    range.style.setProperty('--fill', `${(n - 1) / (range.max - 1) * 100}%`);
  };

  range.addEventListener('input', update);
  update();
}
```

---

## 5. React / Next.js Porting Notes

When moving this into the original **DatewiseNZ** React app:
1. **Engine:** Export `utc`, `add`, `holiday`, `isWorking`, `addWorkingDays` from a TypeScript module (e.g. `lib/nz-days.ts`).
2. **State:** Replace DOM queries with `const [workingDays, setWorkingDays] = useState(10);` (or connect `workingDays` to your existing calculator state!).
3. **Memoization:** Compute `today` (using `Pacific/Auckland`) and `cells` once with `useMemo`, and compute `end`, `weekend`, and `names` on render from `workingDays`.
4. **Classes on each `<li>`:**
   - Base: `!isToday && !isWorking(date) ? (holiday(date) ? 'is-holiday' : 'is-off') : ''`
   - Active range: `date <= end ? 'is-in' : ''`
   - Settlement day: `+date === +end ? 'is-end' : ''` (expands via `flex-grow: 2.6`)
5. **Slider fill:** Pass `style={{ '--fill': `${((workingDays - 1) / (max - 1)) * 100}%` } as React.CSSProperties}` on `<input type="range" ... />`.
