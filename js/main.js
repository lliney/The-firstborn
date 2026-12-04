/**
 * ==========================================================================
 * Основні функції сайту (js/main.js)
 * Опис: Навігація, перемикання табів, робота з меню.
 * ==========================================================================
 */

// Функція для перемикання між розділами (табами)
function switchTab(tabId) {
    // Приховуємо всі контент-секції
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    
    // Показуємо обрану секцію
    const targetTab = document.getElementById('tab-' + tabId);
    if (targetTab) {
        targetTab.classList.remove('hidden');
    } else {
        console.error('Tab not found:', 'tab-' + tabId);
    }

    // Оновлюємо активний стан кнопок меню
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('text-emerald-400');
        btn.classList.add('text-slate-300');
        if(btn.getAttribute('data-target') === tabId) {
            btn.classList.remove('text-slate-300');
            btn.classList.add('text-emerald-400');
        }
    });

    // Скролимо вгору при перемиканні
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (tabId === 'items' && typeof window.initAllItems === 'function') {
        window.initAllItems();
    }
}

