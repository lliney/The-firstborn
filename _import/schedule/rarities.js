/**
 * Рідкості предметів The Firstborn: 10 рівнів.
 * Джерело: рамки CharacterFrameTierTransparent1–10.png (рівень = номер у назві файлу).
 *
 * Поля рівня:
 *   tier         номер 1–10 (від найзвичайнішого до найрідкіснішого);
 *   id           стабільний ключ латиницею;
 *   color        основний колір для тексту й акцентів (hex);
 *   colorSource  'items': колір уже використовується в даних предметів проєкту (rarityColor);
 *                'frame-sample': приблизно знятий із картинки рамки, замініть на ігровий колір, коли він відомий;
 *   frameColor   типовий колір самої рамки (знято з картинки, приблизно);
 *   frame        шлях до зображення рамки;
 *   colorName    назва кольору (uk, ru, en);
 *   name         ІГРОВА назва рівня рідкості (uk, ru, en). null = невідомо, нічого не вигадуємо.
 *                Для рівнів 1–4 uk-назви взято з уже наявних написів сайту (nameVerified: false);
 *   legacyColors hex-значення, якими цей рівень раніше позначався в даних (для зіставлення старих записів).
 *
 * Підключення: <script src="js/data/rarities.js"></script> (створює window.FB_RARITIES).
 */
(function () {
  'use strict';

  const LIST = [
    { tier: 1,  id: 'white',  color: '#FFFFFF', colorSource: 'items',        frameColor: '#EDEDED', frame: 'img/rarity/frame-1.png',
      colorName: { uk: 'Біла',        ru: 'Белая',      en: 'White' },
      name: { uk: 'Звичайна', ru: null, en: null }, nameVerified: false, legacyColors: ['#FFFFFF'] },
    { tier: 2,  id: 'green',  color: '#03C20D', colorSource: 'items',        frameColor: '#006E00', frame: 'img/rarity/frame-2.png',
      colorName: { uk: 'Зелена',      ru: 'Зелёная',    en: 'Green' },
      name: { uk: 'Незвичайна', ru: null, en: null }, nameVerified: false, legacyColors: ['#03C20D'] },
    { tier: 3,  id: 'blue',   color: '#0080FF', colorSource: 'items',        frameColor: '#0071D4', frame: 'img/rarity/frame-3.png',
      colorName: { uk: 'Синя',        ru: 'Синяя',      en: 'Blue' },
      name: { uk: 'Рідкісна', ru: null, en: null }, nameVerified: false, legacyColors: ['#0080FF'] },
    { tier: 4,  id: 'purple', color: '#9C27B0', colorSource: 'items',        frameColor: '#B305FA', frame: 'img/rarity/frame-4.png',
      colorName: { uk: 'Фіолетова',   ru: 'Фиолетовая', en: 'Purple' },
      name: { uk: 'Епічна', ru: null, en: null }, nameVerified: false, legacyColors: ['#9C27B0'] },
    { tier: 5,  id: 'orange', color: '#FF5405', colorSource: 'frame-sample', frameColor: '#FF5405', frame: 'img/rarity/frame-5.png',
      colorName: { uk: 'Помаранчева', ru: 'Оранжевая',  en: 'Orange' },
      name: { uk: null, ru: null, en: null }, nameVerified: false, legacyColors: [] },
    { tier: 6,  id: 'yellow', color: '#FED204', colorSource: 'frame-sample', frameColor: '#FED204', frame: 'img/rarity/frame-6.png',
      colorName: { uk: 'Жовта',       ru: 'Жёлтая',     en: 'Yellow' },
      name: { uk: null, ru: null, en: null }, nameVerified: false, legacyColors: [] },
    { tier: 7,  id: 'lime',   color: '#6BF704', colorSource: 'frame-sample', frameColor: '#6BF704', frame: 'img/rarity/frame-7.png',
      colorName: { uk: 'Салатова',    ru: 'Салатовая',  en: 'Lime' },
      name: { uk: null, ru: null, en: null }, nameVerified: false, legacyColors: [] },
    { tier: 8,  id: 'cyan',   color: '#00BCD4', colorSource: 'items',        frameColor: '#00FADA', frame: 'img/rarity/frame-8.png',
      colorName: { uk: 'Бірюзова',    ru: 'Бирюзовая',  en: 'Turquoise' },
      name: { uk: null, ru: null, en: null }, nameVerified: false, legacyColors: ['#00BCD4'] },
    { tier: 9,  id: 'pink',   color: '#FE10AB', colorSource: 'frame-sample', frameColor: '#FE10AB', frame: 'img/rarity/frame-9.png',
      colorName: { uk: 'Рожева',      ru: 'Розовая',    en: 'Pink' },
      name: { uk: null, ru: null, en: null }, nameVerified: false, legacyColors: [] },
    { tier: 10, id: 'red',    color: '#FF0000', colorSource: 'items',        frameColor: '#FE0808', frame: 'img/rarity/frame-10.png',
      colorName: { uk: 'Червона',     ru: 'Красная',    en: 'Red' },
      name: { uk: null, ru: null, en: null }, nameVerified: false, legacyColors: ['#FF0000'] },
  ];

  function norm(hex) { return String(hex || '').trim().toUpperCase(); }

  // Рівень за номером (1–10) або undefined.
  function byTier(n) { return LIST.filter(function (r) { return r.tier === Number(n); })[0]; }
  // Рівень за id ('white', 'green', ...).
  function byId(id) { return LIST.filter(function (r) { return r.id === id; })[0]; }
  // Рівень за кольором із даних предметів (rarityColor): збігається з color або з одним із legacyColors.
  function byColor(hex) {
    const h = norm(hex);
    return LIST.filter(function (r) { return norm(r.color) === h || r.legacyColors.some(function (c) { return norm(c) === h; }); })[0];
  }
  // Підпис рівня: ігрова назва, інакше назва кольору; мова з відкатом на українську.
  function label(tier, lang) {
    const r = byTier(tier);
    if (!r) return '';
    const l = lang || 'uk';
    return r.name[l] || r.colorName[l] || r.name.uk || r.colorName.uk;
  }

  window.FB_RARITIES = { list: LIST, byTier: byTier, byId: byId, byColor: byColor, label: label };
})();
