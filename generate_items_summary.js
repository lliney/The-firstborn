const fs = require('fs');

const lootDataCode = fs.readFileSync('js/data/loot.js', 'utf8');
const recipesDataCode = fs.readFileSync('js/data/recipes.js', 'utf8');
const lootCode = fs.readFileSync('js/loot.js', 'utf8');

const sandbox = {
    document: {
        addEventListener: () => {},
        getElementById: () => null
    },
    window: {}
};

require('vm').runInNewContext(
    lootCode + '\n' + 
    lootDataCode + '\n' + 
    recipesDataCode + '\n' + 
    'this.LOOT_DATA = LOOT_DATA; ' +
    'this.RECIPES_DATA = RECIPES_DATA; ' +
    'this.getRarityColor = getRarityColor;', 
    sandbox
);

const LOOT_DATA = sandbox.LOOT_DATA;
const RECIPES_DATA = sandbox.RECIPES_DATA;
const getRarityColor = sandbox.getRarityColor;

// Нормалізація кольору до стандарту (верхній регістр)
function normalizeColor(color) {
    if (!color) return '#FFFFFF';
    return color.toUpperCase();
}

function getRarityName(color) {
    const normalized = normalizeColor(color);
    if (normalized === '#FFFFFF') return 'Біла (#FFFFFF)';
    if (normalized === '#03C20D') return 'Зелена (#03C20D)';
    if (normalized === '#0080FF') return 'Синя / Блакитна (#0080FF)';
    if (normalized === '#9C27B0') return 'Фіолетова (#9C27B0)';
    if (normalized === '#FF8000') return 'Помаранчева (#FF8000)';
    if (normalized === '#FFD700') return 'Жовта (#FFD700)';
    if (normalized === '#76FF03') return 'Салатова (#76FF03)';
    if (normalized === '#00BCD4') return 'Бірюзова (#00BCD4)';
    if (normalized === '#FF007F') return 'Рожева (#FF007F)';
    if (normalized === '#FF0000') return 'Червона (#FF0000)';
    return `Невідома (${normalized})`;
}

const itemMap = new Map();

function getOrCreateItem(name, image, type = 'Предмет') {
    const key = name.toLowerCase().trim();
    if (!itemMap.has(key)) {
        itemMap.set(key, {
            name: name,
            image: image || 'img/res/anvil-1.png',
            type: type,
            rarityColor: getRarityColor('', name),
            droppedInBiomes: [],
            craftedInRecipes: [],
            usedInRecipes: []
        });
    }
    const item = itemMap.get(key);
    if ((!item.image || item.image.includes('anvil')) && image && !image.includes('anvil')) {
        item.image = image;
    }
    return item;
}

// 1. Process loot data
LOOT_DATA.forEach(biome => {
    if (biome.items) {
        biome.items.forEach(lootItem => {
            const item = getOrCreateItem(lootItem.name, lootItem.image, lootItem.type || 'Лут');
            item.droppedInBiomes.push({
                biome: biome.biome,
                dropRate: lootItem.dropRate || 'N/A'
            });
        });
    }
});

// 2. Process recipes data
RECIPES_DATA.forEach(recipe => {
    // Output item
    if (recipe.output) {
        const outItem = getOrCreateItem(recipe.output.name, recipe.output.image, recipe.category || 'Крафт');
        outItem.craftedInRecipes.push({
            recipeName: recipe.name,
            chance: recipe.chance || 'N/A',
            time: recipe.time || 'N/A',
            count: recipe.output.count || '×1',
            ingredients: recipe.ingredients || []
        });
    }

    // Ingredients
    if (recipe.ingredients) {
        recipe.ingredients.forEach(ing => {
            const ingItem = getOrCreateItem(ing.name, ing.image, 'Інгредієнт');
            ingItem.usedInRecipes.push({
                recipeName: recipe.name,
                count: ing.count || '×1'
            });
        });
    }
});

const allItems = Array.from(itemMap.values()).sort((a, b) => a.name.localeCompare(b.name));

let md = '# Повна зведена база даних предметів (ITEMS_SUMMARY)\n\n';
md += '_Дата створення: ' + new Date().toLocaleDateString('uk-UA') + '_\n\n';
md += `**Всього унікальних предметів у грі:** ${allItems.length}\n\n`;
md += 'Ця сторінка містить максимальну інформацію про кожен предмет гри The Firstborn: зображення, категорію/тип, рідкість, колір рамки, біоми випадіння, рецепти створення та використання у крафті.\n\n';
md += '---\n\n';

allItems.forEach((item, index) => {
    const num = index + 1;
    md += `## ${num}. ${item.name}\n\n`;
    md += `- **Тип / Категорія:** ${item.type}\n`;
    md += `- **Картинка:** \`${item.image}\`\n`;
    md += `- **Рідкість:** ${getRarityName(item.rarityColor)} (\`${item.rarityColor}\`)\n`;
    
    // Dropped in biomes
    if (item.droppedInBiomes.length > 0) {
        md += `- **Випадає з біомів:**\n`;
        item.droppedInBiomes.forEach(d => {
            md += `  - 🌍 **${d.biome}** (Шанс: ${d.dropRate})\n`;
        });
    } else {
        md += `- **Випадає з біомів:** Не випадає (тільки крафт/інгредієнт)\n`;
    }

    // Crafted in recipes
    if (item.craftedInRecipes.length > 0) {
        md += `- **Спосіб створення (Рецепти):**\n`;
        item.craftedInRecipes.forEach(c => {
            const ingList = c.ingredients.map(i => `${i.name} (${i.count})`).join(', ');
            md += `  - 🔨 **${c.recipeName}** (Вихід: ${c.count}, Шанс: ${c.chance}, Час: ${c.time})\n`;
            if (ingList) {
                md += `    - *Інгредієнти:* ${ingList}\n`;
            }
        });
    } else {
        md += `- **Спосіб створення (Рецепти):** Не крафтиться\n`;
    }

    // Used in recipes
    if (item.usedInRecipes.length > 0) {
        md += `- **Використовується в рецептах як інгредієнт (${item.usedInRecipes.length}):**\n`;
        item.usedInRecipes.forEach(u => {
            md += `  - ⚙️ ${u.recipeName} (Кількість: ${u.count})\n`;
        });
    } else {
        md += `- **Використовується в рецептах:** Не використовується як інгредієнт\n`;
    }

    md += `\n---\n\n`;
});

fs.writeFileSync('ITEMS_SUMMARY.md', md, 'utf8');

// Also export as JSON for programmatic access
const jsonExport = allItems.map(item => ({
    name: item.name,
    image: item.image,
    type: item.type,
    rarityColor: item.rarityColor,
    rarityName: getRarityName(item.rarityColor),
    sources: {
        droppedInBiomes: item.droppedInBiomes,
        craftedInRecipes: item.craftedInRecipes.map(c => ({
            recipeName: c.recipeName,
            chance: c.chance,
            time: c.time,
            outputCount: c.count,
            ingredients: c.ingredients
        })),
        usedInRecipes: item.usedInRecipes
    }
}));

fs.writeFileSync('ITEMS_SUMMARY.json', JSON.stringify(jsonExport, null, 2), 'utf8');

console.log('✓ ITEMS_SUMMARY.md успішно згенеровано! Всього унікальних предметів:', allItems.length);
console.log('✓ ITEMS_SUMMARY.json успішно згенеровано!');
