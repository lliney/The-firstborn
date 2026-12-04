const fs = require('fs');
const files = fs.readdirSync('img/res');
console.log('Total files in img/res:', files.length);

const keywords = ['birch', 'bamboo', 'log', 'wood', 'chest', 'scroll', 'coin', 'token', 'star', 'human', 'tree', 'oak', 'pine', 'mahogany', 'teak', 'redwood', 'cedar', 'recipe'];
const matches = files.filter(f => keywords.some(k => f.toLowerCase().includes(k)));
console.log('Matches:', matches);

fs.writeFileSync('biome_matches.json', JSON.stringify({ matches, all: files }, null, 2));
