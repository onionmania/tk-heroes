const fs = require('fs');
eval(fs.readFileSync('src/data.js', 'utf8') + ';global.G_=GENERALS;global.F_=FACTIONS;');
fs.writeFileSync('tools/generals.json', JSON.stringify({ G: global.G_, F: global.F_ }));
console.log(Object.keys(global.G_).length);
