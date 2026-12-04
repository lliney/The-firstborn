const fs = require('fs');
const html = fs.readFileSync('Рецепты _ FirstbornWiki.html', 'utf8');
const matches = html.match(/src="\/uploads\/res\/([^"]+)"/g) || [];
const unique = [...new Set(matches.map(m => m.match(/\/uploads\/res\/([^"]+)/)[1]))];
console.log('Unique wiki image files count:', unique.length);
console.log(unique.slice(0, 35));
