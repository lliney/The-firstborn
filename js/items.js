/**
 * Модуль "Всі предмети" (js/items.js)
 * Головна точка входу для функціоналу предметів
 */

(function() {
    'use strict';

    let dataManager = null;
    let uiManager = null;
    let isInitialized = false;

    async function init() {
        if (isInitialized) return;

        // Перевіряємо наявність класів
        if (typeof ItemsDataManager === 'undefined' || typeof ItemsUIManager === 'undefined') {
            console.error('Потрібні модулі не завантажені!');
            return;
        }

        dataManager = new ItemsDataManager();
        uiManager = new ItemsUIManager(dataManager);

        // Ініціалізуємо
        const items = await dataManager.init();
        if (items && items.length > 0) {
            const success = uiManager.init();
            if (success) {
                isInitialized = true;
                console.log('✅ Модуль предметів успішно ініціалізовано');
            } else {
                isInitialized = false;
                console.error('❌ Не вдалося ініціалізувати UI предметів');
            }
        } else {
            isInitialized = false;
            console.error('❌ Не вдалося завантажити дані предметів (ITEMS_SUMMARY.json)');
            const container = document.getElementById('items-container');
            if (container) {
                container.innerHTML = `
                    <div class="col-span-full bg-slate-800 border border-slate-700 rounded-xl p-8 text-center text-slate-400 space-y-3">
                        <p>Не вдалося завантажити предмети</p>
                        <button id="items-retry-btn" class="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm transition cursor-pointer">Спробувати ще раз</button>
                    </div>
                `;
                document.getElementById('items-retry-btn')?.addEventListener('click', () => {
                    isInitialized = false;
                    init();
                });
            }
        }
    }

    // Експортуємо глобальну функцію
    window.initAllItems = init;

    // Автоматична ініціалізація
    document.addEventListener('DOMContentLoaded', () => {
        const itemsTab = document.getElementById('tab-items');
        if (itemsTab && !itemsTab.classList.contains('hidden')) {
            init();
        }
    });
})();
