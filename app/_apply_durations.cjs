const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const durRaw = fs.readFileSync(path.join(__dirname, 'audio/_durations.json'), 'utf8').replace(/^﻿/, '');
const dur = JSON.parse(durRaw);
const map = Object.fromEntries(dur.map((d) => [d.name, d.sec]));
let js = fs.readFileSync(path.join(root, 'web/js/lessons.js'), 'utf8');
js = js.replace(/audio: 'web\/audio\/(L[345]S\d)\.mp3',\s*\n\s*audioSec: [\d.]+/g, (m, name) => {
  const sec = map[name];
  return `audio: 'web/audio/${name}.mp3',\n        audioSec: ${sec.toFixed(2)}`;
});
fs.writeFileSync(path.join(root, 'web/js/lessons.js'), js);
console.log('updated ' + Object.keys(map).length + ' segments');
