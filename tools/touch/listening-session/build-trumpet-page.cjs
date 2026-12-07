// Dnew-brandenburg2-trumpet-3: builds the trumpet A/B listening page (one HTML with the four clips embedded as data: URIs).
// usage: node build-trumpet-page.cjs <out.html>   (reads data/sources/bach-1047/listening/page-template.html and the four mp3s there)
const fs = require('fs');
const d = __dirname + '/../../../data/sources/bach-1047/listening/';
const names = ['trumpet-A-band', 'trumpet-B-band', 'trumpet-A-alone', 'trumpet-B-alone'];
const src = names.map((n) => 'data:audio/mpeg;base64,' + fs.readFileSync(d + n + '.mp3').toString('base64'));
fs.writeFileSync(process.argv[2], fs.readFileSync(d + 'page-template.html', 'utf8').replace('/*SRC*/[]', JSON.stringify(src)));
console.log('built', process.argv[2]);
