const fs = require('fs');

// 1. Parse ITEMS_SUMMARY.md
const content = fs.readFileSync('ITEMS_SUMMARY.md', 'utf8');
const sections = content.split(/^## \d+\.\s+/gm).slice(1);

const itemInfoMap = new Map();

sections.forEach(sec => {
    const lines = sec.split('\n');
    const name = lines[0].trim();
    if (!name) return;

    let type = 'Предмет';
    let image = '';

    lines.forEach(line => {
        if (line.includes('- **Тип / Категорія:**')) {
            type = line.replace('- **Тип / Категорія:**', '').trim();
        }
        if (line.includes('- **Картинка:**')) {
            const match = line.match(/`([^`]+)`/);
            if (match) image = match[1];
        }
    });

    itemInfoMap.set(name.toLowerCase(), { type, image });
});

console.log(`Parsed ${itemInfoMap.size} items from ITEMS_SUMMARY.md`);

// 2. Update js/data/loot.js
let lootCode = fs.readFileSync('js/data/loot.js', 'utf8');
// Evaluate LOOT_DATA
const sandboxLoot = { LOOT_DATA: null };
require('vm').runInNewContext(lootCode + '; this.LOOT_DATA = LOOT_DATA;', sandboxLoot);
let lootData = sandboxLoot.LOOT_DATA;

let lootUpdatedCount = 0;
lootData.forEach(biome => {
    if (biome.items) {
        biome.items.forEach(item => {
            const info = itemInfoMap.get(item.name.toLowerCase());
            if (info) {
                if (info.type && info.type !== 'Предмет' && info.type !== 'Інгредієнт') {
                    item.type = info.type;
                    lootUpdatedCount++;
                }
                if (info.image && !info.image.includes('anvil')) {
                    item.image = info.image;
                }
            }
        });
    }
});

const newLootCode = 'const LOOT_DATA = ' + JSON.stringify(lootData, null, 4) + ';\n';
fs.writeFileSync('js/data/loot.js', newLootCode, 'utf8');
console.log(`Updated js/data/loot.js: ${lootUpdatedCount} items updated.`);

// 3. Update js/data/recipes.js
let recipesCode = fs.readFileSync('js/data/recipes.js', 'utf8');
const sandboxRecipes = { RECIPES_DATA: null };
require('vm').runInNewContext(recipesCode + '; this.RECIPES_DATA = RECIPES_DATA;', sandboxRecipes);
let recipesData = sandboxRecipes.RECIPES_DATA;

let recipesUpdatedCount = 0;
recipesData.forEach(recipe => {
    if (recipe.output) {
        const info = itemInfoMap.get(recipe.output.name.toLowerCase());
        if (info) {
            if (info.type && info.type !== 'Предмет' && info.type !== 'Інгредієнт') {
                recipe.category = info.type;
                recipesUpdatedCount++;
            }
            if (info.image && !info.image.includes('anvil')) {
                recipe.output.image = info.image;
                recipe.image = info.image;
            }
        }
    }
    if (recipe.ingredients) {
        recipe.ingredients.forEach(ing => {
            const info = itemInfoMap.get(ing.name.toLowerCase());
            if (info && info.image && !info.image.includes('anvil')) {
                ing.image = info.image;
            }
        });
    }
});

const newRecipesCode = 'const RECIPES_DATA = ' + JSON.stringify(recipesData, null, 4) + ';\n';
fs.writeFileSync('js/data/recipes.js', newRecipesCode, 'utf8');
console.log(`Updated js/data/recipes.js: ${recipesUpdatedCount} recipes updated.`);
console.log('✓ All data files successfully synchronized with ITEMS_SUMMARY.md!');
