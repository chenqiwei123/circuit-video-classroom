// 生成本次需本地合成的段落清单（第 3/4/5 课）。
global.window = {};
require('../web/js/lessons.js');
const lib = global.window.LESSON_LIBRARY;
const lessonDir = {
  'power-energy': 'lesson3',
  'series-parallel': 'lesson4',
  'voltage-divider': 'lesson5',
};
const out = [];
lib.forEach((l) => {
  const dir = lessonDir[l.id];
  if (!dir) return;
  l.segments.forEach((s) => {
    const name = s.audio.split('/').pop().replace('.mp3', '');
    out.push({ lesson: dir, name, text: s.narration });
  });
});
require('fs').writeFileSync(__dirname + '/audio/_segments.json', JSON.stringify(out, null, 2));
console.log('segments=' + out.length);
