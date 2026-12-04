/**
 * Модуль завантаження та обробки даних предметів
 * js/modules/items-data.js
 */

function cleanType(type) {
    if (!type) return 'Предмет';
    const t = type.replace(/^\*+\s*/, '').trim();
    const aliases = (window.FIRSTBORN_CONFIG && window.FIRSTBORN_CONFIG.TYPE_ALIASES) || {};
    return aliases[t] || t || 'Предмет';
}

function getItemSourceId(item) {
    const dropped = item.sources && item.sources.droppedInBiomes ? item.sources.droppedInBiomes : [];
    const crafted = item.sources && item.sources.craftedInRecipes ? item.sources.craftedInRecipes : [];
    const used = item.sources && item.sources.usedInRecipes ? item.sources.usedInRecipes : [];
    const hasBiomes = dropped.length > 0;
    const isCraftable = crafted.length > 0;

    if (hasBiomes && isCraftable) return 'both';
    if (hasBiomes) return 'loot';
    if (isCraftable) return 'craft';
    if (used.length > 0) return 'ingredient';
    return 'none';
}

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
        const types = new Set(this.allItems.map(item => cleanType(item.type)));
        return Array.from(types).sort((a, b) => a.localeCompare(b));
    }

    /**
     * Отримати унікальні кольори рідкості в порядку констант
     */
    getUniqueRarities() {
        const configRarities = (window.FIRSTBORN_CONFIG && window.FIRSTBORN_CONFIG.RARITIES) || [];
        const presentRarities = new Set(this.allItems.map(item => item.rarityColor ? item.rarityColor.toUpperCase() : ''));
        return configRarities
            .filter(r => presentRarities.has(r.hex.toUpperCase()))
            .sort((a, b) => a.order - b.order)
            .map(r => r.hex);
    }

    /**
     * Отримати унікальні джерела в порядку констант
     */
    getUniqueSources() {
        const configSources = (window.FIRSTBORN_CONFIG && window.FIRSTBORN_CONFIG.SOURCES) || [];
        const presentSources = new Set(this.allItems.map(item => getItemSourceId(item)));
        return configSources
            .filter(s => presentSources.has(s.id))
            .sort((a, b) => a.order - b.order)
            .map(s => s.id);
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
                const typeClean = cleanType(item.type);
                if (typeClean !== type) {
                    return false;
                }
            }

            // Фільтр джерела
            if (source) {
                const itemSource = getItemSourceId(item);
                if (itemSource !== source) {
                    return false;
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
window.cleanType = cleanType;
window.getItemSourceId = getItemSourceId;

