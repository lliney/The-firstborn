/**
 * Вставка згенерованої HTML-розмітки предметів в index.html
 */

const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');
const itemsHtml = fs.readFileSync('generated_items.html', 'utf8');

// Знаходимо секцію items та замінюємо вміст контейнера
const containerStart = html.indexOf('<div id="items-container" class="items-grid">');
const containerEnd = html.indexOf('</div>', containerStart);

if (containerStart === -1 || containerEnd === -1) {
    console.log('❌ Не знайдено контейнер');
    process.exit(1);
}

// Зберігаємо всю розмітку до відкриваючого тега + тег
const before = html.slice(0, containerStart + '<div id="items-container" class="items-grid">'.length);
// Зберігаємо все після закриваючого тега контейнера
const after = html.slice(containerEnd);

const newHtml = before + '\n' + itemsHtml + '\n            ' + after;

fs.writeFileSync('index.html', newHtml, 'utf8');
console.log('✅ Оновлено index.html зі статичною розміткою');
console.log('   Вставлено 158 предметів');

