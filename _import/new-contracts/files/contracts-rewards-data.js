/**
 * Дані нагород контрактів (вкладка «Контракти»).
 * Редагуйте значення прямо тут: логіка й вигляд беруть усе з цього об'єкта.
 *
 * Поля контракту:
 *   id, group ('personal' | 'clan'), name, threshold (поріг рейтингу),
 *   cyclesDay  — скільки циклів за добу (0 = не входить у добовий підсумок),
 *   cyclesWeek — скільки циклів за тиждень,
 *   planks     — сумарна нагорода за всі планки, planksSteps — по кроках,
 *   places     — місця, які показуються, rating — нагороди за місце.
 * Ключі нагород: contracts, shard, silver, heroshard, chest, sphere.
 *
 * Завантажується ПЕРЕД js/contracts.js. Джерело даних: старий сайт firstborn-wiki.netlify.app.
 */
(function () {
  'use strict';

  const PLACES_STD = ['1', '2', '3', '4-5', '6-10', '11-25', '26-50', '51-75', '76-100', '101-150', '151-200', '201-300'];
  const PLACES_CLAN24 = ['1', '2', '3', '4-5', '6-10', '11-25', '26-50', '51-75', '76-100'];

  window.FB_CONTRACTS_DATA = {
    // Шляхи відносні до кореня сайту.
    icons: {
      contracts: 'img/res/moneta-kontraktov.png',
      shard: 'img/res/universalnye-oskolki.png',
      silver: 'img/res/serebro-1.png',
      heroshard: 'img/res/shards.png',
      chest: 'img/res/sunduk-razvitiya.png',
      sphere: 'img/res/firstborn_sphere.png',
    },
    order: ['contracts', 'shard', 'silver', 'heroshard', 'chest', 'sphere'],
    labels: {
      contracts: 'Монета контрактів',
      shard: 'Універсальний осколок',
      silver: 'Срібна монета',
      heroshard: 'Осколки героя',
      chest: 'Ящик розвитку',
      sphere: 'Сфера перших',
    },
    short: {
      contracts: 'Контракти',
      shard: 'Осколок',
      silver: 'Срібло',
      heroshard: 'Осколки героя',
      chest: 'Ящик',
      sphere: 'Сфера',
    },
    contracts: [
      {
        id: 'p4', group: 'personal', name: '4 години', threshold: '2K очок', cyclesDay: 6, cyclesWeek: 42,
        planks: { contracts: 10, shard: 6, silver: 150 },
        planksSteps: [
          { contracts: 3, shard: 3, silver: 50 },
          { contracts: 2, shard: 2, silver: 40 },
          { contracts: 2, shard: 1, silver: 30 },
          { contracts: 2, shard: null, silver: 20 },
          { contracts: 1, shard: null, silver: 10 },
        ],
        places: PLACES_STD,
        rating: {
          '1': { contracts: 90, silver: 4000, heroshard: 90, chest: 20 },
          '2': { contracts: 80, silver: 3000, heroshard: 80, chest: 15 },
          '3': { contracts: 75, silver: 2500, heroshard: 75, chest: 10 },
          '4-5': { contracts: 65, silver: 2000, heroshard: 65, chest: 9 },
          '6-10': { contracts: 50, silver: 1500, heroshard: 50, chest: 7 },
          '11-25': { contracts: 45, silver: 1000, heroshard: 45, chest: 5 },
          '26-50': { contracts: 40, silver: 500, heroshard: 40, chest: 4 },
          '51-75': { contracts: 30, silver: 400, heroshard: 30, chest: 3 },
          '76-100': { contracts: 25, silver: 350, heroshard: 25, chest: 2 },
          '101-150': { contracts: 20, silver: 300, heroshard: 20, chest: 2 },
          '151-200': { contracts: 18, silver: 250, heroshard: 18, chest: 1 },
          '201-300': { contracts: 15, silver: 200, heroshard: 15, chest: 1 },
        },
      },
      {
        id: 'p8', group: 'personal', name: '8 годин', threshold: '4K очок', cyclesDay: 3, cyclesWeek: 21,
        planks: { contracts: 20, shard: 10, silver: 300 },
        planksSteps: [
          { contracts: 6, shard: 4, silver: 100 },
          { contracts: 5, shard: 3, silver: 80 },
          { contracts: 4, shard: 2, silver: 60 },
          { contracts: 3, shard: 1, silver: 40 },
          { contracts: 2, shard: null, silver: 20 },
        ],
        places: PLACES_STD,
        rating: {
          '1': { contracts: 175, silver: 8000, heroshard: 175, chest: 35 },
          '2': { contracts: 150, silver: 6000, heroshard: 150, chest: 25 },
          '3': { contracts: 125, silver: 5000, heroshard: 125, chest: 20 },
          '4-5': { contracts: 100, silver: 4000, heroshard: 100, chest: 18 },
          '6-10': { contracts: 90, silver: 3000, heroshard: 90, chest: 15 },
          '11-25': { contracts: 75, silver: 2000, heroshard: 75, chest: 10 },
          '26-50': { contracts: 60, silver: 1000, heroshard: 60, chest: 8 },
          '51-75': { contracts: 50, silver: 800, heroshard: 50, chest: 6 },
          '76-100': { contracts: 45, silver: 700, heroshard: 45, chest: 5 },
          '101-150': { contracts: 40, silver: 600, heroshard: 40, chest: 4 },
          '151-200': { contracts: 30, silver: 500, heroshard: 30, chest: 3 },
          '201-300': { contracts: 25, silver: 400, heroshard: 25, chest: 2 },
        },
      },
      {
        id: 'p12', group: 'personal', name: '12 годин', threshold: '6K очок', cyclesDay: 2, cyclesWeek: 14,
        planks: { contracts: 30, shard: 15, silver: 450 },
        planksSteps: [
          { contracts: 7, shard: 5, silver: 150 },
          { contracts: 7, shard: 4, silver: 120 },
          { contracts: 6, shard: 3, silver: 90 },
          { contracts: 5, shard: 2, silver: 60 },
          { contracts: 5, shard: 1, silver: 30 },
        ],
        places: PLACES_STD,
        rating: {
          '1': { contracts: 250, silver: 12000, heroshard: 250, chest: 50 },
          '2': { contracts: 225, silver: 9000, heroshard: 225, chest: 35 },
          '3': { contracts: 200, silver: 7500, heroshard: 200, chest: 30 },
          '4-5': { contracts: 175, silver: 6000, heroshard: 175, chest: 25 },
          '6-10': { contracts: 150, silver: 4500, heroshard: 150, chest: 20 },
          '11-25': { contracts: 125, silver: 3000, heroshard: 125, chest: 15 },
          '26-50': { contracts: 100, silver: 1500, heroshard: 100, chest: 10 },
          '51-75': { contracts: 90, silver: 1200, heroshard: 90, chest: 9 },
          '76-100': { contracts: 75, silver: 1000, heroshard: 75, chest: 7 },
          '101-150': { contracts: 60, silver: 900, heroshard: 60, chest: 6 },
          '151-200': { contracts: 50, silver: 750, heroshard: 50, chest: 5 },
          '201-300': { contracts: 40, silver: 600, heroshard: 40, chest: 4 },
        },
      },
      {
        id: 'p24', group: 'personal', name: '24 години', threshold: '12K очок', cyclesDay: 1, cyclesWeek: 7,
        planks: { contracts: 60, shard: 20, silver: 900 },
        planksSteps: [
          { contracts: 14, shard: 6, silver: 300 },
          { contracts: 14, shard: 5, silver: 240 },
          { contracts: 12, shard: 4, silver: 180 },
          { contracts: 10, shard: 3, silver: 120 },
          { contracts: 10, shard: 2, silver: 60 },
        ],
        places: PLACES_STD,
        rating: {
          '1': { contracts: 500, silver: 25000, heroshard: 500, chest: 100 },
          '2': { contracts: 450, silver: 18000, heroshard: 450, chest: 70 },
          '3': { contracts: 400, silver: 15000, heroshard: 400, chest: 55 },
          '4-5': { contracts: 350, silver: 12000, heroshard: 350, chest: 45 },
          '6-10': { contracts: 300, silver: 9500, heroshard: 300, chest: 35 },
          '11-25': { contracts: 250, silver: 6500, heroshard: 250, chest: 30 },
          '26-50': { contracts: 200, silver: 3500, heroshard: 200, chest: 20 },
          '51-75': { contracts: 175, silver: 3000, heroshard: 175, chest: 18 },
          '76-100': { contracts: 150, silver: 2000, heroshard: 150, chest: 15 },
          '101-150': { contracts: 125, silver: 1800, heroshard: 125, chest: 12 },
          '151-200': { contracts: 100, silver: 1500, heroshard: 100, chest: 10 },
          '201-300': { contracts: 90, silver: 1200, heroshard: 90, chest: 7 },
        },
      },
      {
        id: 'p7d', group: 'personal', name: '7 днів', threshold: '84K очок', cyclesDay: 0, cyclesWeek: 1,
        planks: { contracts: 500, shard: 40, silver: 6300 },
        planksSteps: [
          { contracts: 200, shard: 15, silver: 2100 },
          { contracts: 150, shard: 10, silver: 1700 },
          { contracts: 75, shard: 7, silver: 1200 },
          { contracts: 50, shard: 5, silver: 900 },
          { contracts: 25, shard: 3, silver: 400 },
        ],
        places: PLACES_STD,
        rating: {
          '1': { contracts: 3500, shard: 200, silver: 170000, heroshard: 3500, chest: 700, sphere: 900 },
          '2': { contracts: 3300, shard: 175, silver: 130000, heroshard: 3300, chest: 500, sphere: 750 },
          '3': { contracts: 3000, shard: 150, silver: 100000, heroshard: 3000, chest: 400, sphere: 650 },
          '4-5': { contracts: 2500, shard: 140, silver: 85000, heroshard: 2500, chest: 300, sphere: 550 },
          '6-10': { contracts: 2000, shard: 130, silver: 65000, heroshard: 2000, chest: 250, sphere: 450 },
          '11-25': { contracts: 1800, shard: 100, silver: 45000, heroshard: 1800, chest: 200, sphere: 350 },
          '26-50': { contracts: 1500, shard: 75, silver: 25000, heroshard: 1500, chest: 150, sphere: 250 },
          '51-75': { contracts: 1300, shard: 50, silver: 20000, heroshard: 1300, chest: 125, sphere: 200 },
          '76-100': { contracts: 1200, shard: 40, silver: 15000, heroshard: 1200, chest: 100, sphere: 150 },
          '101-150': { contracts: 1000, shard: 30, silver: 13000, heroshard: 1000, chest: 80, sphere: 100 },
          '151-200': { contracts: 900, shard: 25, silver: 10000, heroshard: 900, chest: 60, sphere: 80 },
          '201-300': { contracts: 800, shard: 22, silver: 8000, heroshard: 800, chest: 50, sphere: 50 },
        },
      },
      {
        id: 'c24', group: 'clan', name: '24 години', threshold: '600K очок', cyclesDay: 1, cyclesWeek: 7,
        planks: { contracts: 10, shard: 6, silver: 150 },
        planksSteps: [
          { contracts: 3, shard: 3, silver: 50 },
          { contracts: 2, shard: 2, silver: 40 },
          { contracts: 2, shard: 1, silver: 30 },
          { contracts: 2, shard: null, silver: 20 },
          { contracts: 1, shard: null, silver: 10 },
        ],
        places: PLACES_CLAN24,
        rating: {
          '1': { contracts: 90, silver: 4000, chest: 20 },
          '2': { contracts: 80, silver: 3000, chest: 15 },
          '3': { contracts: 75, silver: 2500, chest: 10 },
          '4-5': { contracts: 65, silver: 2000, chest: 9 },
          '6-10': { contracts: 50, silver: 1500, chest: 7 },
          '11-25': { contracts: 45, silver: 1000, chest: 5 },
          '26-50': { contracts: 40, silver: 500, chest: 4 },
          '51-75': { contracts: 30, silver: 400, chest: 3 },
          '76-100': { contracts: 25, silver: 350, chest: 2 },
        },
      },
      {
        id: 'c7d', group: 'clan', name: '7 днів', threshold: '6M очок', cyclesDay: 0, cyclesWeek: 1,
        planks: { contracts: 60, shard: 20, silver: 900 },
        planksSteps: [
          { contracts: 14, shard: 6, silver: 300 },
          { contracts: 14, shard: 5, silver: 240 },
          { contracts: 12, shard: 4, silver: 180 },
          { contracts: 10, shard: 3, silver: 120 },
          { contracts: 10, shard: 2, silver: 60 },
        ],
        places: PLACES_CLAN24,
        rating: {
          '1': { contracts: 500, shard: 30, silver: 25000, chest: 100 },
          '2': { contracts: 450, shard: 25, silver: 18000, chest: 70 },
          '3': { contracts: 400, shard: 22, silver: 15000, chest: 55 },
          '4-5': { contracts: 350, shard: 20, silver: 12000, chest: 45 },
          '6-10': { contracts: 300, shard: 18, silver: 9500, chest: 35 },
          '11-25': { contracts: 250, shard: 15, silver: 6500, chest: 30 },
          '26-50': { contracts: 200, shard: 13, silver: 3500, chest: 20 },
          '51-75': { contracts: 175, shard: 8, silver: 3000, chest: 18 },
          '76-100': { contracts: 150, shard: 5, silver: 2000, chest: 15 },
        },
      },
    ],
  };
})();
