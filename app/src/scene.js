import {timeline, segmentBounds} from './timeline.js';
import {
  COLORS, roundRect, drawBattery, drawResistor, drawSwitch, drawBulb,
  chargeDots, mainCircuit,
} from './circuit.js';

const bounds = segmentBounds();

// 缓动
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// 绘制一条完整主回路导线（不含元件），rect 为外框。
function drawWires(ctx, rect) {
  ctx.save();
  ctx.lineWidth = 5;
  ctx.strokeStyle = COLORS.wire;
  ctx.lineJoin = 'round';
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
}

function labelTag(ctx, x, y, symbol, name, unit, color) {
  ctx.save();
  ctx.font = '600 30px "CodeVideo"';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(symbol, x, y);
  ctx.font = '400 24px "CodeVideo"';
  ctx.fillStyle = COLORS.text;
  ctx.fillText(name, x + 46, y);
  ctx.font = '400 20px "CodeVideo"';
  ctx.fillStyle = COLORS.sub;
  ctx.fillText(unit, x + 46, y + 30);
  ctx.restore();
}

// ---------- S1 三量总览 ----------
function renderS1(ctx, W, H, local, frames) {
  const c = mainCircuit(W, H);
  drawWires(ctx, c.rect);
  drawBattery(ctx, c.battery.cx, c.battery.cy, 120, 90);
  drawResistor(ctx, c.resistor.x, c.resistor.y, 220);
  drawSwitch(ctx, c.switch.x, c.switch.y, false);
  drawBulb(ctx, c.bulb.cx, c.bulb.cy, 52, true);
  chargeDots(ctx, c.rect, local, 9, {radius: 9});

  // 三个标签依次弹入
  const tags = [
    {x: 560, y: 760, sym: 'I', name: '电流', unit: '单位 安培 A', color: COLORS.current, at: 14},
    {x: 900, y: 760, sym: 'V', name: '电压', unit: '单位 伏特 V', color: COLORS.hot, at: 34},
    {x: 1240, y: 760, sym: 'R', name: '电阻', unit: '单位 欧姆 Ω', color: COLORS.resistor, at: 54},
  ];
  for (const t of tags) {
    const a = ease(clamp01((local - t.at) / 16));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(0, (1 - a) * 18);
    labelTag(ctx, t.x, t.y, t.sym, t.name, t.unit, t.color);
    ctx.restore();
  }
}

// ---------- S2 电流：推近导线，电荷同向流动 ----------
function renderS2(ctx, W, H, local, frames) {
  const c = mainCircuit(W, H);
  drawWires(ctx, c.rect);
  drawBattery(ctx, c.battery.cx, c.battery.cy, 120, 90);
  drawResistor(ctx, c.resistor.x, c.resistor.y, 220);
  drawSwitch(ctx, c.switch.x, c.switch.y, false);
  drawBulb(ctx, c.bulb.cx, c.bulb.cy, 52, true);

  // 上半段导线放大：密集同向电荷
  const zoom = {x: c.rect.x + 120, y: c.rect.y - 40, w: c.rect.w - 240, h: 80};
  ctx.save();
  ctx.strokeStyle = COLORS.wire;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(zoom.x, zoom.y + zoom.h / 2);
  ctx.lineTo(zoom.x + zoom.w, zoom.y + zoom.h / 2);
  ctx.stroke();
  chargeDots(ctx, zoom, local, 16, {radius: 10, speed: 1.4});
  ctx.restore();

  // 截面与“每秒电荷越多电流越大”
  const secX = zoom.x + zoom.w * 0.7;
  ctx.save();
  ctx.strokeStyle = COLORS.sub;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(secX, zoom.y + 6);
  ctx.lineTo(secX, zoom.y + zoom.h - 6);
  ctx.stroke();
  ctx.font = '400 24px "CodeVideo"';
  ctx.fillStyle = COLORS.text;
  ctx.textAlign = 'center';
  ctx.fillText('截面：每秒流过的电荷越多，电流越大', secX, zoom.y + zoom.h + 40);
  ctx.font = '600 30px "CodeVideo"';
  ctx.fillStyle = COLORS.current;
  ctx.fillText('I  电流 · 安培（A）', W / 2, 760);
  ctx.restore();
}

// ---------- S3 电压：电池两点电位差 ----------
function renderS3(ctx, W, H, local, frames) {
  const c = mainCircuit(W, H);
  drawWires(ctx, c.rect);
  drawBattery(ctx, c.battery.cx, c.battery.cy, 140, 110, {highlight: true});
  drawResistor(ctx, c.resistor.x, c.resistor.y, 220);
  drawSwitch(ctx, c.switch.x, c.switch.y, false);
  drawBulb(ctx, c.bulb.cx, c.bulb.cy, 52, true);
  chargeDots(ctx, c.rect, local, 9, {radius: 9});

  // 两点电位差箭头：正极(上) 到 负极(下)
  const bx = c.battery.cx - 120;
  const topY = c.battery.cy - 55;
  const botY = c.battery.cy + 55;
  const grow = ease(clamp01(local / 24));
  ctx.save();
  ctx.strokeStyle = COLORS.hot;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bx, botY);
  ctx.lineTo(bx, topY);
  ctx.stroke();
  // 箭头
  ctx.beginPath();
  ctx.moveTo(bx, topY);
  ctx.lineTo(bx - 12, topY + 18);
  ctx.lineTo(bx + 12, topY + 18);
  ctx.closePath();
  ctx.fillStyle = COLORS.hot;
  ctx.fill();
  ctx.font = '400 24px "CodeVideo"';
  ctx.fillStyle = COLORS.text;
  ctx.textAlign = 'right';
  ctx.fillText('电位高（正极）', bx - 22, topY);
  ctx.fillStyle = COLORS.cold;
  ctx.fillText('电位低（负极）', bx - 22, botY);
  ctx.restore();

  ctx.save();
  ctx.font = '600 30px "CodeVideo"';
  ctx.fillStyle = COLORS.hot;
  ctx.textAlign = 'center';
  ctx.fillText('V  电压 · 伏特（V）', W / 2, 760);
  ctx.font = '400 22px "CodeVideo"';
  ctx.fillStyle = COLORS.sub;
  ctx.fillText('电压是两点之间的电位差：电池正极比负极高 1.5 V', W / 2, 800);
  ctx.restore();
}

// ---------- S4 电阻：电荷受阻变慢变稀疏 ----------
function renderS4(ctx, W, H, local, frames) {
  const c = mainCircuit(W, H);
  drawWires(ctx, c.rect);
  drawBattery(ctx, c.battery.cx, c.battery.cy, 120, 90);
  drawResistor(ctx, c.resistor.x, c.resistor.y, 240, {highlight: true, narrow: true});
  drawSwitch(ctx, c.switch.x, c.switch.y, false);
  drawBulb(ctx, c.bulb.cx, c.bulb.cy, 52, true);

  // 电阻前后电荷：前段密、后段疏
  chargeDots(ctx, {x: c.rect.x, y: c.rect.y, w: 360, h: 60}, local, 7, {radius: 9});
  chargeDots(ctx, {x: c.rect.x + 620, y: c.rect.y, w: c.rect.w - 620, h: 60}, local, 3, {radius: 9, speed: 0.6});

  ctx.save();
  ctx.font = '600 30px "CodeVideo"';
  ctx.fillStyle = COLORS.resistor;
  ctx.textAlign = 'center';
  ctx.fillText('R  电阻 · 欧姆（Ω）', W / 2, 760);
  ctx.font = '400 22px "CodeVideo"';
  ctx.fillStyle = COLORS.sub;
  ctx.fillText('材料对电荷流过的阻碍；电荷穿过电阻时变慢、变稀疏', W / 2, 800);
  ctx.restore();
}

// ---------- S5 水流类比：左右分栏 ----------
function renderS5(ctx, W, H, local, frames) {
  const mid = W / 2;
  const wy = 360;
  // 分隔线
  ctx.save();
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(mid, 180);
  ctx.lineTo(mid, 760);
  ctx.stroke();
  ctx.restore();

  // 左：水路
  ctx.save();
  ctx.font = '600 26px "CodeVideo"';
  ctx.fillStyle = COLORS.cold;
  ctx.textAlign = 'center';
  ctx.fillText('水路（类比）', mid / 2, 230);
  // 水泵
  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = COLORS.cold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(mid / 2 - 230, wy, 46, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  // 水管
  ctx.strokeStyle = COLORS.wire;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(mid / 2 - 184, wy);
  ctx.lineTo(mid / 2 + 170, wy);
  ctx.stroke();
  // 细管
  ctx.strokeStyle = COLORS.resistor;
  ctx.beginPath();
  ctx.moveTo(mid / 2 + 70, wy - 16);
  ctx.lineTo(mid / 2 + 70, wy + 16);
  ctx.stroke();
  // 水流点
  for (let i = 0; i < 8; i++) {
    const px = mid / 2 - 170 + ((local * 1.2 + i * 50) % 320);
    ctx.fillStyle = COLORS.cold;
    ctx.beginPath();
    ctx.arc(px, wy, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 右：电路
  const cx0 = mid;
  ctx.save();
  ctx.font = '600 26px "CodeVideo"';
  ctx.fillStyle = COLORS.current;
  ctx.textAlign = 'center';
  ctx.fillText('电路（对应）', mid + mid / 2, 230);
  drawBattery(ctx, cx0 + mid / 2 - 230, wy, 100, 80);
  ctx.strokeStyle = COLORS.wire;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx0 + mid / 2 - 180, wy);
  ctx.lineTo(cx0 + mid / 2 + 170, wy);
  ctx.stroke();
  drawResistor(ctx, cx0 + mid / 2 + 50, wy, 120, {narrow: true});
  for (let i = 0; i < 8; i++) {
    const px = cx0 + mid / 2 - 160 + ((local * 1.2 + i * 50) % 300);
    ctx.fillStyle = COLORS.current;
    ctx.beginPath();
    ctx.arc(px, wy, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 对应标签（线路下方，避免压点）
  const pairs = [
    {y: wy + 110, l: '水泵 → 提供水压', r: '电池 → 提供电压'},
    {y: wy + 160, l: '水流', r: '电流'},
    {y: wy + 210, l: '细管子（阻碍）', r: '电阻（阻碍）'},
  ];
  ctx.save();
  ctx.font = '400 22px "CodeVideo"';
  ctx.textAlign = 'center';
  for (const p of pairs) {
    ctx.fillStyle = COLORS.sub;
    ctx.fillText(p.l, mid / 2, p.y);
    ctx.fillStyle = COLORS.text;
    ctx.fillText(p.r, mid + mid / 2, p.y);
  }
  ctx.restore();
}

// ---------- S6 闭合回路：断开则电流归零 ----------
function renderS6(ctx, W, H, local, frames) {
  const c = mainCircuit(W, H);
  // 前半段闭合，后半段断开
  const open = local > frames * 0.5;
  drawWires(ctx, c.rect);
  drawBattery(ctx, c.battery.cx, c.battery.cy, 120, 90);
  drawResistor(ctx, c.resistor.x, c.resistor.y, 220);
  drawSwitch(ctx, c.switch.x, c.switch.y, open);
  drawBulb(ctx, c.bulb.cx, c.bulb.cy, 52, !open);
  chargeDots(ctx, c.rect, local, 9, {radius: 9, active: !open});

  ctx.save();
  ctx.textAlign = 'center';
  if (open) {
    ctx.font = '600 30px "CodeVideo"';
    ctx.fillStyle = COLORS.hot;
    ctx.fillText('断开一处，电流就归零', W / 2, 760);
    ctx.font = '400 22px "CodeVideo"';
    ctx.fillStyle = COLORS.sub;
    ctx.fillText('电荷没有一条能走回电池的路，回路必须闭合', W / 2, 800);
  } else {
    ctx.font = '600 30px "CodeVideo"';
    ctx.fillStyle = COLORS.current;
    ctx.fillText('闭合回路：电荷从正极出发，回到负极', W / 2, 760);
  }
  ctx.restore();
}

// ---------- S7 规律与小结 ----------
function renderS7(ctx, W, H, local, frames) {
  const c = mainCircuit(W, H);
  drawWires(ctx, c.rect);
  drawBattery(ctx, c.battery.cx, c.battery.cy, 120, 90);
  drawResistor(ctx, c.resistor.x, c.resistor.y, 220);
  drawSwitch(ctx, c.switch.x, c.switch.y, false);
  drawBulb(ctx, c.bulb.cx, c.bulb.cy, 52, true);
  chargeDots(ctx, c.rect, local, 9, {radius: 9});

  // 两组对比卡片
  const cardY = 620;
  const cards = [
    {x: 360, title: '电压越高', arrow: '→ 电流越大', dense: true},
    {x: 1000, title: '电阻越大', arrow: '→ 电流越小', dense: false},
  ];
  for (const card of cards) {
    ctx.save();
    roundRect(ctx, card.x, cardY, 560, 150, 18);
    ctx.fillStyle = COLORS.panel;
    ctx.fill();
    ctx.strokeStyle = COLORS.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = '600 26px "CodeVideo"';
    ctx.fillStyle = COLORS.text;
    ctx.textAlign = 'left';
    ctx.fillText(card.title, card.x + 34, cardY + 48);
    ctx.font = '400 24px "CodeVideo"';
    ctx.fillStyle = COLORS.current;
    ctx.fillText(card.arrow, card.x + 34, cardY + 92);
    // 圆点疏密示意
    const n = card.dense ? 9 : 3;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = COLORS.current;
      ctx.beginPath();
      ctx.arc(card.x + 360 + i * 22, cardY + 92, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.font = '600 28px "CodeVideo"';
  ctx.fillStyle = COLORS.hot;
  ctx.textAlign = 'center';
  ctx.fillText('I 电流 · V 电压 · R 电阻', W / 2, 850);
  ctx.restore();
}

const RENDER = {S1: renderS1, S2: renderS2, S3: renderS3, S4: renderS4, S5: renderS5, S6: renderS6, S7: renderS7};

export async function setup({canvas, width, height, fps, frames, createTextLayer}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is unavailable.');
  const sub = createTextLayer({id: 'subtitle', zIndex: 100});

  function currentSegment(frame) {
    for (const seg of bounds) {
      if (frame >= seg.startFrame && frame <= seg.endFrame) {
        return {seg, local: frame - seg.startFrame};
      }
    }
    const last = bounds[bounds.length - 1];
    return {seg: last, local: last.frames - 1};
  }

  function drawSubtitle(seg, local) {
    sub.clear();
    const sctx = sub.context;
    sctx.save();
    sctx.font = '400 30px "CodeVideo"';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    // 自动换行：按宽度折成最多两行
    const maxW = width - 320;
    const chars = [...seg.narration];
    const lines = [];
    let line = '';
    for (const ch of chars) {
      if (sctx.measureText(line + ch).width > maxW && line) { lines.push(line); line = ch; }
      else line += ch;
    }
    if (line) lines.push(line);
    const boxH = lines.length * 42 + 28;
    const boxY = height - 150;
    sctx.fillStyle = 'rgba(13,23,37,0.72)';
    roundRect(sctx, 160, boxY, width - 320, boxH, 16);
    sctx.fill();
    sctx.fillStyle = COLORS.text;
    lines.forEach((ln, i) => {
      sctx.fillText(ln, width / 2, boxY + boxH / 2 + (i - (lines.length - 1) / 2) * 42);
    });
    sctx.restore();
  }

  return {
    renderFrame(frame) {
      const {seg, local} = currentSegment(frame);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);
      // 顶部标题
      ctx.save();
      ctx.font = '600 26px "CodeVideo"';
      ctx.fillStyle = COLORS.sub;
      ctx.textAlign = 'left';
      ctx.fillText(`电压 · 电流 · 电阻　|　${seg.title}`, 80, 80);
      ctx.restore();
      RENDER[seg.id](ctx, width, height, local, seg.frames);
      drawSubtitle(seg, local);
    },
    dispose() { sub.dispose(); },
  };
}
