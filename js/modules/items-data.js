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
            this.sort('rarity', 'desc');
            this.allItems = [...this.items];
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
        const fb = window.FB_RARITIES;
        if (!fb || !fb.list) return [];
        return fb.list.map(r => String(r.tier));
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
            if (rarity) {
                const fb = window.FB_RARITIES;
                const match = item.rarityColor && fb ? fb.byColor(item.rarityColor) : null;
                const itemTier = match ? String(match.tier) : '0';
                if (itemTier !== rarity) {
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
        const fb = window.FB_RARITIES;
        const collator = new Intl.Collator('uk', { sensitivity: 'accent', numeric: true });

        const getTier = (color) => {
            if (!color || !fb) return 0;
            const match = fb.byColor(color);
            return match ? match.tier : 0;
        };

        const decorated = this.items.map((item, idx) => ({
            item,
            tier: getTier(item.rarityColor),
            index: idx
        }));

        decorated.sort((a, b) => {
            if (field === 'rarity') {
                const effA = a.tier === 0 ? -Infinity : a.tier;
                const effB = b.tier === 0 ? -Infinity : b.tier;

                const tierDiff = direction === 'desc' ? effB - effA : effA - effB;
                if (tierDiff !== 0) return tierDiff;

                const nameCmp = collator.compare(a.item.name || '', b.item.name || '');
                if (nameCmp !== 0) return nameCmp;

                return a.index - b.index;
            }

            if (field === 'name') {
                const nameCmp = collator.compare(a.item.name || '', b.item.name || '');
                const nameDiff = direction === 'asc' ? nameCmp : -nameCmp;
                if (nameDiff !== 0) return nameDiff;

                return a.index - b.index;
            }

            return 0;
        });

        this.items = decorated.map(d => d.item);
        return this.items;
    }
}

// Експорт для використання в інших модулях
window.ItemsDataManager = ItemsDataManager;
window.cleanType = cleanType;
window.getItemSourceId = getItemSourceId;

