/**
 * Модуль луту (js/loot.js)
 * Опис: Рендеринг карток біомів та ресурсів.
 */

// Оновлений розширений мапінг рідкостей згідно з уточненою шкалою
const RARITY_COLORS = {
    1: '#FFFFFF', // Біла
    2: '#03C20D', // Зелена
    3: '#0080FF', // Блакитна (Синя)
    4: '#9C27B0', // Фіолетова
    5: '#FF8000', // Помаранчева
    6: '#FED204', // Жовта
    7: '#76FF03', // Салатова (світло-зелена)
    8: '#00BCD4', // Бірюзова
    9: '#FF007F', // Рожева
    10: '#FF0000' // Червона
};

function normalizeItemName(name) {
    return (name || '')
        .toLowerCase()
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/ё/g, 'е')
        .replace(/[’ʼ`]/g, "'");
}

if (typeof window.warnedMissingRarities === 'undefined') {
    window.warnedMissingRarities = new Set();
}

// Функція для визначення кольору рамки за рідкістю чи назвою
function getRarityColor(type, name) {
    const normName = normalizeItemName(name);
    if (typeof window.FB_ITEM_RARITY !== 'undefined' && window.FB_ITEM_RARITY[normName]) {
        return window.FB_ITEM_RARITY[normName];
    }

    if (name && !window.warnedMissingRarities.has(normName)) {
        window.warnedMissingRarities.add(normName);
        console.warn(`[Rarity] Item "${name}" not found in FB_ITEM_RARITY map.`);
    }

    const lowerName = (name || '').toLowerCase().trim();
    
    const mappings = {
    "алмаз": "#FF0000",
    "алмазний пил": "#FF0000",
    "аметист": "#03C20D",
    "аркові ребра": "#03C20D",
    "бамбук": "#FFFFFF",
    "бамбукові тріски": "#03C20D",
    "береза": "#FFFFFF",
    "березова дошка": "#03C20D",
    "болти": "#FFFFFF",
    "бронзова заготовка": "#03C20D",
    "бронзовий злиток": "#0080FF",
    "бурштин": "#03C20D",
    "вичесана шерсть лінивця": "#03C20D",
    "вичинена шкіра пітона": "#03C20D",
    "восковий плющ": "#FFFFFF",
    "вугор": "#FFFFFF",
    "гіднелум пека": "#FFFFFF",
    "головач гігантський": "#FFFFFF",
    "грибоварня": "#03C20D",
    "деталь корпусу": "#FFFFFF",
    "дошка секвої": "#03C20D",
    "дуб": "#FFFFFF",
    "дубильний набір": "#03C20D",
    "дубова дошка": "#03C20D",
    "екстракт лотоса": "#03C20D",
    "екстракт молочника": "#03C20D",
    "есенція ірису": "#03C20D",
    "загартована луска дракона": "#03C20D",
    "загусток головача": "#03C20D",
    "залізна заготовка": "#03C20D",
    "залізна руда": "#FFFFFF",
    "залізний злиток": "#0080FF",
    "зачатковий біокристал": "#0080FF",
    "збірний верстак": "#03C20D",
    "зірковик": "#FFFFFF",
    "золота заготовка": "#03C20D",
    "золота руда": "#FFFFFF",
    "золотий злиток": "#0080FF",
    "інструмент для огранювання": "#0080FF",
    "ірис": "#FFFFFF",
    "кайло": "#03C20D",
    "кактус": "#FFFFFF",
    "квітковий ефір": "#0080FF",
    "кедр": "#FFFFFF",
    "кедрова дошка": "#03C20D",
    "кістка": "#FFFFFF",
    "кістяна кисть": "#FFFFFF",
    "кістяний конденсатор чарів": "#0080FF",
    "кістяний механо-модуль": "#0080FF",
    "кістяний хвіст": "#FFFFFF",
    "клей": "#0080FF",
    "корисна склянка": "#0080FF",
    "косторізний набір": "#03C20D",
    "креветка": "#FFFFFF",
    "кривавий екстракт пека": "#03C20D",
    "криваво-самоцвітна есенція": "#0080FF",
    "кристал ембріон": "#FFFFFF",
    "листок-ампула": "#03C20D",
    "лотос": "#FFFFFF",
    "мантія пробудження": "#FFFFFF",
    "мастило": "#0080FF",
    "мідна заготовка": "#03C20D",
    "мідна руда": "#FFFFFF",
    "мідний злиток": "#0080FF",
    "міха": "#03C20D",
    "молочник блакитний": "#FFFFFF",
    "срібна монета": "#00BCD4",
    "мутінус равенеллі": "#FFFFFF",
    "мушля равлика": "#03C20D",
    "набір з компасом": "#FED204",
    "наковальня": "#03C20D",
    "необроблений аметист": "#FFFFFF",
    "необроблений смарагд": "#FFFFFF",
    "необроблений рубін": "#FFFFFF",
    "необроблений сапфір": "#FFFFFF",
    "необроблений бурштин": "#FFFFFF",
    "нікелева заготовка": "#03C20D",
    "нікелева руда": "#FFFFFF",
    "нікелевий злиток": "#0080FF",
    "оброблена шкура ведмедя": "#03C20D",
    "обробний ніж": "#03C20D",
    "огранений аметист": "#0080FF",
    "огранений бурштин": "#0080FF",
    "огранений рубін": "#0080FF",
    "огранений сапфір": "#0080FF",
    "огранений смарагд": "#0080FF",
    "олійний наповнювач": "#0080FF",
    "олов'яна заготовка": "#03C20D",
    "олов'яна руда": "#FFFFFF",
    "олов'яний злиток": "#0080FF",
    "отрута": "#0080FF",
    "очищена креветка": "#03C20D",
    "пила": "#03C20D",
    "підшипник": "#FFFFFF",
    "пір'я зимородка": "#FFFFFF",
    "подрібнена кістка": "#03C20D",
    "посилений болтовий комплект": "#03C20D",
    "принада вудильника": "#03C20D",
    "равлик": "#FFFFFF",
    "розбита кисть": "#03C20D",
    "ребра": "#FFFFFF",
    "ритуальний череп": "#03C20D",
    "рубін": "#03C20D",
    "сапфір": "#03C20D",
    "збірний верстак": "#03C20D",
    "секвоя": "#FFFFFF",
    "серце механізму": "#FFFFFF",
    "сік кактуса": "#03C20D",
    "сіль": "#0080FF",
    "складна шестерня": "#03C20D",
    "скриня гномів": "#0080FF",
    "скриня демонів": "#0080FF",
    "скриня ельфів": "#0080FF",
    "скриня ентів": "#0080FF",
    "скриня звірів": "#0080FF",
    "скриня людей": "#0080FF",
    "скриня механізмів": "#0080FF",
    "скриня нежиті": "#0080FF",
    "скриня орків": "#0080FF",
    "скриня первороджених": "#0080FF",
    "скриня секретів": "#0080FF",
    "смарагд": "#03C20D",
    "смола воскового плюща": "#03C20D",
    "посудина інкубації": "#FFFFFF",
    "спорова есенція зірковика": "#03C20D",
    "стабілізоване серце механізму": "#03C20D",
    "сталевий злиток": "#0080FF",
    "ступа": "#03C20D",
    "сувій істини": "#9C27B0",
    "сувій пізнання": "#9C27B0",
    "сувій світогляду": "#9C27B0",
    "сувій удачі": "#9C27B0",
    "сховище горнів": "#FFFFFF",
    "токсичний настій мутинуса": "#FFFFFF",
    "точний підшипник": "#03C20D",
    "троянда": "#FFFFFF",
    "трояндова олія": "#03C20D",
    "вудильник": "#FFFFFF",
    "укріплена деревна серцевина": "#0080FF",
    "укріплена деталь корпусу": "#03C20D",
    "укріплене пір'я зимородка": "#03C20D",
    "укріплений кістяний хвіст": "#03C20D",
    "філе вугра": "#03C20D",
    "форма": "#03C20D",
    "фугу": "#FFFFFF",
    "хутроно-рослинне серце": "#0080FF",
    "хутроно-споровий сегмент": "#0080FF",
    "частка істини": "#0080FF",
    "частка пізнання": "#0080FF",
    "частка світогляду": "#0080FF",
    "частка удачі": "#0080FF",
    "череп": "#FFFFFF",
    "луска дракона": "#FFFFFF",
    "шерсть лінивця": "#FFFFFF",
    "шестерня": "#FFFFFF",
    "шкіра пітона": "#FFFFFF",
    "шкура ведмедя": "#FFFFFF",
    "шкура фугу": "#03C20D",
    "ящик зачатків": "#FFFFFF",
};
    
    // 1. Exact match first
    if (mappings[lowerName]) {
        return mappings[lowerName];
    }
    
    // 2. Substring match sorted by key length descending (longest keys first)
    const sortedKeys = Object.keys(mappings).sort((a, b) => b.length - a.length);
    for (const key of sortedKeys) {
        if (lowerName.includes(key)) {
            return mappings[key];
        }
    }
    
    return '#FFFFFF';
}

function displayTypeOf(type) {
    const aliases = (window.FIRSTBORN_CONFIG && window.FIRSTBORN_CONFIG.TYPE_ALIASES) || {};
    return aliases[type] || type;
}

function renderLoot(lootData) {
    const container = document.getElementById('loot-container');
    if (!container) return;

    if (!lootData || lootData.length === 0) {
        container.innerHTML = `<div class="bg-slate-800 border border-slate-700 rounded-xl p-8 text-center text-slate-400 col-span-full">Не знайдено жодного біому чи ресурсу за вашим запитом.</div>`;
        return;
    }

    container.innerHTML = lootData.map(biome => `
        <div class="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-lg">
            <div class="flex items-center space-x-4 mb-6 pb-4 border-b border-slate-700/60">
                <img src="${biome.icon}" alt="${biome.biome}" class="w-16 h-16 rounded-xl object-cover bg-slate-900 border border-slate-700 shadow" onerror="this.src='img/res/BiomeImage1.png'">
                <div>
                    <h3 class="text-xl font-bold text-white">${biome.biome}</h3>
                    ${biome.description ? `<p class="text-xs text-slate-400 mt-1">${biome.description}</p>` : ''}
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                ${biome.items.map(item => {
                    const color = getRarityColor(item.type, item.name);
                    return `
                        <div class="bg-slate-900/60 border border-slate-700/60 rounded-xl p-4 flex items-center space-x-3 hover:border-slate-500 transition">
                            <div class="w-12 h-12 rounded-lg bg-slate-800 p-1 flex-shrink-0 flex items-center justify-center shadow" style="border: 3px solid ${color};">
                                <img src="${item.image}" alt="${item.name}" class="w-full h-full rounded object-contain" onerror="this.src='img/res/anvil-1.png'">
                            </div>
                            <div class="flex-1 min-w-0">
                                <div class="flex items-center justify-between gap-2">
                                    <h4 class="text-sm font-bold text-white truncate">${item.name}</h4>
                                    <span class="text-xs text-emerald-400 font-semibold bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-500/30 flex-shrink-0">${item.dropRate}</span>
                                </div>
                                <div class="text-xs text-slate-400 mt-0.5">${displayTypeOf(item.type)}</div>
                                ${item.description ? `<div class="text-xs text-slate-500 mt-1 line-clamp-2">${item.description}</div>` : ''}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `).join('');
}



document.addEventListener('DOMContentLoaded', () => {
    if (typeof LOOT_DATA !== 'undefined') {
        renderLoot(LOOT_DATA);
    }

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            const filtered = LOOT_DATA.map(biome => ({
                ...biome,
                items: biome.items.filter(item => 
                    item.name.toLowerCase().includes(query) || 
                    item.type.toLowerCase().includes(query) || displayTypeOf(item.type).toLowerCase().includes(query)
                )
            })).filter(biome => biome.items.length > 0);
            renderLoot(filtered);
        });
    }
});
