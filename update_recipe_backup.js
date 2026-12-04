const fs = require('fs');

const recipesCode = fs.readFileSync('js/data/recipes.js', 'utf8');
const lootCode = fs.readFileSync('js/loot.js', 'utf8');

const sandbox = {
    document: {
        addEventListener: () => {},
        getElementById: () => null
    }
};

require('vm').runInNewContext(lootCode + '\n' + recipesCode + '\nthis.RECIPES_DATA = RECIPES_DATA; this.getRarityColor = getRarityColor;', sandbox);

const recipes = sandbox.RECIPES_DATA;
const getRarityColor = sandbox.getRarityColor;

// Нормалізація кольору до стандарту (верхній регістр)
function normalizeColor(color) {
    if (!color) return '#FFFFFF';
    return color.toUpperCase();
}

function getRarityLabel(color) {
    const normalized = normalizeColor(color);
    if (normalized === '#FFFFFF') return 'Біла (#FFFFFF)';
    if (normalized === '#03C20D') return 'Зелена (#03C20D)';
    if (normalized === '#0080FF') return 'Синя / Блакитна (#0080FF)';
    if (normalized === '#9C27B0') return 'Фіолетова (#9C27B0)';
    if (normalized === '#FF8000') return 'Помаранчева (#FF8000)';
    if (normalized === '#FFD700') return 'Жовта (#FFD700)';
    if (normalized === '#76FF03') return 'Салатова (#76FF03)';
    if (normalized === '#00BCD4') return 'Бірюзова (#00BCD4)';
    if (normalized === '#FF007F') return 'Рожева (#FF007F)';
    if (normalized === '#FF0000') return 'Червона (#FF0000)';
    return `Невідома (${normalized})`;
}

let md = '# База даних рецептів крафту (Резервна копія)\n\n';
md += 'Формат: **Назва** | **Картинка** | **Рідкість** | **Шанс отримання** | **Інгредієнти (назва та кількість)**\n\n';

recipes.forEach((r, index) => {
    const num = index + 1;
    const rarityColor = getRarityColor('', r.output.name);
    const rarityLabel = getRarityLabel(rarityColor);
    
    md += `### ${num}. ${r.name}\n`;
    md += `- **Категорія:** ${r.category}\n`;
    md += `- **Картинка:** \`${r.output.image}\`\n`;
    md += `- **Рідкість:** ${rarityLabel}\n`;
    md += `- **Шанс успіху:** ${r.chance}\n`;
    
    if (r.ingredients && r.ingredients.length > 0) {
        const ingStr = r.ingredients.map(ing => `${ing.name} (${ing.count}) [${ing.image}]`).join(', ');
        md += `- **Інгредієнти:** ${ingStr}\n`;
    } else {
        md += `- **Інгредієнти:** Відсутні\n`;
    }
    
    md += `\n`;
});

fs.writeFileSync('recipe_database_backup.md', md, 'utf8');
console.log('Successfully updated recipe_database_backup.md with', recipes.length, 'recipes!');
