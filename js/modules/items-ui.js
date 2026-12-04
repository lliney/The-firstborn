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

function getSourceIcon(hasBiomes, isCraftable) {
    if (hasBiomes && isCraftable) {
        return '🌍🔨 Лут та крафт';
    } else if (hasBiomes) {
        return '🌍 Лут з біомів';
    } else if (isCraftable) {
        return '🔨 Крафт';
    } else {
        return '⚙️ Інгредієнт';
    }
}

function cleanType(type) {
    if (!type) return 'Предмет';
    return type.replace(/^\*+\s*/, '').trim() || 'Предмет';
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

    /**
     * Ініціалізувати UI елементи та отрендерити картки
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

        const items = this.dataManager.getAll();
        if (!items || items.length === 0) {
            this.container.innerHTML = `
                <div class="col-span-full bg-slate-800 border border-slate-700 rounded-xl p-8 text-center text-slate-400 space-y-3">
                    <p>Не вдалося завантажити предмети</p>
                    <button id="items-retry-btn" class="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm transition cursor-pointer">Спробувати ще раз</button>
                </div>
            `;
            const retryBtn = document.getElementById('items-retry-btn');
            if (retryBtn) {
                retryBtn.addEventListener('click', () => {
                    if (typeof window.initAllItems === 'function') {
                        window.initAllItems();
                    }
                });
            }
            this.updateCount(0);
            return false;
        }

        this.renderCards(items);
        this.attachEventListeners();
        this.populateTypeFilter();
        return true;
    }

    /**
     * Динамічно згенерувати та відрендерити картки предметів
     */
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

            const droppedInBiomes = item.sources && item.sources.droppedInBiomes ? item.sources.droppedInBiomes : [];
            const craftedInRecipes = item.sources && item.sources.craftedInRecipes ? item.sources.craftedInRecipes : [];
            const hasBiomes = droppedInBiomes.length > 0;
            const isCraftable = craftedInRecipes.length > 0;

            const biomesList = droppedInBiomes.map(d => d.biome || d).filter(Boolean);
            const biomesStr = biomesList.join(',');
            const sourceIcon = getSourceIcon(hasBiomes, isCraftable);
            const dataSource = `${hasBiomes ? 'loot' : ''}${isCraftable ? 'craft' : ''}`;

            const card = document.createElement('div');
            card.className = `item-card ${rarityClass}`;
            card.setAttribute('data-name', (item.name || '').toLowerCase());
            card.setAttribute('data-type', typeClean);
            card.setAttribute('data-rarity', normalizedColor);
            card.setAttribute('data-source', dataSource);
            card.setAttribute('data-biomes', biomesStr);
            card.setAttribute('data-craftable', String(isCraftable));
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
            sourceSpan.textContent = sourceIcon;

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
        
        // Очищаємо всі опції, окрім першої ("Усі типи")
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
