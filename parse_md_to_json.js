const fs = require('fs');

const content = fs.readFileSync('ITEMS_SUMMARY.md', 'utf8');
const sections = content.split(/^## \d+\.\s+/gm).slice(1);

const items = [];

sections.forEach(sec => {
    const lines = sec.split('\n');
    const name = lines[0].trim();
    if (!name) return;

    let type = 'Предмет';
    let image = 'img/res/anvil-1.png';
    let rarityColor = '#475569';

    lines.forEach(line => {
        if (line.includes('- **Тип / Категорія:**')) {
            type = line.replace('- **Тип / Категорія:**', '').trim();
        }
        if (line.includes('- **Картинка:**')) {
            const match = line.match(/`([^`]+)`/);
            if (match) image = match[1];
        }
        if (line.includes('- **Рідкість:**')) {
            const match = line.match(/`([^`]+)`/g);
            if (match && match.length > 1) {
                rarityColor = match[1].replace(/`/g, '').trim();
            } else if (match && match.length === 1) {
                rarityColor = match[0].replace(/`/g, '').trim();
            }
        }
    });

    items.push({
        name,
        image,
        type,
        rarityColor
    });
});

fs.writeFileSync('ITEMS_SUMMARY.json', JSON.stringify(items, null, 2), 'utf8');
console.log(`Successfully parsed ${items.length} items from ITEMS_SUMMARY.md into ITEMS_SUMMARY.json`);
