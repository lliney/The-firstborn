/**
 * Вкладка «Розклад контрактів»: розклад фракцій для контрактів 4/8/12/24 години та 7 днів,
 * вибір тижня й часового поясу, підсвічування збігів (коли кілька контрактів у одній фракції).
 *
 * Потребує js/data/contracts-schedule-data.js (підключається ПЕРЕД цим файлом).
 * Підключається до вкладки «Контракти» через js/contracts.js (window.FBSchedule).
 * Усі тексти інтерфейсу в об'єкті TEXT (основа для i18n). Жодного innerHTML.
 */
(function (root) {
  'use strict';

  const D = root.FB_SCHEDULE_DATA;
  if (!D) {
    if (typeof console !== 'undefined') console.error('schedule: немає FB_SCHEDULE_DATA');
    return;
  }

  const SLOT_MS = D.slotHours * 3600000;
  const ANCHOR = Date.parse(D.anchorUtc);
  const WEEK_SLOTS = D.weekSlots;
  const WEEK_MS = WEEK_SLOTS * SLOT_MS;
  const CONTRACTS = D.contracts;
  const WEEKLY = CONTRACTS.filter(function (c) { return c.weekly; })[0];
  const CYCLE_SLOTS = 2520; // повний цикл розкладу: 60 тижнів
  const PREFS_KEY = 'fb-contracts-schedule-v1';
  const WEEKS_BACK = 8;
  const WEEKS_FORWARD = 60;

  const TEXT = {
    tz: 'Часовий пояс',
    tzAuto: 'Авто (пристрій)',
    tzPopular: 'Популярні',
    tzAll: 'Усі часові пояси',
    week: 'Тиждень',
    prev: '← Попередній',
    next: 'Наступний →',
    current: 'Поточний тиждень',
    currentTag: 'поточний',
    highlight: 'Підсвічувати збіги',
    onlyHits: 'Показувати лише слоти зі збігами',
    nowTitle: 'Зараз',
    nowTag: 'зараз',
    changesIn: 'змінюється через ',
    nextUp: 'далі: ',
    upcomingTitle: 'Найближчі збіги',
    upcomingEmpty: 'Збігів за вибраним фільтром найближчим часом немає.',
    ongoing: 'триває',
    until: 'до',
    summaryTitle: 'Збіги цього тижня',
    summaryLabels: { w7: 'З 7-денним', n3: 'Від 3 контрактів', n4: 'Від 4 контрактів', n5: 'Усі 5' },
    slots: 'слотів',
    legendTitle: 'Збіги:',
    legendStar: 'є 7-денний контракт',
    legendNote: '×N: скільки контрактів зараз у цій самій фракції',
    time: 'Час',
    empty: 'За вибраним фільтром у цьому тижні збігів немає.',
    resetInfo: function (dayTime, weekDay, weekTime) {
      return 'Добові контракти змінюються щодня о ' + dayTime + ', тижневі: ' + weekDay + ' о ' + weekTime + ' (у вибраному часовому поясі).';
    },
    disclaimer: 'Розклад розраховано за циклами, які ви спостерігали в грі. Якщо збіги не сходяться з грою, повідомте про це або перевірте налаштування часу.',
    hit: function (n) { return 'Збіг: ' + n + ' контракти в одній фракції'; },
    unitDay: 'д', unitHour: 'г', unitMin: 'хв',
    modes: {
      all: 'Усі збіги (від 2)',
      weekly: 'Збіги з 7-денним',
      min3: 'Від 3 контрактів',
      min4: 'Від 4 контрактів',
      all5: 'Усі 5 збігаються',
    },
  };

  // Режими підсвічування збігів.
  const MODES = [
    { id: 'all', test: function (g) { return g.size >= 2; } },
    { id: 'weekly', test: function (g) { return g.has7d; } },
    { id: 'min3', test: function (g) { return g.size >= 3; } },
    { id: 'min4', test: function (g) { return g.size >= 4; } },
    { id: 'all5', test: function (g) { return g.size >= CONTRACTS.length; } },
  ];
  function modeById(id) {
    return MODES.filter(function (m) { return m.id === id; })[0] || MODES[1];
  }

  // ---------- Чиста логіка розкладу (без DOM і часових поясів) ----------
  function mod(a, m) { return ((a % m) + m) % m; }

  function slotIndex(t) { return Math.floor((t - ANCHOR) / SLOT_MS); }
  function slotStart(n) { return ANCHOR + n * SLOT_MS; }

  function factionAt(c, n) {
    const cyc = D.cycles[c.cycle];
    return cyc[mod(c.offset + Math.floor((n - c.shiftSlots) / c.periodSlots), cyc.length)];
  }

  function slotInfo(n) {
    const cells = CONTRACTS.map(function (c) { return { id: c.id, faction: factionAt(c, n) }; });
    const by = {};
    cells.forEach(function (cell) { (by[cell.faction] = by[cell.faction] || []).push(cell.id); });
    const groups = Object.keys(by).filter(function (f) { return by[f].length > 1; }).map(function (f) {
      return { faction: f, ids: by[f], size: by[f].length, has7d: by[f].indexOf(WEEKLY.id) !== -1 };
    });
    return { n: n, start: slotStart(n), end: slotStart(n + 1), cells: cells, groups: groups };
  }

  function hitsOf(info, mode) { return info.groups.filter(mode.test); }

  function weekStartSlot(w) { return D.weekStartSlot + WEEK_SLOTS * w; }
  function weekOf(t) { return Math.floor((slotIndex(t) - D.weekStartSlot) / WEEK_SLOTS); }

  // Момент наступної зміни фракції для контракту та фракція після неї.
  function nextChange(c, t) {
    const n = slotIndex(t);
    const k = Math.floor((n - c.shiftSlots) / c.periodSlots);
    const nextSlot = c.shiftSlots + (k + 1) * c.periodSlots;
    return { at: slotStart(nextSlot), faction: factionAt(c, nextSlot) };
  }

  // Найближчі збіги від моменту fromT: сусідні слоти з однаковим набором збігів об'єднуються.
  function upcomingEvents(fromT, mode, limit) {
    const events = [];
    const first = slotIndex(fromT);
    let cur = null;
    for (let n = first; n <= first + CYCLE_SLOTS && events.length < limit; n++) {
      const hits = hitsOf(slotInfo(n), mode);
      const sig = hits.map(function (g) { return g.faction + ':' + g.ids.join('+'); }).join('|');
      if (cur && sig === cur.sig) { cur.endSlot = n + 1; continue; }
      if (cur) { events.push(cur); cur = null; if (events.length >= limit) break; }
      if (hits.length) cur = { sig: sig, groups: hits, startSlot: n, endSlot: n + 1, ongoing: n === first };
    }
    if (cur && events.length < limit) events.push(cur);
    return events.map(function (e) {
      return { groups: e.groups, start: slotStart(e.startSlot), end: slotStart(e.endSlot), ongoing: e.ongoing };
    });
  }

  function weekSummary(w) {
    const out = { w7: 0, n3: 0, n4: 0, n5: 0 };
    for (let i = 0; i < WEEK_SLOTS; i++) {
      const g = slotInfo(weekStartSlot(w) + i).groups;
      if (g.some(function (x) { return x.has7d; })) out.w7++;
      const max = g.reduce(function (m, x) { return Math.max(m, x.size); }, 0);
      if (max >= 3) out.n3++;
      if (max >= 4) out.n4++;
      if (max >= CONTRACTS.length) out.n5++;
    }
    return out;
  }

  // ---------- Часові пояси й форматування ----------
  const fmtCache = {};
  function tzValid(tz) {
    try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; } catch (e) { return false; }
  }
  function formatters(tz) {
    if (fmtCache[tz]) return fmtCache[tz];
    const f = {
      time: new Intl.DateTimeFormat('uk-UA', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
      key: new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }),
      dayLong: new Intl.DateTimeFormat('uk-UA', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long' }),
      dayShort: new Intl.DateTimeFormat('uk-UA', { timeZone: tz, day: '2-digit', month: '2-digit' }),
      weekday: new Intl.DateTimeFormat('uk-UA', { timeZone: tz, weekday: 'long' }),
      dt: new Intl.DateTimeFormat('uk-UA', { timeZone: tz, weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
    };
    fmtCache[tz] = f;
    return f;
  }
  function offsetLabel(tz, t) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' }).formatToParts(new Date(t));
      const v = (parts.filter(function (p) { return p.type === 'timeZoneName'; })[0] || {}).value || '';
      return v === 'GMT' ? 'UTC+00:00' : v.replace('GMT', 'UTC');
    } catch (e) { return ''; }
  }
  function deviceTz() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; }
  }
  function rangeLabel(tz, w) {
    const f = formatters(tz);
    const s = slotStart(weekStartSlot(w));
    const e = s + WEEK_MS;
    return f.dayShort.format(s) + ' ' + f.time.format(s) + ' — ' + f.dayShort.format(e) + ' ' + f.time.format(e);
  }
  function remaining(ms) {
    const total = Math.max(0, Math.ceil(ms / 60000));
    const d = Math.floor(total / 1440);
    const hh = Math.floor((total % 1440) / 60);
    const mm = total % 60;
    const parts = [];
    if (d > 0) parts.push(d + ' ' + TEXT.unitDay);
    if (d > 0 || hh > 0) parts.push(hh + ' ' + TEXT.unitHour);
    parts.push(mm + ' ' + TEXT.unitMin);
    return parts.join(' ');
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  const POPULAR = [
    ['UTC', 'UTC (всесвітній час)'], ['Europe/Kyiv', 'Київ'], ['Europe/Warsaw', 'Варшава'], ['Europe/Prague', 'Прага'],
    ['Europe/Berlin', 'Берлін'], ['Europe/Vienna', 'Відень'], ['Europe/Paris', 'Париж'], ['Europe/Madrid', 'Мадрид'],
    ['Europe/Rome', 'Рим'], ['Europe/London', 'Лондон'], ['Europe/Lisbon', 'Лісабон'], ['Europe/Bucharest', 'Бухарест'],
    ['Europe/Athens', 'Афіни'], ['Europe/Istanbul', 'Стамбул'], ['Europe/Moscow', 'Москва'], ['Europe/Minsk', 'Мінськ'],
    ['Asia/Tbilisi', 'Тбілісі'], ['Asia/Almaty', 'Алмати'], ['Asia/Dubai', 'Дубай'], ['Asia/Jerusalem', 'Єрусалим'],
    ['America/New_York', 'Нью-Йорк'], ['America/Chicago', 'Чикаго'], ['America/Denver', 'Денвер'],
    ['America/Los_Angeles', 'Лос-Анджелес'], ['America/Toronto', 'Торонто'], ['Asia/Tokyo', 'Токіо'],
    ['Asia/Seoul', 'Сеул'], ['Australia/Sydney', 'Сідней'], ['Asia/Kolkata', 'Індія (Колката)'],
    ['Asia/Shanghai', 'Китай (Шанхай)'], ['Asia/Singapore', 'Сінгапур'], ['Africa/Cairo', 'Каїр'],
    ['America/Sao_Paulo', 'Сан-Паулу'], ['Pacific/Auckland', 'Окленд'],
  ];

  // ---------- Збереження налаштувань ----------
  function loadPrefs() {
    const p = { tz: 'auto', mode: 'weekly', onlyHits: false };
    try {
      const s = JSON.parse(root.localStorage.getItem(PREFS_KEY) || 'null');
      if (s) {
        if (s.tz === 'auto' || (typeof s.tz === 'string' && tzValid(s.tz))) p.tz = s.tz;
        if (MODES.some(function (m) { return m.id === s.mode; })) p.mode = s.mode;
        p.onlyHits = s.onlyHits === true;
      }
    } catch (e) { /* сховище недоступне або пошкоджене */ }
    return p;
  }
  function savePrefs(p) {
    try { root.localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) { /* ігноруємо */ }
  }

  // ---------- DOM ----------
  function h(tag, attrs, children) {
    const el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        const v = attrs[k];
        if (v === false || v === null || v === undefined) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    (children || []).forEach(function (ch) {
      if (ch === null || ch === undefined || ch === false) return;
      el.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
    });
    return el;
  }

  function contractLabel(id) {
    return CONTRACTS.filter(function (c) { return c.id === id; })[0].label;
  }
  function groupText(g) {
    return g.faction + ' ×' + g.size + (g.has7d ? ' ★' : '') + ' (' + g.ids.map(contractLabel).join(', ') + ')';
  }

  let mounted = false;
  let visible = false;
  let timer = null;
  let prefs = null;
  let weekOffset = 0;
  let lastSlot = null;
  const ui = {};

  function tzNow() { return prefs.tz === 'auto' ? deviceTz() : prefs.tz; }

  function buildTzSelect() {
    const select = h('select', { class: 'cr-select', id: 'cs-tz' });
    const now = Date.now();
    const dev = deviceTz();
    select.appendChild(h('option', { value: 'auto', text: TEXT.tzAuto + ': ' + dev + ' (' + offsetLabel(dev, now) + ')' }));

    const pop = h('optgroup', { label: TEXT.tzPopular });
    const seenPop = {};
    POPULAR.forEach(function (p) {
      let id = p[0];
      if (id === 'Europe/Kyiv' && !tzValid(id)) id = 'Europe/Kiev';
      if (seenPop[id] || !tzValid(id)) return;
      seenPop[id] = true;
      pop.appendChild(h('option', { value: id, text: p[1] + ' (' + offsetLabel(id, now) + ')' }));
    });
    select.appendChild(pop);

    let all = [];
    try { all = Intl.supportedValuesOf('timeZone'); } catch (e) { all = []; }
    if (all.length) {
      all.sort();
      const grp = h('optgroup', { label: TEXT.tzAll });
      all.forEach(function (id) {
        if (!tzValid(id)) return;
        grp.appendChild(h('option', { value: id, text: id + ' (' + offsetLabel(id, now) + ')' }));
      });
      select.appendChild(grp);
    }

    if (prefs.tz !== 'auto' && tzValid(prefs.tz)) {
      select.value = prefs.tz;
    }
    if (select.value !== prefs.tz) {
      prefs.tz = 'auto';
      select.value = 'auto';
    }
    return select;
  }

  function fieldWrap(labelText, control, forId) {
    return h('div', { class: 'cs-field' }, [h('label', { class: 'cr-field-lbl', for: forId, text: labelText }), control]);
  }

  function renderWeekSelect() {
    const tz = tzNow();
    const cur = weekOf(Date.now());
    const sel = ui.weekSelect;
    const opts = [];
    for (let o = -WEEKS_BACK; o <= WEEKS_FORWARD; o++) {
      opts.push(h('option', { value: String(o), text: rangeLabel(tz, cur + o) + (o === 0 ? ' · ' + TEXT.currentTag : '') }));
    }
    sel.replaceChildren.apply(sel, opts);
    sel.value = String(weekOffset);
    ui.prev.disabled = weekOffset <= -WEEKS_BACK;
    ui.next.disabled = weekOffset >= WEEKS_FORWARD;
  }

  function renderResetInfo() {
    const f = formatters(tzNow());
    const dayTime = f.time.format(ANCHOR);
    const weekStart = slotStart(D.weekStartSlot);
    ui.info.textContent = TEXT.resetInfo(dayTime, f.weekday.format(weekStart), f.time.format(weekStart));
  }

  function renderNow() {
    const now = Date.now();
    const tz = tzNow();
    const f = formatters(tz);
    const mode = modeById(prefs.mode);
    const info = slotInfo(slotIndex(now));
    const hitBy = {};
    hitsOf(info, mode).forEach(function (g) { g.ids.forEach(function (id) { hitBy[id] = g; }); });
    const items = CONTRACTS.map(function (c) {
      const cell = info.cells.filter(function (x) { return x.id === c.id; })[0];
      const nx = nextChange(c, now);
      const g = hitBy[c.id];
      return h('div', { class: 'cs-now-item' + (g ? ' cs-hit cs-n' + g.size + (g.has7d ? ' cs-has7' : '') : '') }, [
        h('div', { class: 'cs-now-label', text: c.full }),
        h('div', { class: 'cs-now-faction' }, [cell.faction, g ? h('span', { class: 'cs-badge', title: TEXT.hit(g.size), text: '×' + g.size + (g.has7d ? ' ★' : '') }) : null]),
        h('div', { class: 'cs-now-next', text: TEXT.changesIn + remaining(nx.at - now) + ' · ' + f.dt.format(nx.at) }),
        h('div', { class: 'cs-now-next', text: TEXT.nextUp + nx.faction }),
      ]);
    });
    ui.now.replaceChildren.apply(ui.now, [h('h3', { class: 'cr-subhead', text: TEXT.nowTitle })].concat([h('div', { class: 'cs-now-grid' }, items)]));
  }

  function renderUpcoming() {
    const now = Date.now();
    const f = formatters(tzNow());
    const events = upcomingEvents(now, modeById(prefs.mode), 6);
    const list = events.length
      ? h('ul', { class: 'cs-up-list' }, events.map(function (e) {
        const best = e.groups.reduce(function (m, g) { return Math.max(m, g.size); }, 0);
        const any7 = e.groups.some(function (g) { return g.has7d; });
        return h('li', { class: 'cs-up-item cs-n' + best + (any7 ? ' cs-has7' : '') }, [
          h('div', { class: 'cs-up-what', text: e.groups.map(groupText).join(' · ') }),
          h('div', { class: 'cs-up-when', text: (e.ongoing ? TEXT.ongoing + ', ' + TEXT.until + ' ' + f.dt.format(e.end) : f.dt.format(e.start) + ' → ' + f.dt.format(e.end)) }),
        ]);
      }))
      : h('p', { class: 'cr-note', text: TEXT.upcomingEmpty });
    ui.upcoming.replaceChildren.apply(ui.upcoming, [h('h3', { class: 'cr-subhead', text: TEXT.upcomingTitle }), list]);
  }

  function renderSummary(w) {
    const s = weekSummary(w);
    const L = TEXT.summaryLabels;
    const chips = [['w7', s.w7], ['n3', s.n3], ['n4', s.n4], ['n5', s.n5]].map(function (x) {
      return h('span', { class: 'cs-chip' }, [h('b', { text: String(x[1]) }), ' ' + TEXT.slots + ' · ' + L[x[0]]]);
    });
    ui.summary.replaceChildren.apply(ui.summary, [h('span', { class: 'cs-sum-title', text: TEXT.summaryTitle + ':' })].concat(chips));
  }

  function slotRow(info, hits, f, nowN) {
    const byCell = {};
    hits.forEach(function (g) { g.ids.forEach(function (id) { byCell[id] = g; }); });
    const best = hits.reduce(function (m, g) { return Math.max(m, g.size); }, 0);
    const any7 = hits.some(function (g) { return g.has7d; });
    const isNow = info.n === nowN;
    const tr = h('tr', { class: 'cs-row' + (isNow ? ' cs-now' : ''), 'aria-current': isNow ? 'time' : false });
    tr.appendChild(h('th', { scope: 'row', class: 'cs-slot' }, [
      h('span', { class: 'cs-time', text: f.time.format(info.start) + '–' + f.time.format(info.end) }),
      isNow ? h('span', { class: 'cs-nowtag', text: TEXT.nowTag }) : null,
      best ? h('span', { class: 'cs-tag cs-n' + best, title: TEXT.hit(best), text: '×' + best + (any7 ? ' ★' : '') }) : null,
    ]));
    info.cells.forEach(function (cell) {
      const g = byCell[cell.id];
      tr.appendChild(h('td', {
        class: 'cs-cell' + (g ? ' cs-hit cs-n' + g.size + (g.has7d ? ' cs-has7' : '') : ''),
        'data-label': contractLabel(cell.id),
      }, [
        h('span', { class: 'cs-val' }, [
          cell.faction,
          g ? h('span', { class: 'cs-badge', title: TEXT.hit(g.size), text: '×' + g.size + (g.has7d ? ' ★' : '') }) : null,
        ]),
      ]));
    });
    return tr;
  }

  function dayTable(rows) {
    return h('div', { class: 'cr-tbl-wrap' }, [
      h('table', { class: 'cs-table' }, [
        h('thead', null, [h('tr', null, [h('th', { scope: 'col', text: TEXT.time })].concat(CONTRACTS.map(function (c) {
          return h('th', { scope: 'col', text: c.label });
        })))]),
        h('tbody', null, rows),
      ]),
    ]);
  }

  function renderWeek() {
    const tz = tzNow();
    const f = formatters(tz);
    const mode = modeById(prefs.mode);
    const now = Date.now();
    const nowN = slotIndex(now);
    const w = weekOf(now) + weekOffset;
    const start = weekStartSlot(w);
    const days = [];
    let dayKey = null;
    for (let i = 0; i < WEEK_SLOTS; i++) {
      const info = slotInfo(start + i);
      const hits = hitsOf(info, mode);
      if (prefs.onlyHits && !hits.length) continue;
      const key = f.key.format(info.start);
      if (key !== dayKey) { days.push({ title: cap(f.dayLong.format(info.start)), rows: [] }); dayKey = key; }
      days[days.length - 1].rows.push(slotRow(info, hits, f, nowN));
    }
    renderSummary(w);
    if (!days.length) {
      ui.days.replaceChildren(h('p', { class: 'cr-note', text: TEXT.empty }));
      return;
    }
    ui.days.replaceChildren.apply(ui.days, days.map(function (d) {
      return h('section', { class: 'cs-day' }, [h('h4', { class: 'cs-day-title', text: d.title }), dayTable(d.rows)]);
    }));
  }

  function renderAll() {
    renderResetInfo();
    renderWeekSelect();
    renderNow();
    renderUpcoming();
    renderWeek();
    lastSlot = slotIndex(Date.now());
  }

  function tick() {
    if (!visible || (typeof document !== 'undefined' && document.hidden)) return;
    renderNow();
    const n = slotIndex(Date.now());
    if (n !== lastSlot) { lastSlot = n; renderUpcoming(); renderWeek(); }
  }

  function setWeekOffset(o) {
    weekOffset = Math.max(-WEEKS_BACK, Math.min(WEEKS_FORWARD, o));
    renderWeekSelect();
    renderWeek();
  }

  function legend() {
    const sw = function (n) { return h('span', { class: 'cs-tag cs-n' + n, text: '×' + n }); };
    return h('div', { class: 'cs-legend' }, [
      h('span', { class: 'cs-legend-title', text: TEXT.legendTitle }),
      sw(2), sw(3), sw(4), sw(5),
      h('span', null, [h('span', { class: 'cs-star', text: '★' }), ' ' + TEXT.legendStar]),
      h('span', { class: 'cs-legend-note', text: TEXT.legendNote }),
    ]);
  }

  function mount(container) {
    if (mounted || !container) return;
    mounted = true;
    prefs = loadPrefs();
    weekOffset = 0;

    ui.tz = buildTzSelect();
    ui.mode = h('select', { class: 'cr-select', id: 'cs-mode' }, MODES.map(function (m) {
      return h('option', { value: m.id, text: TEXT.modes[m.id] });
    }));
    ui.mode.value = prefs.mode;
    ui.only = h('input', { type: 'checkbox', id: 'cs-only' });
    ui.only.checked = prefs.onlyHits;
    ui.weekSelect = h('select', { class: 'cr-select', id: 'cs-week' });
    ui.prev = h('button', { type: 'button', class: 'cr-btn', text: TEXT.prev });
    ui.next = h('button', { type: 'button', class: 'cr-btn', text: TEXT.next });
    ui.cur = h('button', { type: 'button', class: 'cr-btn', text: TEXT.current });
    ui.info = h('p', { class: 'cr-note cs-info' });
    ui.now = h('div', { class: 'cs-block' });
    ui.upcoming = h('div', { class: 'cs-block' });
    ui.summary = h('div', { class: 'cs-summary' });
    ui.days = h('div', { class: 'cs-days' });

    ui.prev.addEventListener('click', function () { setWeekOffset(weekOffset - 1); });
    ui.next.addEventListener('click', function () { setWeekOffset(weekOffset + 1); });
    ui.cur.addEventListener('click', function () { setWeekOffset(0); });
    ui.weekSelect.addEventListener('change', function () { setWeekOffset(parseInt(ui.weekSelect.value, 10) || 0); });
    ui.tz.addEventListener('change', function () {
      const v = ui.tz.value;
      if (v !== 'auto' && !tzValid(v)) return;
      prefs.tz = v; savePrefs(prefs); renderAll();
    });
    ui.mode.addEventListener('change', function () { prefs.mode = ui.mode.value; savePrefs(prefs); renderNow(); renderUpcoming(); renderWeek(); });
    ui.only.addEventListener('change', function () { prefs.onlyHits = ui.only.checked; savePrefs(prefs); renderWeek(); });

    container.replaceChildren(
      h('div', { class: 'cs-controls' }, [
        fieldWrap(TEXT.tz, ui.tz, 'cs-tz'),
        fieldWrap(TEXT.highlight, ui.mode, 'cs-mode'),
        h('label', { class: 'cr-check cs-only', for: 'cs-only' }, [ui.only, h('span', { text: TEXT.onlyHits })]),
      ]),
      ui.info,
      ui.now,
      ui.upcoming,
      h('div', { class: 'cs-weekbar' }, [
        h('div', { class: 'cs-weeknav' }, [ui.prev, ui.cur, ui.next]),
        fieldWrap(TEXT.week, ui.weekSelect, 'cs-week'),
      ]),
      ui.summary,
      legend(),
      ui.days,
      h('p', { class: 'cr-note', text: TEXT.disclaimer })
    );
    renderAll();
  }

  function show() {
    if (!mounted) return;
    visible = true;
    tick();
    if (!timer && typeof setInterval !== 'undefined') timer = setInterval(tick, 30000);
  }
  function hide() {
    visible = false;
    if (timer) { clearInterval(timer); timer = null; }
  }

  root.FBSchedule = {
    mount: mount, show: show, hide: hide,
    api: {
      slotIndex: slotIndex, slotStart: slotStart, factionAt: factionAt, slotInfo: slotInfo, weekOf: weekOf,
      weekStartSlot: weekStartSlot, nextChange: nextChange, upcomingEvents: upcomingEvents, weekSummary: weekSummary,
      modes: MODES, rangeLabel: rangeLabel, remaining: remaining, offsetLabel: offsetLabel, ANCHOR: ANCHOR,
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
