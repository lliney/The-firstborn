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

// 2. Iteratively compute recipe and item depths
let changed = true;
let iterations = 0;

while (changed && iterations < 20) {
    changed = false;
    iterations++;

    RECIPES_DATA.forEach(recipe => {
        if (!recipe.output || !recipe.ingredients) return;
        const outName = recipe.output.name.toLowerCase().trim();

        // Find max depth of ingredients
        let maxIngDepth = 0;
        let allIngredientsKnown = true;

        for (const ing of recipe.ingredients) {
            const ingName = ing.name.toLowerCase().trim();
            if (itemDepths.has(ingName)) {
                maxIngDepth = Math.max(maxIngDepth, itemDepths.get(ingName));
            } else {
                // If an ingredient is neither from biomes nor crafted yet, assume depth 0 or unknown
                // (e.g. tools like anvil, saw, pickaxe which might be obtained from biomes or starter)
                maxIngDepth = Math.max(maxIngDepth, 0);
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

// Assign default tier 1 if not set
RECIPES_DATA.forEach(r => {
    if (!r._tier) r._tier = 1;
});

// Sort recipes by tier ascending, then category, then name
RECIPES_DATA.sort((a, b) => {
    if (a._tier !== b._tier) {
        return a._tier - b._tier; // Simplest first
    }
    if (a.category !== b.category) {
        return a.category.localeCompare(b.category);
    }
    return a.name.localeCompare(b.name);
});

console.log(`Sorted ${RECIPES_DATA.length} recipes by logical progression tier.`);
RECIPES_DATA.slice(0, 15).forEach(r => {
    console.log(`Tier ${r._tier}: [${r.category}] ${r.name} (Ingredients: ${r.ingredients.map(i => i.name).join(', ')})`);
});
