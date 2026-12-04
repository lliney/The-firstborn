/**
 * Скрипт для збагачення ITEMS_SUMMARY.json інформацією про джерела отримання
 * з файлу ITEMS_SUMMARY.md
 */

const fs = require('fs');

// Читаємо вихідні файли
const mdContent = fs.readFileSync('ITEMS_SUMMARY.md', 'utf8');
const jsonData = JSON.parse(fs.readFileSync('ITEMS_SUMMARY.json', 'utf8'));

// Парсимо MD файл
const items = mdContent.split(/^## \d+\.\s+/m).slice(1);

const enrichedData = jsonData.map(item => {
    // Шукаємо відповідний блок у MD
    const mdBlock = items.find(block => block.trim().startsWith(item.name));
    
    if (!mdBlock) {
        console.warn(`⚠️  Не знайдено MD-блок для: ${item.name}`);
        return {
            ...item,
            sources: [],
            biomes: [],
            craftable: false,
            description: ''
        };
    }

    // Витягуємо інформацію
    const sources = [];
    const biomes = [];
    let craftable = false;
    let usedInRecipes = 0;

    // Парсимо біоми
    const biomesMatch = mdBlock.match(/- \*\*Випадає з біомів:\*\*([\s\S]*?)(?=\n- \*\*|$)/);
    if (biomesMatch && !biomesMatch[1].includes('Не випадає')) {
        const biomeLines = biomesMatch[1].match(/🌍 \*\*(.*?)\*\*/g);
        if (biomeLines) {
            biomeLines.forEach(line => {
                const biomeName = line.match(/\*\*(.*?)\*\*/)?.[1];
                if (biomeName) {
                    biomes.push(biomeName);
                    sources.push(`Випадає з біому: ${biomeName}`);
                }
            });
        }
    }

    // Парсимо рецепти створення
    const recipesMatch = mdBlock.match(/- \*\*Спосіб створення \(Рецепти\):\*\*([\s\S]*?)(?=\n- \*\*|$)/);
    if (recipesMatch && !recipesMatch[1].includes('Не крафтиться')) {
        craftable = true;
        sources.push('Крафтиться');
    }

    // Парсимо використання в рецептах
    const usedInMatch = mdBlock.match(/- \*\*Використовується в рецептах як інгредієнт \((\d+)\):\*\*/);
    if (usedInMatch) {
        usedInRecipes = parseInt(usedInMatch[1]);
    }

    // Визначаємо основний тип джерела
    let sourceType = 'Невідомо';
    if (biomes.length > 0 && craftable) {
        sourceType = 'Лут та крафт';
    } else if (biomes.length > 0) {
        sourceType = 'Лут з біомів';
    } else if (craftable) {
        sourceType = 'Крафт';
    } else if (usedInRecipes > 0) {
        sourceType = 'Інгредієнт';
    }

    return {
        ...item,
        sourceType,
        sources,
        biomes,
        craftable,
        usedInRecipes,
        description: `${item.type}${biomes.length ? ` • ${biomes.join(', ')}` : ''}`
    };
});

// Зберігаємо збагачений JSON
fs.writeFileSync('ITEMS_SUMMARY_ENRICHED.json', JSON.stringify(enrichedData, null, 2), 'utf8');

console.log(`✅ Оброблено ${enrichedData.length} предметів`);
console.log(`📁 Збережено в ITEMS_SUMMARY_ENRICHED.json`);

// Статистика
const stats = {
    total: enrichedData.length,
    withBiomes: enrichedData.filter(i => i.biomes.length > 0).length,
    craftable: enrichedData.filter(i => i.craftable).length,
    ingredients: enrichedData.filter(i => i.usedInRecipes > 0).length
};

console.log('\n📊 Статистика:');
console.log(`   Всього: ${stats.total}`);
console.log(`   З біомами: ${stats.withBiomes}`);
console.log(`   Крафтиться: ${stats.craftable}`);
console.log(`   Використовується як інгредієнт: ${stats.ingredients}`);
