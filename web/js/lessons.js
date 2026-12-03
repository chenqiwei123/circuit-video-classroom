// 课程库：把教学网址映射到可播放的讲解动画脚本与分镜。
// 后续接入后端/AI 后，可由“抓正文 -> 生成 segments”替换这里的静态映射。
window.LESSON_LIBRARY = [
  {
    id: 'voltage-current-resistance',
    sourceUrl: 'https://ohmwork.linjiejim.com/learn/basics/voltage-current-resistance',
    title: '电压、电流与电阻',
    grade: '入门 · 适合小学生',
    summary: '用一圈小彩灯和一群跑动的小电荷，认识电流、电压、电阻三个好朋友。',
    video: 'web/assets/lesson-1.mp4',
    scene: 'circuit',
    segments: [
      {
        title: '三个好朋友',
        narration: '电路里藏着三个好朋友：电流、电压、电阻，我们一个个认识它们！',
        beats: 'overview',
        audio: 'web/audio/S1.mp3',
        audioSec: 5.08,
      },
      {
        title: '电流是什么',
        narration: '导线里有好多小电荷，它们排着队朝一个方向跑，这就是电流。跑的人越多，电流越大，单位是安培，符号 A。',
        beats: 'current',
        audio: 'web/audio/S2.mp3',
        audioSec: 8.30,
      },
      {
        title: '电压是推力',
        narration: '小电荷自己可不会动，需要有人推它一把，这个推力就是电压。电池正极比负极高出一截，单位是伏特，符号 V。',
        beats: 'voltage',
        audio: 'web/audio/S3.mp3',
        audioSec: 10.30,
      },
      {
        title: '电阻是减速带',
        narration: '小电荷穿过材料时会被绊一下、慢下来，这种阻碍就叫电阻，单位是欧姆，符号 Ω。',
        beats: 'resistance',
        audio: 'web/audio/S4.mp3',
        audioSec: 5.58,
      },
      {
        title: '用水来想一想',
        narration: '用水管来打比方：水泵像电池，把水压出去；水流像电流；细细的管子，就是电阻。',
        beats: 'analogy',
        audio: 'web/audio/S5.mp3',
        audioSec: 6.58,
      },
      {
        title: '要连成一个圈',
        narration: '电荷要走一个完整的圈才能跑起来。开关一断开，路断了，小电荷就停下来，电流变成零。',
        beats: 'loop',
        audio: 'web/audio/S6.mp3',
        audioSec: 5.40,
      },
      {
        title: '记住两句话',
        narration: '记住啦：电压越大，电流越大；电阻越大，电流越小。下一课，我们用公式把它写出来！',
        beats: 'summary',
        audio: 'web/audio/S7.mp3',
        audioSec: 7.90,
      },
    ],
  },
  {
    id: 'ohms-law',
    sourceUrl: 'https://ohmwork.linjiejim.com/learn/basics/ohms-law',
    title: '欧姆定律',
    grade: '入门 · 适合小学生',
    summary: '从电压、电流、电阻的关系，讲清最常用的公式 I=V/R，配上例题和直线图。',
    video: '',
    scene: 'ohm',
    segments: [
      {
        title: '一个最常用的公式',
        narration: '这一课只讲一个公式，它是整门课里用得最多的，就是大名鼎鼎的欧姆定律。',
        beats: 'ohmOverview',
        audio: 'web/audio/L2S1.mp3',
        audioSec: 9.50,
      },
      {
        title: '电压推着电流',
        narration: '把一只电阻接到电池两端，电压推着电流，从电阻里流过。',
        beats: 'ohmCircuit',
        audio: 'web/audio/L2S2.mp3',
        audioSec: 7.08,
      },
      {
        title: '电压加倍，电流加倍',
        narration: '电压加倍，推得更用力，电流也跟着加倍。',
        beats: 'ohmVoltUp',
        audio: 'web/audio/L2S3.mp3',
        audioSec: 5.80,
      },
      {
        title: '电阻加倍，电流减半',
        narration: '换成两倍的电阻，路变窄了，电流就只剩一半。',
        beats: 'ohmResistUp',
        audio: 'web/audio/L2S4.mp3',
        audioSec: 7.00,
      },
      {
        title: '公式写出来',
        narration: '1827 年，欧姆写成公式：电流等于电压除以电阻；知道两个量，就能求第三个。',
        beats: 'ohmFormula',
        audio: 'web/audio/L2S5.mp3',
        audioSec: 9.80,
      },
      {
        title: '算一算',
        narration: '五伏电源接一千欧电阻，电流就是五毫安；伏特除以千欧，直接就是毫安。',
        beats: 'ohmExample',
        audio: 'web/audio/L2S6.mp3',
        audioSec: 7.68,
      },
      {
        title: '一条直线',
        narration: '电压和电流画成图，是一条过原点的直线，电阻越小线越陡；记住 I 等于 V 除以 R。',
        beats: 'ohmGraph',
        audio: 'web/audio/L2S7.mp3',
        audioSec: 11.10,
      },
    ],
  },
];

// 按网址或 slug 查课程；支持完整 URL、相对路径、slug。
window.findLesson = function (query) {
  if (!query) return null;
  const q = String(query).trim().toLowerCase();
  return window.LESSON_LIBRARY.find((l) => {
    const slug = l.id;
    return q === slug || q.endsWith('/' + slug) || q.includes('/' + slug + '/') || l.sourceUrl.toLowerCase() === q;
  }) || null;
};
