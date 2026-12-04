/**
 * Модуль відображення та інтерактивності предметів
 * js/modules/items-ui.js
 * Статична розмітка + фільтрація через show/hide
 */

class ItemsUIManager {
    constructor(dataManager) {
        this.dataManager = dataManager;
        this.container = null;
        this.countElement = null;
        this.searchInput = null;
        this.typeFilter = null;
        this.sourceFilter = null;
        this.rarityFilter = null;
        this.allCards = [];
    }

    /**
     * Ініціалізувати UI елементи
     */
    init() {
        this.container = document.getElementById('items-container');
        this.countElement = document.getElementById('items-count');
        this.searchInput = document.getElementById('items-search');
        this.typeFilter = document.getElementById('items-type-filter');
        this.sourceFilter = document.getElementById('items-source-filter');
        this.rarityFilter = document.getElementById('items-rarity-filter');

        if (!this.container) {
            console.error('❌ Контейнер items-container не знайдено');
            return false;
        }

        // Зберігаємо всі картки предметів
        this.allCards = Array.from(this.container.querySelectorAll('.item-card'));
        console.log(`✅ Знайдено ${this.allCards.length} карток предметів`);

        this.attachEventListeners();
        this.populateTypeFilter();
        this.updateCount();
        return true;
    }

    /**
     * Прикріпити обробники подій
     */
    attachEventListeners() {
        if (this.searchInput) {
            this.searchInput.addEventListener('input', () => this.applyFilters());
        }
        if (this.typeFilter) {
            this.typeFilter.addEventListener('change', () => this.applyFilters());
        }
        if (this.sourceFilter) {
            this.sourceFilter.addEventListener('change', () => this.applyFilters());
        }
        if (this.rarityFilter) {
            this.rarityFilter.addEventListener('change', () => this.applyFilters());
        }

        // Додаємо клік по картках
        this.allCards.forEach(card => {
            card.addEventListener('click', () => {
                const name = card.querySelector('.item-card__name')?.textContent;
                this.onItemClick({ name });
            });
        });
    }

    /**
     * Заповнити фільтр типів
     */
    populateTypeFilter() {
        if (!this.typeFilter) return;
        
        // Витягуємо унікальні типи з data-атрибутів
        const types = new Set();
        this.allCards.forEach(card => {
            const type = card.dataset.type;
            if (type) types.add(type);
        });

        Array.from(types).sort().forEach(type => {
            const option = document.createElement('option');
            option.value = type;
            option.textContent = type;
            this.typeFilter.appendChild(option);
        });
    }

    /**
     * Застосувати всі фільтри
     */
    applyFilters() {
        const searchText = this.searchInput?.value.toLowerCase() || '';
        const selectedType = this.typeFilter?.value || '';
        const selectedSource = this.sourceFilter?.value || '';
        const selectedRarity = this.rarityFilter?.value || '';

        let visibleCount = 0;

        this.allCards.forEach(card => {
            let visible = true;

            // Фільтр пошуку
            if (searchText) {
                const name = card.dataset.name || '';
                if (!name.includes(searchText)) {
                    visible = false;
                }
            }

            // Фільтр типу
            if (selectedType && visible) {
                const cardType = card.dataset.type || '';
                if (cardType !== selectedType) {
                    visible = false;
                }
            }

            // Фільтр джерела
            if (selectedSource && visible) {
                const source = card.dataset.source || '';
                const biomes = card.dataset.biomes || '';
                const craftable = card.dataset.craftable === 'true';

                switch (selectedSource) {
                    case 'loot':
                        if (!biomes) visible = false;
                        break;
                    case 'craft':
                        if (!craftable) visible = false;
                        break;
                    case 'both':
                        if (!biomes || !craftable) visible = false;
                        break;
                    case 'ingredient':
                        // Інгредієнт - все, що не лут і не крафт
                        if (biomes || craftable) visible = false;
                        break;
                }
            }

            // Фільтр рідкості
            if (selectedRarity && visible) {
                const rarity = card.dataset.rarity || '';
                if (rarity.toUpperCase() !== selectedRarity.toUpperCase()) {
                    visible = false;
                }
            }

            // Показуємо/ховаємо картку
            card.style.display = visible ? 'flex' : 'none';
            if (visible) visibleCount++;
        });

        this.updateCount(visibleCount);
    }

    /**
     * Оновити лічильник
     */
    updateCount(count) {
        const total = count !== undefined ? count : this.allCards.length;
        if (this.countElement) {
            this.countElement.textContent = `${total} предметів`;
        }
    }

    /**
     * Обробник кліку по предмету
     */
    onItemClick(item) {
        console.log('Клік по предмету:', item);
        // Тут можна додати модальне вікно з детальною інформацією
    }
}

window.ItemsUIManager = ItemsUIManager;
