const fs = require('fs');

const filesToUpdate = [
    'js/data/recipes.js',
    'js/loot.js',
    'ITEMS_SUMMARY.md',
    'ITEMS_SUMMARY.json',
    'recipe_database_backup.md',
    'Рецепты _ FirstbornWiki.html'
];

filesToUpdate.forEach(filePath => {
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        let updated = content.replace(/Сборочный верстак/g, 'Збірний верстак');
        updated = updated.replace(/сборочный верстак/g, 'збірний верстак');
        if (content !== updated) {
            fs.writeFileSync(filePath, updated, 'utf8');
            console.log(`Updated ${filePath}`);
        }
    }
});

console.log('✓ Successfully replaced "Сборочный верстак" with "Збірний верстак" across all files!');

