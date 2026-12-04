const fs = require('fs');

// 1. Load loot data to get item -> image mapping
const lootCode = fs.readFileSync('js/data/loot.js', 'utf8');
const lootSandbox = {};
require('vm').runInNewContext(lootCode + '\nthis.LOOT_DATA = LOOT_DATA;', lootSandbox);
const lootData = lootSandbox.LOOT_DATA;

const itemImageMap = {};
lootData.forEach(biome => {
    biome.items.forEach(item => {
        if (item.name && item.image) {
            itemImageMap[item.name.toLowerCase().trim()] = item.image;
        }
    });
});

// Add extra manual mappings if needed
itemImageMap['алмазний пил'] = 'img/res/almaz-valyuta.png';
itemImageMap['алмаз'] = 'img/res/almaz-valyuta.png';
itemImageMap['бронзовий злиток'] = 'img/res/bronze-bar.png';
itemImageMap['міха'] = 'img/res/furs-1.png';
itemImageMap['хутро'] = 'img/res/furs-1.png';
itemImageMap['форма'] = 'img/res/01-chest-human.png';
itemImageMap['бронзова заготовка'] = 'img/res/bronze-bar.png';

// 2. Load recipes data
const recipesCode = fs.readFileSync('js/data/recipes.js', 'utf8');
const recipesSandbox = {};
require('vm').runInNewContext(recipesCode + '\nthis.RECIPES_DATA = RECIPES_DATA;', recipesSandbox);
let recipes = recipesSandbox.RECIPES_DATA;

// 3. Process each recipe
recipes.forEach(r => {
    // Name replacements
    let name = r.name;
    if (name === 'Хутро') name = 'Міха';
    if (name === 'Кристал-ембріон') name = 'Кристал ембріон';
    if (name === 'Скриня зачатку') name = 'Ящик зачатків';
    if (name === 'Судина інкубації') name = 'Сосуд інкубації';
    r.name = name;

    if (r.output) {
        let outName = r.output.name;
        if (outName === 'Хутро') outName = 'Міха';
        if (outName === 'Кристал-ембріон') outName = 'Кристал ембріон';
        if (outName === 'Скриня зачатку') outName = 'Ящик зачатків';
        if (outName === 'Судина інкубації') outName = 'Сосуд інкубації';
        r.output.name = outName;

        const lowerOut = outName.toLowerCase().trim();
        if (itemImageMap[lowerOut]) {
            r.output.image = itemImageMap[lowerOut];
        }
    }

    if (r.ingredients) {
        r.ingredients.forEach(ing => {
            let ingName = ing.name;
            if (ingName === 'Хутро') ingName = 'Міха';
            if (ingName === 'Кристал-ембріон') ingName = 'Кристал ембріон';
            if (ingName === 'Скриня зачатку') ingName = 'Ящик зачатків';
            if (ingName === 'Судина інкубації') ingName = 'Сосуд інкубації';
            ing.name = ingName;

            const lowerIng = ingName.toLowerCase().trim();
            if (itemImageMap[lowerIng]) {
                ing.image = itemImageMap[lowerIng];
            }
        });
    }
});

// 4. Save updated recipes
const outputText = `const RECIPES_DATA = ${JSON.stringify(recipes, null, 4)};\nif (typeof module !== 'undefined') module.exports = RECIPES_DATA;\n`;
fs.writeFileSync('js/data/recipes.js', outputText, 'utf8');
console.log('Successfully updated recipes with requested name changes and loot images!');
