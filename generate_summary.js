const fs = require('fs');

const lootData = fs.readFileSync('js/data/loot.js', 'utf8');
const lootJs = fs.readFileSync('js/loot.js', 'utf8');

const sandbox = {
    document: {
        addEventListener: () => {},
        getElementById: () => null
    }
};

require('vm').runInNewContext(lootData + '\n' + lootJs + '\nthis.LOOT_DATA = LOOT_DATA; this.getRarityColor = getRarityColor;', sandbox);

const LOOT_DATA = sandbox.LOOT_DATA;
const getRarityColor = sandbox.getRarityColor;

let markdownOutput = '# Повний список луту за біомами (Firstborn)\n\n';
markdownOutput += '_Дата створення: ' + new Date().toLocaleDateString('uk-UA') + '_\n\n';
markdownOutput += '**Всього біомів:** ' + LOOT_DATA.length + '\n\n';
markdownOutput += '**Всього предметів:** ' + LOOT_DATA.reduce((sum, b) => sum + b.items.length, 0) + '\n\n';
markdownOutput += '---\n\n';

LOOT_DATA.forEach(biome => {
    markdownOutput += `## ${biome.biome}\n\n`;
    if (biome.description) {
        markdownOutput += `*${biome.description}*\n\n`;
    }
    markdownOutput += `| Назва | Тип | Шанс | Рідкість | Колір | Зображення |\n`;
    markdownOutput += `| :--- | :--- | :---: | :--- | :---: | :--- |\n`;

    biome.items.forEach(item => {
        const color = getRarityColor(item.type, item.name).toUpperCase();
        let rarityName = 'Невідомо';
        if (color === '#FFFFFF') rarityName = 'Біла';
        else if (color === '#00FF00' || color === '#03C20D') rarityName = 'Зелена';
        else if (color === '#0080FF') rarityName = 'Блакитна';
        else if (color === '#9C27B0') rarityName = 'Фіолетова';
        else if (color === '#FF8000') rarityName = 'Помаранчева';
        else if (color === '#FFD700') rarityName = 'Жовта';
        else if (color === '#76FF03') rarityName = 'Салатова';
        else if (color === '#00BCD4') rarityName = 'Бірюзова';
        else if (color === '#FF007F') rarityName = 'Рожева';
        else if (color === '#FF0000') rarityName = 'Червона';

        markdownOutput += `| **${item.name}** | ${item.type} | ${item.dropRate} | ${rarityName} | \`${color}\` | \`${item.image}\` |\n`;
    });
    markdownOutput += `\n`;
});

fs.writeFileSync('LOOT_SUMMARY.md', markdownOutput, 'utf8');
console.log('✓ Повний звіт успішно збережено у файл LOOT_SUMMARY.md');


