// 共享配色与电路元件绘制。全片元件样式、颜色语义在此统一，保证跨段连贯。
export const COLORS = {
  bg: '#0d1725',
  wire: '#344156',
  current: '#65dbc3',
  currentDim: '#2e6b5e',
  hot: '#fff4b0',
  cold: '#7fb2ff',
  resistor: '#8b9bb4',
  text: '#dce9fa',
  sub: '#9cabbd',
  panel: '#16233a',
  line: '#263449',
};

// 圆角矩形
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// 电池：cx,cy 为中心，w 宽 h 高；positive 朝上侧。
export function drawBattery(ctx, cx, cy, w, h, opts = {}) {
  const {highlight = false} = opts;
  ctx.save();
  ctx.lineWidth = 4;
  ctx.strokeStyle = highlight ? COLORS.hot : COLORS.text;
  // 长线（正极）
  const posY = cy - h / 2;
  const negY = cy + h / 2;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, posY);
  ctx.lineTo(cx + w / 2, posY);
  ctx.stroke();
  // 短线（负极）
  ctx.beginPath();
  ctx.moveTo(cx - w / 4, negY);
  ctx.lineTo(cx + w / 4, negY);
  ctx.stroke();
  // 正负极标记
  ctx.fillStyle = COLORS.hot;
  ctx.font = '600 22px "CodeVideo"';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('+', cx + w / 2 + 26, posY);
  ctx.fillStyle = COLORS.cold;
  ctx.fillText('−', cx + w / 2 + 26, negY);
  ctx.restore();
}

// 电阻（锯齿矩形），沿水平方向；x,y 为左端中心。
export function drawResistor(ctx, x, y, w, opts = {}) {
  const {highlight = false, narrow = false} = opts;
  ctx.save();
  ctx.lineWidth = 4;
  ctx.strokeStyle = highlight ? COLORS.hot : COLORS.resistor;
  const amp = narrow ? 12 : 18;
  const teeth = 6;
  const seg = w / teeth;
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 0; i < teeth; i++) {
    const mid = x + seg * (i + 0.5);
    const up = i % 2 === 0 ? -amp : amp;
    ctx.lineTo(mid, y + up);
    ctx.lineTo(x + seg * (i + 1), y);
  }
  ctx.stroke();
  ctx.restore();
}

// 开关：open=true 时断开。x,y 为转轴中心。
export function drawSwitch(ctx, x, y, open) {
  ctx.save();
  ctx.lineWidth = 4;
  ctx.strokeStyle = COLORS.text;
  ctx.fillStyle = COLORS.text;
  ctx.beginPath();
  ctx.arc(x - 34, y, 7, 0, Math.PI * 2);
  ctx.arc(x + 34, y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  if (open) {
    ctx.moveTo(x - 34, y);
    ctx.lineTo(x + 26, y - 26);
  } else {
    ctx.moveTo(x - 34, y);
    ctx.lineTo(x + 34, y);
  }
  ctx.stroke();
  ctx.restore();
}

// 灯泡：cx,cy 中心 r 半径；lit 控制发光。
export function drawBulb(ctx, cx, cy, r, lit) {
  ctx.save();
  ctx.lineWidth = 4;
  ctx.strokeStyle = lit ? COLORS.hot : COLORS.resistor;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  if (lit) {
    ctx.fillStyle = 'rgba(255,244,176,0.18)';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // 灯丝
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.5, cy);
  ctx.lineTo(cx, cy - r * 0.4);
  ctx.lineTo(cx + r * 0.5, cy);
  ctx.stroke();
  ctx.restore();
}

// 沿矩形回路移动的电荷圆点。rect {x,y,w,h}; period 为绕一周帧数。
export function chargeDots(ctx, rect, phase, count, opts = {}) {
  const {color = COLORS.current, radius = 9, speed = 1, active = true} = opts;
  const {x, y, w, h} = rect;
  const perimeter = 2 * (w + h);
  const segL = [w, h, w, h];
  const pts = [];
  for (let i = 0; i < count; i++) {
    let d = ((phase * speed + i * (perimeter / count)) % perimeter + perimeter) % perimeter;
    let side = 0;
    while (d > segL[side]) { d -= segL[side]; side++; }
    let px, py;
    if (side === 0) { px = x + d; py = y; }
    else if (side === 1) { px = x + w; py = y + d; }
    else if (side === 2) { px = x + w - d; py = y + h; }
    else { px = x; py = y + h - d; }
    pts.push([px, py]);
  }
  ctx.save();
  ctx.fillStyle = active ? color : COLORS.currentDim;
  for (const [px, py] of pts) {
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return pts;
}

// 主回路几何：返回统一的回路矩形与元件位置，供各段复用。
export function mainCircuit(W, H) {
  const rect = {x: 360, y: 300, w: 1200, h: 380};
  return {
    rect,
    battery: {cx: rect.x, cy: rect.y + rect.h / 2},
    resistor: {x: rect.x + 360, y: rect.y},
    switch: {x: rect.x + rect.w / 2, y: rect.y},
    bulb: {cx: rect.x + rect.w, cy: rect.y + rect.h / 2},
  };
}
