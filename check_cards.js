const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const count = (html.match(/<div class="item-card/g) || []).length;
console.log('✅ Знайдено карток у index.html:', count);
