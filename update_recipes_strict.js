const fs = require('fs');

// 1. Read LOOT_SUMMARY.md to build the authoritative map
const summary = fs.readFileSync('LOOT_SUMMARY.md', 'utf8');
const itemImageMap = {};

// Regex to find table rows | **Name** | ... | `path` |
const rowRegex = /\|\s*\*\*(.*?)\*\*\s*\|\s*.*?\s*\|\s*.*?\s*\|\s*.*?\s*\|\s*.*?\s*\|\s*`(.*?)`\s*\|/g;

let match;
while ((match = rowRegex.exec(summary)) !== null) {
    const name = match[1].toLowerCase().trim();
    const image = match[2].trim();
    // Only map if we haven't mapped it, or if it's a "better" path
    if (!itemImageMap[name] || !itemImageMap[name].includes('res/')) {
        itemImageMap[name] = image;
    }
}

// 2. Load recipes data
const recipesCode = fs.readFileSync('js/data/recipes.js', 'utf8');
const recipesSandbox = {};
require('vm').runInNewContext(recipesCode + '\nthis.RECIPES_DATA = RECIPES_DATA;', recipesSandbox);
let recipes = recipesSandbox.RECIPES_DATA;

// 3. Process each recipe to apply authoritative images OR leave empty
recipes.forEach(r => {
    // Helper to update item image
    const updateImage = (item) => {
        const name = item.name.toLowerCase().trim();
        if (itemImageMap[name]) {
            item.image = itemImageMap[name];
        } else {
            // No image found, set to empty to indicate it needs attention
            item.image = ""; 
        }
    };

    updateImage(r.output);
    r.ingredients.forEach(updateImage);
});

// 4. Save updated recipes
const outputText = `const RECIPES_DATA = ${JSON.stringify(recipes, null, 4)};\nif (typeof module !== 'undefined') module.exports = RECIPES_DATA;\n`;
fs.writeFileSync('js/data/recipes.js', outputText, 'utf8');
console.log('Successfully updated recipes! Images not found in LOOT_SUMMARY.md are now empty.');
