const fs = require('fs');

const MAPPINGS = {
    // New ones
    "Улитка": "Равлик",
    "Угорь": "Вугор",
    "Удильщик": "Удільщик",
    "Костяная кисть": "Кістяна кисть",
    "Необработанный янтарь": "Необроблений янтар",
    "Необработанный рубин": "Необроблений рубін",
    "Необработанный сапфир": "Необроблений сапфір",
    "Необработанный изумруд": "Необроблений ізумруд",
    "Медная руда": "Мідна руда",
    "Золотая руда": "Золота руда",
    "Оловянная руда": "Олов'яна руда",
    "Никелевая руда": "Нікелева руда",
    // Previous ones
    "Костяной хвост": "Кістяний хвіст",
    "Пелюсткоампула": "Листок-ампула",
    "Роза": "Троянда",
    "Подшипник": "Підшипник",
    "Сердце механизма": "Серце механізму",
    "Шестерёнка": "Шестерня",
    "Деталь корпуса": "Деталь корпусу",
    "Болты": "Болти",
    "Звездовик": "Зірковик",
    "Мутинус равенелли": "Мутінус равенеллі",
    "Гиднеллум пека": "Гіднелум пека",
    "Млечник голубой": "Молочник блакитний"
};

// 1. Read LOOT_SUMMARY.md to build the authoritative map
const summary = fs.readFileSync('LOOT_SUMMARY.md', 'utf8');
const itemImageMap = {};

const rowRegex = /\|\s*\*\*(.*?)\*\*\s*\|\s*.*?\s*\|\s*.*?\s*\|\s*.*?\s*\|\s*.*?\s*\|\s*`(.*?)`\s*\|/g;
let match;
while ((match = rowRegex.exec(summary)) !== null) {
    const name = match[1].toLowerCase().trim();
    const image = match[2].trim();
    if (!itemImageMap[name] || !itemImageMap[name].includes('res/')) {
        itemImageMap[name] = image;
    }
}

// 2. Load recipes data
const recipesCode = fs.readFileSync('js/data/recipes.js', 'utf8');
const recipesSandbox = {};
require('vm').runInNewContext(recipesCode + '\nthis.RECIPES_DATA = RECIPES_DATA;', recipesSandbox);
let recipes = recipesSandbox.RECIPES_DATA;

// 3. Process each recipe
recipes.forEach(r => {
    const processItem = (item) => {
        if (!item.name) return;
        let name = item.name.trim();

        // Check for mapping
        for (const [rus, ukr] of Object.entries(MAPPINGS)) {
            if (name === rus || name.toLowerCase() === rus.toLowerCase()) {
                name = ukr;
                break;
            }
        }
        item.name = name;

        // Map image
        const lowerName = name.toLowerCase().trim();
        if (itemImageMap[lowerName]) {
            item.image = itemImageMap[lowerName];
        } else {
            // Keep as empty if not found in loot
            item.image = "";
        }
    };

    // Update root name if it matches
    for (const [rus, ukr] of Object.entries(MAPPINGS)) {
        if (r.name && (r.name.trim() === rus || r.name.trim().toLowerCase() === rus.toLowerCase())) {
            r.name = ukr;
            break;
        }
    }

    if (r.output) processItem(r.output);
    if (r.ingredients) r.ingredients.forEach(processItem);
});

// 4. Save updated recipes
const outputText = `const RECIPES_DATA = ${JSON.stringify(recipes, null, 4)};\nif (typeof module !== 'undefined') module.exports = RECIPES_DATA;\n`;
fs.writeFileSync('js/data/recipes.js', outputText, 'utf8');
console.log('Successfully applied name changes and updated images for recipes!');
