const fs = require('fs');

const SPECIFIC_REPLACEMENTS = {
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
    "Никелевая руда": "Нікелева руда"
};

// Read LOOT_SUMMARY.md for images
const summary = fs.readFileSync('LOOT_SUMMARY.md', 'utf8');
const itemImageMap = {};
const rowRegex = /\|\s*\*\*(.*?)\*\*\s*\|\s*.*?\s*\|\s*.*?\s*\|\s*.*?\s*\|\s*.*?\s*\|\s*`(.*?)`\s*\|/g;
let m;
while ((m = rowRegex.exec(summary)) !== null) {
    const name = m[1].toLowerCase().trim();
    const image = m[2].trim();
    if (!itemImageMap[name]) itemImageMap[name] = image;
}

const recipesCode = fs.readFileSync('js/data/recipes.js', 'utf8');
const sandbox = {};
require('vm').runInNewContext(recipesCode + '\nthis.RECIPES_DATA = RECIPES_DATA;', sandbox);
let recipes = sandbox.RECIPES_DATA;

function fixItem(item) {
    let name = (item.name || '').trim();
    for (const [rus, ukr] of Object.entries(SPECIFIC_REPLACEMENTS)) {
        if (name === rus) { name = ukr; break; }
    }
    item.name = name;
    item.image = itemImageMap[name.toLowerCase()] || "";
}

recipes.forEach(r => {
    for (const [rus, ukr] of Object.entries(SPECIFIC_REPLACEMENTS)) {
        if (r.name === rus) { r.name = ukr; break; }
    }
    if (r.output) fixItem(r.output);
    if (r.ingredients) r.ingredients.forEach(fixItem);
});

fs.writeFileSync('js/data/recipes.js', `const RECIPES_DATA = ${JSON.stringify(recipes, null, 4)};\nif (typeof module !== 'undefined') module.exports = RECIPES_DATA;\n`, 'utf8');
console.log('✓ Done');
