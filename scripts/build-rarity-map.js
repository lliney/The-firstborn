const fs = require('fs');
const path = require('path');
const vm = require('vm');

function normalizeItemName(name) {
    return (name || '')
        .toLowerCase()
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/ё/g, 'е')
        .replace(/[’ʼ`]/g, "'");
}

function buildRarityMap() {
    const summaryPath = 'ITEMS_SUMMARY.json';
    if (!fs.existsSync(summaryPath)) {
        console.error(`Error: ${summaryPath} not found.`);
        process.exit(1);
    }

    const summaryData = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
    const map = {};
    const imageMap = {};

    for (const item of summaryData) {
        if (!item.name) continue;
        const normName = normalizeItemName(item.name);
        const color = (item.rarityColor || '#FFFFFF').toUpperCase();
        const image = item.image || '';

        if (map[normName] && map[normName] !== color) {
            console.error(`Collision error: Normalized name "${normName}" has multiple colors (${map[normName]} vs ${color})`);
            process.exit(1);
        }
        map[normName] = color;

        if (imageMap[normName] && imageMap[normName] !== image) {
            console.error(`Image collision error: Normalized name "${normName}" has multiple images (${imageMap[normName]} vs ${image})`);
            process.exit(1);
        }
        imageMap[normName] = image;
    }

    // Sort keys alphabetically for stable output and minimal diff
    const sortedKeys = Object.keys(map).sort();
    const sortedMap = {};
    for (const key of sortedKeys) {
        sortedMap[key] = map[key];
    }

    const sortedImageKeys = Object.keys(imageMap).sort();
    const sortedImageMap = {};
    for (const key of sortedImageKeys) {
        sortedImageMap[key] = imageMap[key];
    }

    // Collect unique names from recipes and loot
    const uniqueNames = new Set();

    // Read recipes.js
    if (fs.existsSync('js/data/recipes.js')) {
        const recipesCode = fs.readFileSync('js/data/recipes.js', 'utf8');
        const sandbox = {};
        vm.createContext(sandbox);
        vm.runInContext(recipesCode, sandbox);
        const recipes = sandbox.RECIPES_DATA;
        if (Array.isArray(recipes)) {
            for (const r of recipes) {
                if (r.output && r.output.name) uniqueNames.add(r.output.name);
                if (Array.isArray(r.ingredients)) {
                    for (const ing of r.ingredients) {
                        if (ing.name) uniqueNames.add(ing.name);
                    }
                }
            }
        }
    }

    // Read loot.js
    if (fs.existsSync('js/data/loot.js')) {
        const lootCode = fs.readFileSync('js/data/loot.js', 'utf8');
        const sandbox = {};
        vm.createContext(sandbox);
        vm.runInContext(lootCode, sandbox);
        const loot = sandbox.LOOT_DATA;
        if (Array.isArray(loot)) {
            for (const biome of loot) {
                if (Array.isArray(biome.items)) {
                    for (const item of biome.items) {
                        if (item.name) uniqueNames.add(item.name);
                    }
                }
            }
        }
    }

    const missingNames = [];
    for (const name of uniqueNames) {
        const norm = normalizeItemName(name);
        if (!sortedMap[norm]) {
            missingNames.push(name);
        }
    }

    const missingImages = [];
    for (const name of uniqueNames) {
        const norm = normalizeItemName(name);
        if (!sortedImageMap[norm] || !sortedImageMap[norm].trim()) {
            missingImages.push(name);
        }
    }

    // Check for items with unknown type outside TYPE_ORDER and TYPE_ALIASES
    const typeOrder = ['Ресурси', 'Підсилювачі', 'Валюта', 'Скрині', 'Виклик'];
    const typeAliases = { 'Скриня': 'Скрині', 'Матеріал': 'Ресурси', 'Інгредієнт': 'Ресурси' };
    const unknownTypeItems = [];
    for (const item of summaryData) {
        const t = item.type;
        if (t && !typeOrder.includes(t) && !typeAliases[t]) {
            unknownTypeItems.push({ name: item.name, type: t });
        }
    }
    console.log(`Кількість предметів з невідомим типом: ${unknownTypeItems.length}`);
    if (unknownTypeItems.length > 0) {
        console.warn('⚠️ Попередження: предмети з типом поза TYPE_ORDER і TYPE_ALIASES:', unknownTypeItems);
    } else {
        console.log('Список предметів з невідомим типом: []');
    }

    const outputPath = 'js/data/item-rarity-map.js';
    const fileContent = `/**
 * Згенеровано автоматично. Не редагувати вручну!
 */
window.FB_ITEM_RARITY = ${JSON.stringify(sortedMap, null, 4)};
`;
    fs.writeFileSync(outputPath, fileContent, 'utf8');

    const imageOutputPath = 'js/data/item-image-map.js';
    const imageFileContent = `/**
 * згенеровано, не редагувати
 */
window.FB_ITEM_IMAGE = ${JSON.stringify(sortedImageMap, null, 4)};
`;
    fs.writeFileSync(imageOutputPath, imageFileContent, 'utf8');

    console.log(`Кількість предметів у карті: ${Object.keys(sortedMap).length}`);
    console.log(`Кількість записів FB_ITEM_IMAGE: ${Object.keys(sortedImageMap).length}`);
    console.log(`Кількість унікальних назв у рецептах та луті, яких немає в карті: ${missingNames.length}`);
    if (missingNames.length > 0) {
        console.log('Список відсутніх назв:', missingNames);
    } else {
        console.log('Список відсутніх назв: []');
    }
    console.log('Список назв без зображення:', missingImages);
}

buildRarityMap();
