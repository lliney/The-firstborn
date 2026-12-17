/**
 * Калькулятор крафту (js/calculator.js)
 */

const TEXT = {
    searchPlaceholder: 'Пошук предмета...',
    notFound: 'Нічого не знайдено',
    selectPlaceholder: 'Виберіть предмет...'
};

const warnedCalcVisual = new Set();

function normalizeItemName(name) {
    return (name || '')
        .toLowerCase()
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/ё/g, 'е')
        .replace(/[’ʼ`]/g, "'");
}

function getItemVisual(name) {
    const norm = normalizeItemName(name);
    const image = (window.FB_ITEM_IMAGE && window.FB_ITEM_IMAGE[norm]) || null;
    const fb = window.FB_RARITIES;
    let tier = 0;
    let color = '#64748b';
    let label = 'Невідома';

    const colorHex = (typeof getRarityColor === 'function') ? getRarityColor('', name) : null;
    if (colorHex && fb && typeof fb.byColor === 'function') {
        const match = fb.byColor(colorHex);
        if (match) {
            tier = match.tier;
            color = match.color;
            label = match.colorName ? match.colorName.uk : 'Невідома';
        } else {
            color = colorHex;
        }
    } else if (colorHex) {
        color = colorHex;
    }

    if (!image && name && !warnedCalcVisual.has(norm)) {
        warnedCalcVisual.add(norm);
        console.warn(`[Calculator] Item "${name}" not found in FB_ITEM_IMAGE map.`);
    }

    return { image, tier, color, label };
}

function initCalculator() {
    const container = document.getElementById('calculator-container');
    if (!container) return;

    container.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="md:col-span-1 space-y-4">
                <div class="relative" id="calc-combobox-wrapper">
                    <select id="calc-item-select" class="sr-only" aria-hidden="true" tabindex="-1">
                        <option value="">${TEXT.selectPlaceholder}</option>
                    </select>
                    <button type="button" id="calc-combo-trigger" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="calc-combo-listbox" class="calc-trigger">
                        <span class="flex items-center gap-2 truncate">
                            <span class="calc-icon" style="--rarity-color: #64748b;">
                                <img src="img/res/anvil-1.png" width="36" height="36" alt="" decoding="async">
                            </span>
                            <span class="truncate text-slate-400">${TEXT.selectPlaceholder}</span>
                        </span>
                        <svg class="w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    <div id="calc-combo-popup" class="calc-popup hidden" role="region">
                        <div class="calc-search-wrapper">
                            <input type="search" id="calc-combo-search" aria-label="${TEXT.searchPlaceholder}" placeholder="${TEXT.searchPlaceholder}" class="calc-search" autocomplete="off" spellcheck="false">
                        </div>
                        <ul id="calc-combo-listbox" role="listbox" class="calc-listbox"></ul>
                    </div>
                </div>
                <input type="number" id="calc-qty" value="1" min="1" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
                <button id="calc-btn" class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-lg">Розрахувати</button>
            </div>
            <div class="md:col-span-2">
                <div id="calc-results" class="space-y-4">
                    <p class="text-slate-400">Результати розрахунку з'являться тут...</p>
                </div>
            </div>
        </div>
    `;

    const select = document.getElementById('calc-item-select');
    const trigger = document.getElementById('calc-combo-trigger');
    const popup = document.getElementById('calc-combo-popup');
    const searchInput = document.getElementById('calc-combo-search');
    const listbox = document.getElementById('calc-combo-listbox');

    let optionsBuilt = false;
    let allOptions = [];
    let activeIndex = -1;

    function populateSelect() {
        if (typeof RECIPES_DATA !== 'undefined' && RECIPES_DATA.length > 0) {
            const addedNames = new Set();
            RECIPES_DATA.forEach(recipe => {
                if (!recipe.output || !recipe.output.name) return;
                const name = recipe.output.name;
                if (!addedNames.has(name)) {
                    addedNames.add(name);
                    const option = document.createElement('option');
                    option.value = name;
                    option.textContent = name;
                    select.appendChild(option);
                }
            });
        } else {
            setTimeout(populateSelect, 100);
        }
    }
    populateSelect();

    function buildOptionsOnce() {
        if (optionsBuilt) return;
        optionsBuilt = true;
        allOptions = [];
        Array.from(select.options).forEach(opt => {
            if (!opt.value) return;
            const visual = getItemVisual(opt.value);
            allOptions.push({
                value: opt.value,
                text: opt.textContent,
                visual: visual,
                norm: normalizeItemName(opt.textContent)
            });
        });
        renderListbox(allOptions);
    }

    let observer = null;
    if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    const dataSrc = img.getAttribute('data-src');
                    if (dataSrc) {
                        img.src = dataSrc;
                        img.removeAttribute('data-src');
                    }
                    obs.unobserve(img);
                }
            });
        }, {
            root: listbox,
            rootMargin: '100px'
        });
    }

    function renderListbox(itemsToRender) {
        listbox.innerHTML = '';
        if (itemsToRender.length === 0) {
            listbox.innerHTML = `<li class="calc-empty">${TEXT.notFound}</li>`;
            activeIndex = -1;
            return;
        }

        itemsToRender.forEach((item, index) => {
            const li = document.createElement('li');
            li.setAttribute('role', 'option');
            li.setAttribute('id', `calc-opt-${index}`);
            li.setAttribute('aria-selected', select.value === item.value ? 'true' : 'false');
            li.className = `calc-option ${select.value === item.value ? 'active' : ''}`;
            li.dataset.value = item.value;
            li.dataset.index = index;

            const imgSrc = item.visual.image || 'img/res/anvil-1.png';
            const imgAttr = observer ? `data-src="${imgSrc}" src="img/res/anvil-1.png"` : `src="${imgSrc}"`;

            li.innerHTML = `
                <span class="calc-icon" style="--rarity-color: ${item.visual.color};">
                    <img ${imgAttr} width="36" height="36" alt="" decoding="async" loading="lazy" onerror="this.src='img/res/anvil-1.png'">
                </span>
                <div class="flex flex-col truncate flex-1">
                    <span class="text-slate-200 font-medium truncate">${item.text}</span>
                    <span class="text-xs" style="color: ${item.visual.color};">${item.visual.label}</span>
                </div>
            `;

            if (observer) {
                const imgEl = li.querySelector('img');
                if (imgEl) observer.observe(imgEl);
            }

            li.addEventListener('click', () => {
                selectOption(item.value);
                closePopup();
                trigger.focus();
            });

            listbox.appendChild(li);
        });
        activeIndex = -1;
    }

    function updateTriggerDisplay(value) {
        const triggerSpan = trigger.querySelector('.flex.items-center.gap-2.truncate');
        if (!value) {
            triggerSpan.innerHTML = `
                <span class="calc-icon" style="--rarity-color: #64748b;">
                    <img src="img/res/anvil-1.png" width="36" height="36" alt="" decoding="async">
                </span>
                <span class="truncate text-slate-400">${TEXT.selectPlaceholder}</span>
            `;
        } else {
            const visual = getItemVisual(value);
            const imgSrc = visual.image || 'img/res/anvil-1.png';
            triggerSpan.innerHTML = `
                <span class="calc-icon" style="--rarity-color: ${visual.color};">
                    <img src="${imgSrc}" width="36" height="36" alt="" decoding="async" onerror="this.src='img/res/anvil-1.png'">
                </span>
                <div class="flex flex-col truncate">
                    <span class="truncate text-slate-100 font-medium">${value}</span>
                    <span class="text-xs" style="color: ${visual.color};">${visual.label}</span>
                </div>
            `;
        }
    }

    function selectOption(value) {
        select.value = value;
        updateTriggerDisplay(value);
        select.dispatchEvent(new Event('change', { bubbles: true }));
        const options = listbox.querySelectorAll('.calc-option');
        options.forEach(opt => {
            const isSelected = opt.dataset.value === value;
            opt.setAttribute('aria-selected', isSelected ? 'true' : 'false');
            if (isSelected) opt.classList.add('active');
            else opt.classList.remove('active');
        });
    }

    function openPopup() {
        buildOptionsOnce();
        popup.classList.remove('hidden');
        trigger.setAttribute('aria-expanded', 'true');
        const arrow = trigger.querySelector('svg');
        if (arrow) arrow.style.transform = 'rotate(180deg)';
        searchInput.value = '';
        filterOptions('');
        searchInput.focus();
    }

    function closePopup() {
        popup.classList.add('hidden');
        trigger.setAttribute('aria-expanded', 'false');
        const arrow = trigger.querySelector('svg');
        if (arrow) arrow.style.transform = 'rotate(0deg)';
        activeIndex = -1;
    }

    function togglePopup() {
        if (popup.classList.contains('hidden')) {
            openPopup();
        } else {
            closePopup();
        }
    }

    function filterOptions(query) {
        const normQuery = normalizeItemName(query);
        if (!normQuery) {
            renderListbox(allOptions);
            return;
        }
        const filtered = allOptions.filter(opt => opt.norm.includes(normQuery));
        renderListbox(filtered);
    }

    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePopup();
    });

    searchInput.addEventListener('input', (e) => {
        filterOptions(e.target.value);
    });

    searchInput.addEventListener('keydown', (e) => {
        handleKeyboard(e);
    });

    trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            openPopup();
        }
    });

    function handleKeyboard(e) {
        const visibleOptions = Array.from(listbox.querySelectorAll('.calc-option'));
        if (visibleOptions.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            activeIndex = (activeIndex + 1) % visibleOptions.length;
            updateActiveOption(visibleOptions);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            activeIndex = (activeIndex - 1 + visibleOptions.length) % visibleOptions.length;
            updateActiveOption(visibleOptions);
        } else if (e.key === 'Home') {
            e.preventDefault();
            activeIndex = 0;
            updateActiveOption(visibleOptions);
        } else if (e.key === 'End') {
            e.preventDefault();
            activeIndex = visibleOptions.length - 1;
            updateActiveOption(visibleOptions);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (activeIndex >= 0 && activeIndex < visibleOptions.length) {
                const val = visibleOptions[activeIndex].dataset.value;
                selectOption(val);
                closePopup();
                trigger.focus();
            }
        } else if (e.key === 'Escape' || e.key === 'Tab') {
            closePopup();
            if (e.key === 'Escape') {
                trigger.focus();
            }
        }
    }

    function updateActiveOption(visibleOptions) {
        visibleOptions.forEach((opt, idx) => {
            if (idx === activeIndex) {
                opt.classList.add('active');
                opt.scrollIntoView({ block: 'nearest' });
                searchInput.setAttribute('aria-activedescendant', opt.id);
            } else {
                opt.classList.remove('active');
            }
        });
    }

    document.addEventListener('click', (e) => {
        const wrapper = document.getElementById('calc-combobox-wrapper');
        if (wrapper && !wrapper.contains(e.target)) {
            closePopup();
        }
    });

    select.addEventListener('change', () => {
        if (select.value !== getSelectedValueFromTrigger()) {
            updateTriggerDisplay(select.value);
        }
    });

    function getSelectedValueFromTrigger() {
        const span = trigger.querySelector('.truncate.text-slate-100');
        return span ? span.textContent : '';
    }

    document.getElementById('calc-btn').addEventListener('click', () => {
        const itemName = select.value;
        const qty = parseInt(document.getElementById('calc-qty').value);
        if (!itemName || isNaN(qty)) return;

        const totals = {};
        const treeNodes = [];

        function calculate(name, amount, depth = 0, path = []) {
            if (path.includes(name) || depth > 30) {
                totals[name] = (totals[name] || 0) + amount;
                treeNodes.push({ name, amount, depth, hasRecipe: false, note: '(цикл)' });
                return;
            }

            const recipe = RECIPES_DATA.find(r => r.output && r.output.name === name);
            treeNodes.push({ name, amount, depth, hasRecipe: !!recipe });

            if (!recipe || !recipe.ingredients || recipe.ingredients.length === 0) {
                totals[name] = (totals[name] || 0) + amount;
                return;
            }
            const newPath = [...path, name];
            recipe.ingredients.forEach(ing => {
                if (!ing || !ing.name) return;
                const countStr = ing.count !== undefined && ing.count !== null ? String(ing.count) : '1';
                const cleanCount = countStr.replace(/[^\d]/g, '');
                const countVal = parseInt(cleanCount) || 1;
                const ingQty = countVal * amount;
                calculate(ing.name, ingQty, depth + 1, newPath);
            });
        }

        calculate(itemName, qty);

        let treeHTML = `<h4 class="text-md font-bold text-slate-300 mb-2">Дерево ресурсів:</h4>`;
        treeHTML += `<div class="bg-slate-900/50 p-4 border border-slate-700 rounded-lg font-mono text-sm space-y-1 overflow-x-auto">`;
        
        treeNodes.forEach(node => {
            const prefix = depthToPrefix(node.depth);
            const styleClass = node.hasRecipe ? 'text-emerald-400' : 'text-slate-400';
            const visual = getItemVisual(node.name);
            const imgSrc = visual.image || 'img/res/anvil-1.png';

            treeHTML += `<div class="whitespace-pre calc-tree-row">`;
            treeHTML += `<span class="text-slate-500">${prefix}</span>`;
            treeHTML += `<span class="calc-icon calc-icon-sm" style="--rarity-color: ${visual.color};">`;
            treeHTML += `<img src="${imgSrc}" width="28" height="28" alt="" loading="lazy" decoding="async" onerror="this.src='img/res/anvil-1.png'">`;
            treeHTML += `</span>`;
            treeHTML += `<span class="${styleClass}">${node.name}</span>`;
            treeHTML += `<span class="text-slate-300 font-bold">(×${node.amount})</span>`;
            treeHTML += `</div>`;
        });
        treeHTML += `</div>`;

        function depthToPrefix(depth) {
            if (depth === 0) return '';
            return '│  '.repeat(depth - 1) + '└─ ';
        }

        const resultsDiv = document.getElementById('calc-results');
        resultsDiv.innerHTML = `
            <div class="space-y-4">
                <div>
                    <h3 class="text-xl font-bold text-white mb-2">Підсумок для ${qty} × ${itemName}:</h3>
                    <ul class="list-disc list-inside space-y-1 bg-slate-900/50 p-4 border border-slate-700 rounded-lg">
                        ${Object.entries(totals).map(([item, count]) => {
                            const visual = getItemVisual(item);
                            const imgSrc = visual.image || 'img/res/anvil-1.png';
                            return `
                                <li class="text-slate-200 calc-summary-item list-none">
                                    <span class="calc-icon calc-icon-sm" style="--rarity-color: ${visual.color};">
                                        <img src="${imgSrc}" width="28" height="28" alt="" loading="lazy" decoding="async" onerror="this.src='img/res/anvil-1.png'">
                                    </span>
                                    <span class="font-bold text-emerald-400">×${count}</span> 
                                    <span>${item}</span>
                                </li>
                            `;
                        }).join('')}
                    </ul>
                </div>
                ${treeHTML}
            </div>
        `;
    });
}

document.addEventListener('DOMContentLoaded', initCalculator);
if (document.readyState === 'interactive' || document.readyState === 'complete') {
    initCalculator();
}
