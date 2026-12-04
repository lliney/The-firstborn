const fs = require('fs');

const content = fs.readFileSync('ITEMS_SUMMARY.md', 'utf8');
const sections = content.split(/^## \d+\.\s+/gm).slice(1);

const rarityMap = {};

sections.forEach(sec => {
    const lines = sec.split('\n');
    const name = lines[0].trim();
    if (!name) return;

    let rarityColor = '#FFFFFF';

    lines.forEach(line => {
        if (line.includes('- **Рідкість:**')) {
            const match = line.match(/`(#?[0-9a-fA-F]{3,6})`/);
            if (match) {
                rarityColor = match[1];
            }
        }
    });

    if (name) {
        rarityMap[name.toLowerCase()] = rarityColor;
    }
});

console.log(`Extracted ${Object.keys(rarityMap).length} rarity mappings from ITEMS_SUMMARY.md`);

let mappingsBlock = '';
const sortedKeys = Object.keys(rarityMap).sort((a, b) => a.localeCompare(b));
sortedKeys.forEach(key => {
    mappingsBlock += `    "${key}": "${rarityMap[key]}",\n`;
});

let lootCode = fs.readFileSync('js/loot.js', 'utf8');
const regex = /const mappings = \{[\s\S]*?\};/;
const newMappings = `const mappings = {\n${mappingsBlock}};`;

if (regex.test(lootCode)) {
    lootCode = lootCode.replace(regex, newMappings);
    fs.writeFileSync('js/loot.js', lootCode, 'utf8');
    console.log('✓ js/loot.js updated with complete rarity mappings from ITEMS_SUMMARY.md!');
} else {
    console.error('Could not find mappings block in js/loot.js');
}

