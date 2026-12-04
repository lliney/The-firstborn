const fs = require('fs');

// Load data
const lootCode = fs.readFileSync('js/data/loot.js', 'utf8');

// Extract only RARITY_COLORS and getRarityColor from loot.js
const lootJs = fs.readFileSync('js/loot.js', 'utf8');
const cutoff = lootJs.indexOf('function renderLoot');
const funcOnly = lootJs.substring(0, cutoff);

const sandbox = {};
require('vm').runInNewContext(lootCode + '\n' + funcOnly + '\nthis.LOOT_DATA = LOOT_DATA; this.getRarityColor = getRarityColor; this.RARITY_COLORS = RARITY_COLORS;', sandbox);

const rc = sandbox.RARITY_COLORS;
function rarityNum(name) {
    const c = sandbox.getRarityColor('', name);
    for (let k in rc) { if (rc[k] === c) return k; }
    return '?';
}

function rarityName(name) {
    const map = {1:'Біла',2:'Зелена',3:'Блакитна',4:'Фіолетова',5:'Помаранчева',6:'Жовта',7:'Салатова',8:'Бірюзова',9:'Рожева',10:'Червона'};
    return map[rarityNum(name)] || '?';
}

sandbox.LOOT_DATA.forEach(b => {
    console.log('\n=== ' + b.biome + ' ===');
    b.items.forEach(i => {
        const rn = rarityNum(i.name);
        const rname = rarityName(i.name);
        console.log(rn + ' | ' + rname + ' | ' + i.name + ' | ' + i.type + ' | ' + i.dropRate);
    });
});
