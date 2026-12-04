const fs = require('fs');

const RUS_TO_UKR = JSON.parse(fs.readFileSync('dictionary.json', 'utf8'));

function translateStr(str) {
    if (!str) return str;
    let res = str;
    for (const [rus, ukr] of Object.entries(RUS_TO_UKR)) {
        res = res.split(rus).join(ukr);
    }
    return res;
}

const dataText = fs.readFileSync('js/data/recipes.js', 'utf8');
const dataPrefix = 'const RECIPES_DATA = ';
const startIdx = dataText.indexOf(dataPrefix);
if (startIdx !== -1) {
    let recipes = [];
    const sandbox = {};
    require('vm').runInNewContext(dataText + '\nthis.RECIPES_DATA = RECIPES_DATA;', sandbox);
    recipes = sandbox.RECIPES_DATA;

    recipes.forEach(r => {
        r.name = translateStr(r.name);
        if (r.category === 'Сундуки') r.category = 'Скрині';
        if (r.category === 'Усилювачі') r.category = 'Підсилювачі';
        
        if (r.output) {
            r.output.name = translateStr(r.output.name);
        }
        if (r.ingredients) {
            r.ingredients.forEach(i => {
                i.name = translateStr(i.name);
            });
        }
        r.description = `Офіційний рецепт крафту (${r.category}). Шанс успіху: ${r.chance}.`;
    });

    const outputText = `const RECIPES_DATA = ${JSON.stringify(recipes, null, 4)};\nif (typeof module !== 'undefined') module.exports = RECIPES_DATA;\n`;
    fs.writeFileSync('js/data/recipes.js', outputText, 'utf8');
    console.log('Successfully translated', recipes.length, 'recipes to Ukrainian and updated categories/names!');
} else {
    console.log('Error: const RECIPES_DATA not found');
}
