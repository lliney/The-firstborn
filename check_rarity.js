const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

// Шукаємо всі data-rarity атрибути
const rarities = {};
const matches = html.matchAll(/data-rarity="([^"]+)"/g);

for (const match of matches) {
    const color = match[1];
    rarities[color] = (rarities[color] || 0) + 1;
}

console.log('📊 Розподіл рідкості у index.html:');
Object.entries(rarities).sort((a, b) => b[1] - a[1]).forEach(([color, count]) => {
    console.log(`   ${color}: ${count} предметів`);
});

// Перевіряємо значення з фільтра
console.log('\n🔍 Значення у фільтрі рідкості:');
console.log('   #03c20d (lowercase)');
console.log('   #03C20D (uppercase)');

// Перевіряємо, які саме значення є в HTML
const greenLower = html.match(/data-rarity="#03c20d"/gi);
const greenUpper = html.match(/data-rarity="#03C20D"/gi);

console.log('\n✅ Фактичні значення в HTML:');
console.log(`   #03c20d (lowercase): ${greenLower ? greenLower.length : 0}`);
console.log(`   #03C20D (uppercase): ${greenUpper ? greenUpper.length : 0}`);
