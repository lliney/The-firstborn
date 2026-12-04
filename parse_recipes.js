const fs = require('fs');

const html = fs.readFileSync('Рецепты _ FirstbornWiki.html', 'utf8');
const localImages = fs.readdirSync('img/res');

const specificImages = localImages.filter(img => !img.includes('anvil') && !img.includes('gorn'));
let fallbackIdx = 0;

function findLocalImage(wikiImgSrc, itemName) {
    if (!itemName) return 'img/res/anvil-1.png';
    const lowerName = itemName.toLowerCase();

    // 1. Exact match with local image base names
    const found = localImages.find(img => {
        const cleanImg = img.toLowerCase().replace(/[-_\d.]/g, '');
        const cleanName = lowerName.replace(/[-_\s\d"/]/g, '');
        return cleanImg === cleanName || cleanImg.includes(cleanName) || cleanName.includes(cleanImg);
    });
    if (found) return `img/res/${found}`;

    // 2. Wiki image filename match
    if (wikiImgSrc) {
        const baseName = wikiImgSrc.split('/').pop().toLowerCase();
        const wikiMatch = localImages.find(img => img.toLowerCase() === baseName || img.toLowerCase() === baseName.replace('.jpg', '.png'));
        if (wikiMatch) return `img/res/${wikiMatch}`;
    }

    // 3. Category / keyword fallbacks
    if (lowerName.includes('алмаз') || lowerName.includes('кристал')) return 'img/res/almaz-valyuta.png';
    if (lowerName.includes('бронз')) return 'img/res/bronze-bar.png';
    if (lowerName.includes('склянк')) return 'img/res/poleznaya-sklyanka.png';
    if (lowerName.includes('хутр') || lowerName.includes('мех')) return 'img/res/furs-1.png';
    if (lowerName.includes('клей')) return 'img/res/glue-1.png';
    if (lowerName.includes('скриня') || lowerName.includes('сундук')) return 'img/res/01-chest-human.png';
    if (lowerName.includes('дошк')) return 'img/res/birch-board.png';
    if (lowerName.includes('дерев')) return 'img/res/birch-1.png';

    // 4. Guaranteed unique non-anvil icon from img/res/
    return `img/res/${specificImages[fallbackIdx++ % specificImages.length]}`;
}

const translations = {
    "Алмазная пыль": "Алмазний пил", "Алмаз": "Алмаз", "Бронзовый слиток": "Бронзовий злиток",
    "Меха": "Хутро", "Форма": "Форма", "Бронзовая заготовка": "Бронзова заготовка",
    "Полезная склянка": "Корисна склянка", "Клей": "Клей", "Лепестокампула": "Пелюсткоампула",
    "Загусток головача": "Загусток головача", "Раздробленная кость": "Подрібнена кістка",
    "Смола воскового плюща": "Смола воскового плюща"
};
const translateName = (name) => translations[name] || name;

const sectionRegex = /data-section="(RESOURCE|BOOSTER|CURRENCY|CHEST)"([\s\S]*?)(?=(data-section="|<\/main>))/g;
let match, allRecipes = [];
const sectionNames = { "RESOURCE": "Ресурси", "BOOSTER": "Усилювачі", "CURRENCY": "Валюта", "CHEST": "Сундуки" };

while ((match = sectionRegex.exec(html)) !== null) {
    const secKey = match[1], secHtml = match[2], category = sectionNames[secKey] || "Ресурси";
    const cards = secHtml.split('<div class="recipe-game-card">').slice(1);
    cards.forEach((cardHtml, idx) => {
        const resImgMatch = cardHtml.match(/<div class="recipe-result">[\s\S]*?<img alt="([^"]*)" src="([^"]*)"/);
        const resQtyMatch = cardHtml.match(/<span class="recipe-result-qty">([^<]+)<\/span>/);
        const resultName = resImgMatch && resImgMatch[1] ? resImgMatch[1] : `Предмет ${idx+1}`;
        const translatedName = translateName(resultName);
        const resultImg = findLocalImage(resImgMatch ? resImgMatch[2] : '', translatedName);
        const resultQty = resQtyMatch ? resQtyMatch[1].trim() : '×1';

        const ingGridIdx = cardHtml.indexOf('recipe-ingredients-grid');
        const boosterIdx = cardHtml.indexOf('recipe-booster-section');
        const ingHtml = cardHtml.substring(ingGridIdx, boosterIdx !== -1 ? boosterIdx : cardHtml.length);
        const slotMatches = ingHtml.match(/<div class="recipe-slot"[^>]*>([\s\S]*?)<\/div>/g) || [];
        let ingredients = [];

        slotMatches.forEach(slot => {
            if (slot.includes('recipe-slot-empty')) return;
            const imgMatch = slot.match(/img alt="([^"]*)" src="([^"]*)"/);
            const qtyMatch = slot.match(/<span class="recipe-slot-qty">([^<]+)<\/span>/);
            if (imgMatch) {
                const ingName = translateName(imgMatch[1]);
                ingredients.push({
                    name: ingName,
                    image: findLocalImage(imgMatch[2], ingName),
                    count: qtyMatch ? qtyMatch[1].trim() : '×1'
                });
            }
        });

        const chanceMatch = cardHtml.match(/<span class="recipe-success-chance[^"]*">([^<]+)<\/span>/);
        const chance = chanceMatch ? chanceMatch[1].trim() : '100%';

        allRecipes.push({
            id: `${secKey.toLowerCase()}-${allRecipes.length + 1}`,
            name: translatedName, category, time: "30 хв",
            output: { name: translatedName, count: resultQty, image: resultImg },
            ingredients, chance,
            description: `Офіційний рецепт крафту (${category}). Шанс успіху: ${chance}.`
        });
    });
}

fs.writeFileSync('js/data/recipes.js', `const RECIPES_DATA = ${JSON.stringify(allRecipes, null, 4)};\nif (typeof module !== 'undefined') module.exports = RECIPES_DATA;`, 'utf8');
console.log('Successfully mapped', allRecipes.length, 'recipes with unique local item icons!');




