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
        const success = await dataManager.init();
        if (success) {
            uiManager.init();
            isInitialized = true;
            console.log('✅ Модуль предметів успішно ініціалізовано');
        } else {
            console.error('❌ Не вдалося ініціалізувати модуль предметів');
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
