// 分段时间线：帧数、旁白文本、音频时长（秒）。画面按全局帧定位，与旁白实测时长对齐。
export const timeline = {
  fps: 24,
  segments: [
    {
      id: 'S1',
      title: '三个描述量',
      frames: 144,
      narration: '所有电路，都靠三个量来描述：电流、电压、电阻。',
      audioDurationSec: 5.08,
    },
    {
      id: 'S2',
      title: '电流',
      frames: 222,
      narration: '金属导线里有自由电子，朝一个方向流动，就是电流。每秒流过的电荷越多，电流越大，单位是安培，符号 A。',
      audioDurationSec: 8.30,
    },
    {
      id: 'S3',
      title: '电压',
      frames: 270,
      narration: '电荷不会自己动，得有东西推它，这个推力就是电压。电压是两点之间的电位差，单位伏特，符号 V；电池正极比负极高一点五伏。',
      audioDurationSec: 10.30,
    },
    {
      id: 'S4',
      title: '电阻',
      frames: 156,
      narration: '电荷穿过材料，总会被阻碍，这种阻碍叫电阻，单位欧姆，符号 Ω。',
      audioDurationSec: 5.58,
    },
    {
      id: 'S5',
      title: '水流类比',
      frames: 180,
      narration: '用水来想象：水泵是电池，提供水压；水流是电流；细管子就是电阻。',
      audioDurationSec: 6.58,
    },
    {
      id: 'S6',
      title: '闭合回路',
      frames: 150,
      narration: '电流只在闭合的回路里流动，断开一处，电流就归零。',
      audioDurationSec: 5.40,
    },
    {
      id: 'S7',
      title: '规律与小结',
      frames: 210,
      narration: '记住两条：电压越高，电流越大；电阻越大，电流越小。下一课，用公式把它写出来。',
      audioDurationSec: 7.90,
    },
  ],
};

// 计算每段全局起始帧。
export function segmentBounds() {
  let cursor = 0;
  return timeline.segments.map((seg) => {
    const start = cursor;
    cursor += seg.frames;
    return {...seg, startFrame: start, endFrame: cursor - 1};
  });
}
