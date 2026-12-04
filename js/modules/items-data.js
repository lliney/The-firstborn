/**
 * Модуль завантаження та обробки даних предметів
 * js/modules/items-data.js
 */

class ItemsDataManager {
    constructor() {
        this.items = [];
        this.allItems = [];
        this.isLoaded = false;
    }

    /**
     * Завантажити дані з ITEMS_SUMMARY.json
     */
    async init() {
        if (this.isLoaded) return this.allItems;

        try {
            const response = await fetch('ITEMS_SUMMARY.json');
            if (!response.ok) {
                console.error(`❌ HTTP error! status: ${response.status} for URL: ITEMS_SUMMARY.json`);
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.allItems = await response.json();
            this.items = [...this.allItems];
            this.isLoaded = true;
            
            console.log(`✅ Завантажено ${this.allItems.length} предметів`);
            return this.allItems;
        } catch (error) {
            console.error('❌ Помилка завантаження даних предметів (ITEMS_SUMMARY.json):', error);
            return [];
        }
    }

    /**
     * Отримати всі предмети
     */
    getAll() {
        return this.items;
    }

    /**
     * Отримати унікальні типи предметів
     */
    getUniqueTypes() {
        const types = new Set(this.allItems.map(item => {
            const t = item.type;
            return t ? t.replace(/^\*+\s*/, '').trim() : 'Предмет';
        }));
        return Array.from(types).sort();
    }

    /**
     * Отримати унікальні кольори рідкості
     */
    getUniqueRarities() {
        const rarities = new Set(this.allItems.map(item => item.rarityColor));
        return Array.from(rarities);
    }

    /**
     * Фільтрувати предмети за критеріями
     */
    filter(criteria = {}) {
        const { search = '', type = '', source = '', rarity = '' } = criteria;

        this.items = this.allItems.filter(item => {
            // Фільтр пошуку
            if (search && !item.name.toLowerCase().includes(search.toLowerCase())) {
                return false;
            }

            // Фільтр типу
            if (type && item.type) {
                const typeClean = item.type.replace(/^\*+\s*/, '').trim();
                if (typeClean !== type) {
                    return false;
                }
            }

            // Фільтр джерела
            if (source) {
                const dropped = item.sources && item.sources.droppedInBiomes ? item.sources.droppedInBiomes : [];
                const crafted = item.sources && item.sources.craftedInRecipes ? item.sources.craftedInRecipes : [];
                const hasBiomes = dropped.length > 0;
                const isCraftable = crafted.length > 0;

                switch (source) {
                    case 'loot':
                        if (!hasBiomes) return false;
                        break;
                    case 'craft':
                        if (!isCraftable) return false;
                        break;
                    case 'both':
                        if (!hasBiomes || !isCraftable) return false;
                        break;
                    case 'ingredient':
                        if (hasBiomes || isCraftable) return false;
                        break;
                }
            }

            // Фільтр рідкості
            if (rarity && item.rarityColor) {
                if (item.rarityColor.toUpperCase() !== rarity.toUpperCase()) {
                    return false;
                }
            }

            return true;
        });

        return this.items;
    }

    /**
     * Сортувати предмети
     */
    sort(field = 'rarity', direction = 'desc') {
        // Нормалізація кольору до верхнього регістру
        const normalizeColor = (color) => {
            return color ? color.toUpperCase() : '#FFFFFF';
        };

        const rarityWeights = {
            '#FF0000': 10, // Червона
            '#FF007F': 9,  // Рожева
            '#00BCD4': 8,  // Бірюзова
            '#76FF03': 7,  // Салатова
            '#FFD700': 6,  // Жовта
            '#FF8000': 5,  // Помаранчева
            '#9C27B0': 4,  // Фіолетова
            '#0080FF': 3,  // Блакитна
            '#03C20D': 2,  // Зелена
            '#FFFFFF': 1   // Біла
        };

        this.items.sort((a, b) => {
            if (field === 'rarity') {
                const colorA = normalizeColor(a.rarityColor);
                const colorB = normalizeColor(b.rarityColor);
                const weightA = rarityWeights[colorA] || 0;
                const weightB = rarityWeights[colorB] || 0;
                const diff = direction === 'desc' ? weightB - weightA : weightA - weightB;
                return diff !== 0 ? diff : a.name.localeCompare(b.name);
            }

            if (field === 'name') {
                return direction === 'asc' ? 
                    a.name.localeCompare(b.name) : 
                    b.name.localeCompare(a.name);
            }

            return 0;
        });

        return this.items;
    }
}

// Експорт для використання в інших модулях
window.ItemsDataManager = ItemsDataManager;
