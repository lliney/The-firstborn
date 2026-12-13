/**
 * Вкладка «Контракти»: нагороди (особисті й кланові контракти + калькулятор).
 * Перенесено зі старого сайту (firstborn-wiki.netlify.app).
 *
 * Потребує js/data/contracts-rewards-data.js (підключається ПЕРЕД цим файлом).
 * Будує весь інтерфейс усередині <div id="cr-root">. У глобальний простір додає
 * лише window.FBContracts (чиста функція calculate для перевірок і майбутнього i18n).
 */
(function (root) {
  'use strict';

  const DATA = root.FB_CONTRACTS_DATA;
  if (!DATA) {
    if (typeof console !== 'undefined') console.error('contracts: немає FB_CONTRACTS_DATA (підключіть contracts-rewards-data.js перед contracts.js)');
    return;
  }

  const ICONS = DATA.icons;
  const ORDER = DATA.order;
  const LABEL = DATA.labels;
  const SHORT = DATA.short;
  const CONTRACTS = DATA.contracts;
  const STORAGE_KEY = 'fb-contracts-calc-v1';
  const NONE = 'none';

  // Усі тексти інтерфейсу в одному місці (основа для майбутнього i18n, крок 8).
  const TEXT = {
    subnav: { personal: 'Особисті контракти', clan: 'Кланові контракти', calc: 'Калькулятор нагород', schedule: 'Розклад контрактів' },
    subnavLabel: 'Розділи нагород контрактів',
    durationLabel: 'Тривалість контракту',
    planksTitle: 'Планки',
    ratingTitle: 'Рейтинг за місце',
    threshold: 'поріг рейтингу — ',
    plankHead: 'Планка',
    placeHead: 'Місце',
    sum: 'Сума',
    calcIntro: ['Обери своє ', 'зайняте місце', ' в рейтингу для кожного контракту та познач, чи закриті ', 'всі планки', '. Розрахунок за добу й за тиждень оновлюється одразу.'],
    reset: '↺ Скинути (не брав участь)',
    personalTitle: 'Особисті контракти',
    clanTitle: 'Кланові контракти',
    groupPersonal: 'Особисті',
    groupClan: 'Кланові',
    allPlanks: 'Усі планки закриті',
    placeLabel: 'Зайняте місце в рейтингу',
    noParticipation: '— не брав участь —',
    perCycle: '× 1 цикл: ',
    noRewards: 'Без нагород за цей цикл',
    dayTitle: 'Разом за добу',
    dayNote: '7‑денні контракти не входять у добовий підсумок — їх не можна завершити швидше ніж за тиждень.',
    weekTitle: '🏆 Разом за тиждень',
    perDay: '×/добу',
    perWeek: '×/тиждень',
    oncePerWeek: '1×/тиждень',
  };

  // ---------- Допоміжні ----------
  const numberFormat = (typeof Intl !== 'undefined') ? new Intl.NumberFormat('uk-UA') : null;
  function fmt(n) {
    if (!n) return '0';
    return numberFormat ? numberFormat.format(n) : String(n);
  }

  function placeLabel(p) {
    if (p === '1') return '1-е місце';
    if (p === '2') return '2-е місце';
    if (p === '3') return '3-є місце';
    return p + '-і місця';
  }

  function emptyTotals() {
    const t = {};
    ORDER.forEach(function (k) { t[k] = 0; });
    return t;
  }

  function addInto(target, source, mult) {
    ORDER.forEach(function (k) {
      if (source[k]) target[k] += source[k] * mult;
    });
  }

  /**
   * Чиста функція розрахунку.
   * state: { [id контракту]: { planks: boolean, place: 'none' | '1' | '4-5' | ... } }
   * Повертає { day, week, perContract } — суми за добу, за тиждень і за один цикл кожного контракту.
   */
  function calculate(state) {
    const day = emptyTotals();
    const week = emptyTotals();
    const perContract = {};
    CONTRACTS.forEach(function (c) {
      const s = (state && state[c.id]) || { planks: false, place: NONE };
      const per = emptyTotals();
      if (s.planks) addInto(per, c.planks, 1);
      if (s.place !== NONE && c.rating[s.place]) addInto(per, c.rating[s.place], 1);
      if (c.cyclesDay > 0) addInto(day, per, c.cyclesDay);
      addInto(week, per, c.cyclesWeek);
      perContract[c.id] = per;
    });
    return { day: day, week: week, perContract: perContract };
  }

  // Створення DOM без innerHTML: текст завжди вставляється як текст.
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

  function icon(key) {
    return h('img', {
      class: 'cr-icon', src: ICONS[key], alt: '', width: '24', height: '24',
      loading: 'lazy', decoding: 'async',
    });
  }

  // ---------- Збереження вибору (не обов'язкове, помилки ігноруються) ----------
  function defaultState() {
    const s = {};
    CONTRACTS.forEach(function (c) { s[c.id] = { planks: false, place: NONE }; });
    return s;
  }

  function loadState() {
    const s = defaultState();
    try {
      const raw = root.localStorage.getItem(STORAGE_KEY);
      if (!raw) return s;
      const saved = JSON.parse(raw);
      CONTRACTS.forEach(function (c) {
        const v = saved && saved[c.id];
        if (!v) return;
        s[c.id].planks = v.planks === true;
        s[c.id].place = (v.place === NONE || c.places.indexOf(v.place) !== -1) ? v.place : NONE;
      });
    } catch (e) { /* сховище недоступне або пошкоджене: працюємо зі значеннями за замовчуванням */ }
    return s;
  }

  function saveState(s) {
    try { root.localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) { /* ігноруємо */ }
  }

  // ---------- Таблиці ----------
  function keysUsedInRating(c) {
    const used = {};
    Object.keys(c.rating).forEach(function (p) {
      ORDER.forEach(function (k) { if (c.rating[p][k]) used[k] = true; });
    });
    return ORDER.filter(function (k) { return used[k]; });
  }

  function cell(k, value) {
    return h('td', { class: 'cr-num' }, [
      h('span', { class: 'cr-mobile-label' }, [icon(k), LABEL[k]]),
      h('span', { class: 'cr-cell-value', text: value ? fmt(value) : '—' }),
    ]);
  }

  function headCell(k) {
    return h('th', { class: 'cr-th', scope: 'col' }, [
      h('span', { class: 'cr-th-stack' }, [icon(k), h('small', { text: SHORT[k] })]),
    ]);
  }

  function table(firstHead, keys, bodyRows) {
    return h('div', { class: 'cr-tbl-wrap' }, [
      h('table', { class: 'cr-table' }, [
        h('thead', null, [h('tr', null, [h('th', { scope: 'col', text: firstHead })].concat(keys.map(headCell)))]),
        h('tbody', null, bodyRows),
      ]),
    ]);
  }

  function planksTable(c) {
    const keys = ['contracts', 'shard', 'silver'].filter(function (k) { return c.planks[k] !== undefined; });
    const rows = c.planksSteps.map(function (step, i) {
      return h('tr', null, [h('td', { class: 'cr-rank', text: String(i + 1) })].concat(keys.map(function (k) { return cell(k, step[k]); })));
    });
    rows.push(h('tr', { class: 'cr-sum' }, [h('td', { text: TEXT.sum })].concat(keys.map(function (k) { return cell(k, c.planks[k]); }))));
    return table(TEXT.plankHead, keys, rows);
  }

  function ratingTable(c) {
    const keys = keysUsedInRating(c);
    const rows = c.places.map(function (p) {
      const row = c.rating[p] || {};
      return h('tr', null, [h('td', { class: 'cr-rank', text: placeLabel(p) })].concat(keys.map(function (k) { return cell(k, row[k]); })));
    });
    return table(TEXT.placeHead, keys, rows);
  }

  function card(title, meta, body) {
    return h('div', { class: 'cr-card' }, [
      h('div', { class: 'cr-card-head' }, [h('h4', { text: title }), meta ? h('span', { class: 'cr-meta', text: meta }) : null]),
      body,
    ]);
  }

  // Набір кнопок-перемикачів: показує одну панель, ховає інші.
  function toggleGroup(buttons, panels, onChange) {
    function select(index) {
      buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', i === index ? 'true' : 'false'); });
      panels.forEach(function (p, i) { p.hidden = i !== index; });
      if (onChange) onChange(index);
    }
    buttons.forEach(function (b, i) { b.addEventListener('click', function () { select(i); }); });
    select(0);
  }

  function durationSection(group) {
    const list = CONTRACTS.filter(function (c) { return c.group === group; });
    const tabs = h('div', { class: 'cr-tabs', role: 'group', 'aria-label': TEXT.durationLabel });
    const panels = [];
    const buttons = list.map(function (c) {
      const b = h('button', { type: 'button', class: 'cr-tab', 'aria-pressed': 'false', text: c.name });
      tabs.appendChild(b);
      const p = h('div', { class: 'cr-dur-panel' }, [
        card(TEXT.planksTitle, TEXT.threshold + c.threshold, planksTable(c)),
        card(TEXT.ratingTitle, null, ratingTable(c)),
      ]);
      panels.push(p);
      return b;
    });
    toggleGroup(buttons, panels);
    return h('div', { class: 'cr-panel' }, [tabs].concat(panels));
  }

  // ---------- Калькулятор ----------
  function totalsGrid() {
    return h('div', { class: 'cr-gt-grid', 'aria-live': 'polite' });
  }

  function renderTotals(mount, totals) {
    mount.replaceChildren.apply(mount, ORDER.map(function (k) {
      return h('div', { class: 'cr-gt-item' }, [
        h('div', { class: 'cr-gt-lbl' }, [icon(k), h('span', { text: LABEL[k] })]),
        h('div', { class: 'cr-gt-val', text: fmt(totals[k]) }),
      ]);
    }));
  }

  function calcCard(c, state, onChange) {
    const cyclesLabel = c.cyclesDay > 0
      ? c.cyclesDay + TEXT.perDay + ' · ' + c.cyclesWeek + TEXT.perWeek
      : TEXT.oncePerWeek;
    const groupLabel = c.group === 'personal' ? TEXT.groupPersonal : TEXT.groupClan;

    const checkbox = h('input', { type: 'checkbox', id: 'cr-planks-' + c.id });
    checkbox.checked = state[c.id].planks;

    const select = h('select', { id: 'cr-place-' + c.id, class: 'cr-select' },
      [h('option', { value: NONE, text: TEXT.noParticipation })]
        .concat(c.places.map(function (p) { return h('option', { value: p, text: placeLabel(p) }); })));
    select.value = state[c.id].place;

    const preview = h('div', { class: 'cr-preview' });

    function sync() { onChange(c.id, checkbox.checked, select.value); }
    checkbox.addEventListener('change', sync);
    select.addEventListener('change', sync);

    const el = h('div', { class: 'cr-calc-card' }, [
      h('div', { class: 'cr-ph' }, [h('span', { class: 'cr-ph-name', text: groupLabel + ' · ' + c.name }), h('span', { class: 'cr-ph-cycles', text: cyclesLabel })]),
      h('label', { class: 'cr-check', for: 'cr-planks-' + c.id }, [checkbox, h('span', { text: TEXT.allPlanks })]),
      h('div', { class: 'cr-field' }, [h('label', { class: 'cr-field-lbl', for: 'cr-place-' + c.id, text: TEXT.placeLabel }), select]),
      preview,
    ]);
    return { el: el, checkbox: checkbox, select: select, preview: preview };
  }

  function calcSection() {
    const state = loadState();
    const cards = {};

    const dayMount = totalsGrid();
    const weekMount = totalsGrid();

    function refresh() {
      const result = calculate(state);
      CONTRACTS.forEach(function (c) {
        const per = result.perContract[c.id];
        const parts = ORDER.filter(function (k) { return per[k] > 0; }).map(function (k) {
          return h('span', null, [icon(k), TEXT.perCycle, h('b', { text: fmt(per[k]) })]);
        });
        const preview = cards[c.id].preview;
        preview.replaceChildren.apply(preview, parts.length ? parts : [h('span', { text: TEXT.noRewards })]);
      });
      renderTotals(dayMount, result.day);
      renderTotals(weekMount, result.week);
    }

    function onChange(id, planks, place) {
      state[id] = { planks: planks, place: place };
      saveState(state);
      refresh();
    }

    const personalGrid = h('div', { class: 'cr-calc-grid' });
    const clanGrid = h('div', { class: 'cr-calc-grid' });
    CONTRACTS.forEach(function (c) {
      cards[c.id] = calcCard(c, state, onChange);
      (c.group === 'personal' ? personalGrid : clanGrid).appendChild(cards[c.id].el);
    });

    const resetBtn = h('button', { type: 'button', class: 'cr-btn cr-btn--ghost', text: TEXT.reset });
    resetBtn.addEventListener('click', function () {
      CONTRACTS.forEach(function (c) {
        state[c.id] = { planks: false, place: NONE };
        cards[c.id].checkbox.checked = false;
        cards[c.id].select.value = NONE;
      });
      saveState(state);
      refresh();
    });

    const intro = TEXT.calcIntro;
    const panel = h('div', { class: 'cr-panel' }, [
      h('div', { class: 'cr-assumption' }, [
        intro[0], h('b', { text: intro[1] }), intro[2], h('b', { text: intro[3] }), intro[4],
      ]),
      h('div', { class: 'cr-toolbar' }, [resetBtn]),
      h('h3', { class: 'cr-subhead', text: TEXT.personalTitle }),
      personalGrid,
      h('h3', { class: 'cr-subhead', text: TEXT.clanTitle }),
      clanGrid,
      h('div', { class: 'cr-grand' }, [
        h('h3', { text: TEXT.dayTitle }),
        dayMount,
        h('p', { class: 'cr-note', text: TEXT.dayNote }),
      ]),
      h('div', { class: 'cr-grand' }, [h('h3', { text: TEXT.weekTitle }), weekMount]),
    ]);
    refresh();
    return panel;
  }

  // ---------- Збирання сторінки ----------
  function init() {
    const mount = document.getElementById('cr-root');
    if (!mount || mount.getAttribute('data-ready') === '1') return;
    mount.setAttribute('data-ready', '1');

    const legend = h('div', { class: 'cr-legend' }, ORDER.map(function (k) {
      return h('span', null, [icon(k), LABEL[k]]);
    }));

    // Четверта вкладка (розклад) підключається, лише якщо завантажено js/contracts-schedule.js.
    const schedule = root.FBSchedule || null;
    const names = ['personal', 'clan', 'calc'].concat(schedule ? ['schedule'] : []);
    const buttons = names.map(function (n) {
      return h('button', { type: 'button', class: 'cr-btn', 'aria-pressed': 'false', text: TEXT.subnav[n] });
    });
    const subnav = h('div', { class: 'cr-subnav', role: 'group', 'aria-label': TEXT.subnavLabel }, buttons);
    const panels = [durationSection('personal'), durationSection('clan'), calcSection()];
    let schedulePanel = null;
    if (schedule) {
      schedulePanel = h('div', { class: 'cr-panel cs-panel' });
      panels.push(schedulePanel);
    }
    toggleGroup(buttons, panels, function (i) {
      const isSchedule = names[i] === 'schedule';
      legend.hidden = isSchedule; // легенда іконок нагород не потрібна на розкладі
      if (!schedule) return;
      if (isSchedule) { schedule.mount(schedulePanel); schedule.show(); } else { schedule.hide(); }
    });

    mount.replaceChildren.apply(mount, [legend, subnav].concat(panels));
  }

  root.FBContracts = { calculate: calculate, init: init, data: DATA };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
