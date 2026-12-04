/**
 * Оновлення ITEMS_SUMMARY.json з ITEMS_SUMMARY.md
 */

const fs = require('fs');

const content = fs.readFileSync('ITEMS_SUMMARY.md', 'utf8');
const sections = content.split('---');
const items = [];

sections.forEach(section => {
    if (!section.trim()) return;
    const lines = section.split('\n');
    let name = '', type = 'Предмет', image = 'img/res/anvil-1.png', rarityColor = '#475569';
    
    lines.forEach(line => {
        // Назва предмета (видаляємо номер на початку)
        if (line.startsWith('## ')) {
            name = line.replace('## ', '').replace(/^\d+\.\s*/, '').trim();
        }
        // Тип/Категорія
        if (line.includes('Тип / Категорія:')) {
            const parts = line.split(':');
            if (parts[1]) type = parts[1].trim();
        }
        // Картинка
        if (line.includes('Картинка:')) {
            const match = line.match(/`([^`]+)`/);
            if (match) image = match[1];
        }
        // Рідкість (колір)
        if (line.includes('Рідкість:')) {
            const match = line.match(/`#([0-9a-fA-F]{6})`/);
            if (match) rarityColor = '#' + match[1];
        }
    });
    
    if (name) {
        items.push({ 
            name, 
            image, 
            type, 
            rarityColor,
            sourceType: 'Інгредієнт',
            sources: [],
            biomes: [],
            craftable: false,
            usedInRecipes: 0
        });
    }
});

fs.writeFileSync('ITEMS_SUMMARY.json', JSON.stringify(items, null, 2), 'utf8');
console.log(`✅ Збережено ${items.length} предметів у ITEMS_SUMMARY.json`);

// Перевірка конкретних предметів
const checkItems = ['Необроблений аметист', 'Необроблений рубін', 'Необроблений сапфір'];
checkItems.forEach(itemName => {
    const found = items.find(i => i.name === itemName);
    if (found) {
        console.log(`✓ ${itemName}: ${found.rarityColor}`);
    } else {
        console.log(`✗ ${itemName}: не знайдено`);
    }
});
