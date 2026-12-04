/**
 * Модуль відображення та інтерактивності предметів
 * js/modules/items-ui.js
 * Динамічна генерація карток предметів та фільтрація
 */

function normalizeColor(color) {
    if (!color) return '#FFFFFF';
    return color.toUpperCase();
}

function getRarityClass(color) {
    const normalized = normalizeColor(color);
    const configRarities = (window.FIRSTBORN_CONFIG && window.FIRSTBORN_CONFIG.RARITIES) || [];
    const found = configRarities.find(r => r.hex.toUpperCase() === normalized);
    if (found) return found.cssClass;
    const map = {
        '#FFFFFF': 'rarity-common',
        '#03C20D': 'rarity-uncommon',
        '#0080FF': 'rarity-rare',
        '#9C27B0': 'rarity-epic',
        '#FFD700': 'rarity-legendary',
        '#FF8000': 'rarity-mythic',
        '#76FF03': 'rarity-unique',
        '#00BCD4': 'rarity-cyan',
        '#FF007F': 'rarity-pink',
        '#FF0000': 'rarity-red'
    };
    return map[normalized] || 'rarity-common';
}

function getRarityName(color) {
    const normalized = normalizeColor(color);
    const configRarities = (window.FIRSTBORN_CONFIG && window.FIRSTBORN_CONFIG.RARITIES) || [];
    const found = configRarities.find(r => r.hex.toUpperCase() === normalized);
    if (found) return found.label;
    const map = {
        '#FFFFFF': 'Звичайна',
        '#03C20D': 'Незвичайна',
        '#0080FF': 'Рідкісна',
        '#9C27B0': 'Епічна',
        '#FFD700': 'Легендарна',
        '#FF8000': 'Міфічна',
        '#76FF03': 'Унікальна',
        '#00BCD4': 'Бірюзова',
        '#FF007F': 'Рожева',
        '#FF0000': 'Червона'
    };
    return map[normalized] || 'Невідома';
}

function getSourceLabel(sourceId) {
    const configSources = (window.FIRSTBORN_CONFIG && window.FIRSTBORN_CONFIG.SOURCES) || [];
    const found = configSources.find(s => s.id === sourceId);
    if (found) return found.label;
    const map = {
        'loot': 'Лут з біомів',
        'craft': 'Крафт',
        'both': 'Лут та крафт',
        'ingredient': 'Лише як інгредієнт'
    };
    return map[sourceId] || '';
}

function cleanType(type) {
    if (!type) return 'Предмет';
    const t = type.replace(/^\*+\s*/, '').trim();
    const aliases = (window.FIRSTBORN_CONFIG && window.FIRSTBORN_CONFIG.TYPE_ALIASES) || {};
    return aliases[t] || t || 'Предмет';
}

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

    init() {
        this.container = document.getElementById('items-container');
        this.countElement = document.getElementById('items-count');
        this.searchInput = document.getElementById('items-search');
        this.typeFilter = document.getElementById('items-type-filter');
        this.sourceFilter = document.getElementById('items-source-filter');
        this.rarityFilter = document.getElementById('items-rarity-filter');

        if (!this.container) return false;

        const items = this.dataManager.getAll();
        if (!items || items.length === 0) {
            this.container.innerHTML = `<div class="col-span-full bg-slate-800 border border-slate-700 rounded-xl p-8 text-center text-slate-400 space-y-3"><p>Не вдалося завантажити предмети</p><button id="items-retry-btn" class="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm transition cursor-pointer">Спробувати ще раз</button></div>`;
            document.getElementById('items-retry-btn')?.addEventListener('click', () => {
                if (typeof window.initAllItems === 'function') window.initAllItems();
            });
            this.updateCount(0);
            return false;
        }

        this.renderCards(items);
        this.attachEventListeners();
        this.populateTypeFilter();
        this.populateSourceFilter();
        this.populateRarityFilter();
        return true;
    }

    renderCards(items) {
        if (!this.container) return;
        const fragment = document.createDocumentFragment();

        if (!items || items.length === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'col-span-full text-center text-slate-400 py-8';
            emptyDiv.textContent = 'Предметів не знайдено.';
            fragment.appendChild(emptyDiv);
            this.container.replaceChildren(fragment);
            this.allCards = [];
            this.updateCount(0);
            return;
        }

        items.forEach(item => {
            const normalizedColor = normalizeColor(item.rarityColor);
            const rarityClass = getRarityClass(normalizedColor);
            const rarityName = getRarityName(normalizedColor);
            const typeClean = cleanType(item.type);

            const sourceId = typeof getItemSourceId === 'function' ? getItemSourceId(item) : 'none';
            const sourceLabel = getSourceLabel(sourceId);

            const droppedInBiomes = item.sources && item.sources.droppedInBiomes ? item.sources.droppedInBiomes : [];
            const biomesList = droppedInBiomes.map(d => d.biome || d).filter(Boolean);
            const biomesStr = biomesList.join(',');

            const card = document.createElement('div');
            card.className = `item-card ${rarityClass}`;
            card.setAttribute('data-name', (item.name || '').toLowerCase());
            card.setAttribute('data-type', typeClean);
            card.setAttribute('data-rarity', normalizedColor);
            card.setAttribute('data-source', sourceId);
            card.setAttribute('data-biomes', biomesStr);
            card.setAttribute('data-craftable', String(sourceId === 'craft' || sourceId === 'both'));
            card.style.setProperty('--rarity-color', normalizedColor);

            const iconDiv = document.createElement('div');
            iconDiv.className = 'item-card__icon';
            const img = document.createElement('img');
            img.src = item.image || 'img/res/anvil-1.png';
            img.alt = item.name || 'Предмет';
            img.loading = 'lazy';
            img.decoding = 'async';
            img.onerror = function() { this.src = 'img/res/anvil-1.png'; };
            iconDiv.appendChild(img);

            const infoDiv = document.createElement('div');
            infoDiv.className = 'item-card__info';

            const nameDiv = document.createElement('div');
            nameDiv.className = 'item-card__name';
            nameDiv.textContent = item.name || '';

            const metaDiv = document.createElement('div');
            metaDiv.className = 'item-card__meta';

            const badgeSpan = document.createElement('span');
            badgeSpan.className = 'item-card__badge';
            badgeSpan.textContent = typeClean;

            const raritySpan = document.createElement('span');
            raritySpan.className = 'item-card__rarity';
            raritySpan.style.color = normalizedColor;
            raritySpan.textContent = rarityName;

            const sourceSpan = document.createElement('span');
            sourceSpan.className = 'item-card__source';
            sourceSpan.textContent = sourceLabel;

            metaDiv.appendChild(badgeSpan);
            metaDiv.appendChild(raritySpan);
            metaDiv.appendChild(sourceSpan);

            infoDiv.appendChild(nameDiv);
            infoDiv.appendChild(metaDiv);

            card.appendChild(iconDiv);
            card.appendChild(infoDiv);

            fragment.appendChild(card);
        });

        this.container.replaceChildren(fragment);
        this.allCards = Array.from(this.container.querySelectorAll('.item-card'));

        this.allCards.forEach(card => {
            card.addEventListener('click', () => {
                const name = card.querySelector('.item-card__name')?.textContent;
                this.onItemClick({ name });
            });
        });

        this.updateCount(this.allCards.length);
    }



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

        this.allCards.forEach(card => {
            card.addEventListener('click', () => {
                const name = card.querySelector('.item-card__name')?.textContent;
                this.onItemClick({ name });
            });
        });
    }

    populateTypeFilter() {
        if (!this.typeFilter) return;
        while (this.typeFilter.options.length > 1) {
            this.typeFilter.remove(1);
        }
        const types = this.dataManager.getUniqueTypes();
        types.forEach(type => {
            if (!type) return;
            const option = document.createElement('option');
            option.value = type;
            option.textContent = type;
            this.typeFilter.appendChild(option);
        });
    }

    populateSourceFilter() {
        if (!this.sourceFilter) return;
        while (this.sourceFilter.options.length > 1) {
            this.sourceFilter.remove(1);
        }
        const configSources = (window.FIRSTBORN_CONFIG && window.FIRSTBORN_CONFIG.SOURCES) || [];
        configSources.forEach(s => {
            const option = document.createElement('option');
            option.value = s.id;
            option.textContent = s.label;
            this.sourceFilter.appendChild(option);
        });
    }

    populateRarityFilter() {
        if (!this.rarityFilter) return;
        while (this.rarityFilter.options.length > 1) {
            this.rarityFilter.remove(1);
        }
        const configRarities = (window.FIRSTBORN_CONFIG && window.FIRSTBORN_CONFIG.RARITIES) || [];
        configRarities.forEach(r => {
            const option = document.createElement('option');
            option.value = r.hex;
            option.textContent = r.label;
            this.rarityFilter.appendChild(option);
        });
    }

    applyFilters() {
        const searchText = this.searchInput?.value.toLowerCase() || '';
        const selectedType = this.typeFilter?.value || '';
        const selectedSource = this.sourceFilter?.value || '';
        const selectedRarity = this.rarityFilter?.value || '';

        let visibleCount = 0;

        this.allCards.forEach(card => {
            let visible = true;

            if (searchText) {
                const name = card.dataset.name || '';
                if (!name.includes(searchText)) {
                    visible = false;
                }
            }

            if (selectedType && visible) {
                const cardType = card.dataset.type || '';
                if (cardType !== selectedType) {
                    visible = false;
                }
            }

            if (selectedSource && visible) {
                const source = card.dataset.source || '';
                if (source !== selectedSource) {
                    visible = false;
                }
            }

            if (selectedRarity && visible) {
                const rarity = card.dataset.rarity || '';
                if (rarity.toUpperCase() !== selectedRarity.toUpperCase()) {
                    visible = false;
                }
            }

            card.style.display = visible ? 'flex' : 'none';
            if (visible) visibleCount++;
        });

        this.updateCount(visibleCount);
    }

    updateCount(count) {
        const total = count !== undefined ? count : this.allCards.length;
        if (this.countElement) {
            this.countElement.textContent = `${total} предметів`;
        }
    }

    onItemClick(item) {
        console.log('Клік по предмету:', item);
    }
}

window.ItemsUIManager = ItemsUIManager;
