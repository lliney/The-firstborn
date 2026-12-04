/**
 * Генератор статичної HTML-розмітки предметів
 * Запуск: node generate_items_html.js
 */

const fs = require('fs');

// Зчитуємо дані
const data = JSON.parse(fs.readFileSync('ITEMS_SUMMARY_ENRICHED.json', 'utf8'));

// Функція для нормалізації кольору до стандартного формату (верхній регістр)
function normalizeColor(color) {
    if (!color) return '#FFFFFF';
    return color.toUpperCase();
}

// Функція для визначення CSS-класу рідкості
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

// Функція для визначення назви рідкості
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

// Функція для визначення іконки джерела
function getSourceIcon(item) {
    if (item.biomes && item.biomes.length > 0 && item.craftable) {
        return '🌍🔨 Лут та крафт';
    } else if (item.biomes && item.biomes.length > 0) {
        return '🌍 Лут з біомів';
    } else if (item.craftable) {
        return '🔨 Крафт';
    } else {
        return '⚙️ Інгредієнт';
    }
}

// Очищаємо тип від зайвих символів
function cleanType(type) {
    return type.replace(/^\*+\s*/, '').trim() || 'Предмет';
}

// Генеруємо HTML для кожного предмета
const itemsHtml = data.map(item => {
    const normalizedColor = normalizeColor(item.rarityColor);
    const rarityClass = getRarityClass(normalizedColor);
    const rarityName = getRarityName(normalizedColor);
    const sourceIcon = getSourceIcon(item);
    const typeClean = cleanType(item.type);
    
    // Формуємо біоми для data-атрибута
    const biomesStr = item.biomes && item.biomes.length > 0 
        ? item.biomes.join(',') 
        : '';
    
    return `                <div class="item-card ${rarityClass}" 
                     data-name="${item.name.toLowerCase()}"
                     data-type="${typeClean}"
                     data-rarity="${normalizedColor}"
                     data-source="${item.biomes && item.biomes.length > 0 ? 'loot' : ''}${item.craftable ? 'craft' : ''}"
                     data-biomes="${biomesStr}"
                     data-craftable="${item.craftable}"
                     style="--rarity-color: ${normalizedColor}">
                    <div class="item-card__icon">
                        <img src="${item.image}" alt="${item.name}" onerror="this.src='img/res/anvil-1.png'">
                    </div>
                    <div class="item-card__info">
                        <div class="item-card__name">${item.name}</div>
                        <div class="item-card__meta">
                            <span class="item-card__badge">${typeClean}</span>
                            <span class="item-card__rarity" style="color: ${normalizedColor}">${rarityName}</span>
                            <span class="item-card__source">${sourceIcon}</span>
                        </div>
                    </div>
                </div>`;
}).join('\n');

// Зберігаємо у файл
fs.writeFileSync('generated_items.html', itemsHtml, 'utf8');

console.log(`✅ Згенеровано ${data.length} предметів`);
console.log(`📁 Збережено у generated_items.html`);
console.log(`\n📊 Статистика:`);
console.log(`   З біомами: ${data.filter(i => i.biomes && i.biomes.length > 0).length}`);
console.log(`   Крафтяться: ${data.filter(i => i.craftable).length}`);
