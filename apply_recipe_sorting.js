const fs = require('fs');

const lootCode = fs.readFileSync('js/data/loot.js', 'utf8');
const recipesCode = fs.readFileSync('js/data/recipes.js', 'utf8');

const sandbox = {};
require('vm').runInNewContext(lootCode + '\n' + recipesCode + '\n this.LOOT_DATA = LOOT_DATA; this.RECIPES_DATA = RECIPES_DATA;', sandbox);

const LOOT_DATA = sandbox.LOOT_DATA;
const RECIPES_DATA = sandbox.RECIPES_DATA;

// 1. Identify all items that drop from biomes (depth 0)
const itemDepths = new Map();

LOOT_DATA.forEach(biome => {
    if (biome.items) {
        biome.items.forEach(item => {
            itemDepths.set(item.name.toLowerCase().trim(), 0);
        });
    }
});

// Also add basic tools/starter items to depth 0
const starterItems = ['кайло', 'пила', 'ступа', 'дубильний набір', 'косторізний набір', 'наковальня', 'збірний верстак', 'інструмент для огранювання', 'грибоварня', 'сховище горнів'];
starterItems.forEach(i => itemDepths.set(i, 0));

// 2. Iteratively compute recipe and item depths
let changed = true;
let iterations = 0;

while (changed && iterations < 30) {
    changed = false;
    iterations++;

    RECIPES_DATA.forEach(recipe => {
        if (!recipe.output || !recipe.ingredients) return;
        const outName = recipe.output.name.toLowerCase().trim();

        let maxIngDepth = 0;
        for (const ing of recipe.ingredients) {
            const ingName = ing.name.toLowerCase().trim();
            if (itemDepths.has(ingName)) {
                maxIngDepth = Math.max(maxIngDepth, itemDepths.get(ingName));
            }
        }

        const recipeDepth = maxIngDepth + 1;

        if (!itemDepths.has(outName) || itemDepths.get(outName) < recipeDepth) {
            itemDepths.set(outName, recipeDepth);
            recipe._tier = recipeDepth;
            changed = true;
        } else if (!recipe._tier) {
            recipe._tier = recipeDepth;
        }
    });
}

RECIPES_DATA.forEach(r => {
    if (!r._tier) r._tier = 1;
});

// Sort recipes by tier ascending, then category, then name
RECIPES_DATA.sort((a, b) => {
    if (a._tier !== b._tier) {
        return a._tier - b._tier;
    }
    if (a.category !== b.category) {
        return a.category.localeCompare(b.category);
    }
    return a.name.localeCompare(b.name);
});

// Remove temporary _tier property before saving to json
const cleanRecipes = RECIPES_DATA.map(r => {
    const { _tier, ...rest } = r;
    return rest;
});

const newCode = 'const RECIPES_DATA = ' + JSON.stringify(cleanRecipes, null, 4) + ';\n';
fs.writeFileSync('js/data/recipes.js', newCode, 'utf8');
console.log(`Successfully sorted ${cleanRecipes.length} recipes by logical progression tier and updated js/data/recipes.js!`);
