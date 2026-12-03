// 儿童向卡通讲解动画渲染器（纯 Canvas，无外部依赖）。
// 设计目标：明亮配色、圆润形状、元素弹跳/渐显、电荷活泼跳动，大字口语化。
(function () {
  const COLORS = {
    bg: '#12263f',
    bgSoft: '#1b3553',
    wire: '#5b7fa6',
    current: '#4be3c0',
    currentDeep: '#2bb99a',
    hot: '#ffd166',
    cold: '#6ec6ff',
    resistor: '#a7b8d6',
    text: '#f4f9ff',
    sub: '#b9cee6',
    panel: 'rgba(255,255,255,0.10)',
    line: 'rgba(255,255,255,0.16)',
    bulb: '#ffef9e',
  };

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOutBack = (t) => {
    const c = 1.70158;
    const x = clamp01(t) - 1;
    return 1 + (c + 1) * x * x * x + c * x * x;
  };
  const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function mainCircuit(W, H) {
    const rect = { x: W * 0.18, y: H * 0.28, w: W * 0.64, h: H * 0.42 };
    return {
      rect,
      battery: { cx: rect.x, cy: rect.y + rect.h / 2 },
      resistor: { x: rect.x + W * 0.18, y: rect.y },
      switch: { x: rect.x + rect.w / 2, y: rect.y },
      bulb: { cx: rect.x + rect.w, cy: rect.y + rect.h / 2 },
    };
  }

  function drawWires(ctx, rect) {
    ctx.save();
    ctx.lineWidth = Math.max(6, rect.w * 0.006);
    ctx.strokeStyle = COLORS.wire;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
    ctx.restore();
  }

  function drawBattery(ctx, cx, cy, w, h, opts = {}) {
    const { highlight = false, bounce = 0 } = opts;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 1);
    ctx.lineWidth = 5;
    ctx.strokeStyle = highlight ? COLORS.hot : COLORS.text;
    // 圆角电池主体
    const bw = w, bh = h * 0.9;
    rr(ctx, -bw / 2, -bh / 2, bw, bh, 16);
    ctx.fillStyle = 'rgba(255,209,102,0.14)';
    ctx.fill();
    ctx.stroke();
    // 长线正极（上）/短线负极（下）
    const posY = -bh / 2, negY = bh / 2;
    ctx.beginPath();
    ctx.moveTo(-w / 2, posY); ctx.lineTo(w / 2, posY); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-w / 4, negY); ctx.lineTo(w / 4, negY); ctx.stroke();
    ctx.fillStyle = COLORS.hot;
    ctx.font = '700 24px "Baloo 2", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('+', w / 2 + 30, posY);
    ctx.fillStyle = COLORS.cold;
    ctx.fillText('−', w / 2 + 30, negY);
    if (bounce > 0) {
      ctx.globalAlpha = clamp01(bounce) * 0.25;
      ctx.fillStyle = COLORS.hot;
      ctx.beginPath();
      ctx.arc(0, 0, h * 0.75 + bounce * 10, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawResistor(ctx, x, y, w, opts = {}) {
    const { highlight = false, narrow = false } = opts;
    ctx.save();
    ctx.lineWidth = 5;
    ctx.strokeStyle = highlight ? COLORS.hot : COLORS.resistor;
    ctx.lineJoin = 'round';
    const amp = narrow ? 13 : 19;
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

  function drawSwitch(ctx, x, y, open) {
    ctx.save();
    ctx.lineWidth = 5;
    ctx.strokeStyle = COLORS.text;
    ctx.fillStyle = COLORS.text;
    ctx.beginPath(); ctx.arc(x - 36, y, 8, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 36, y, 8, 0, TAU); ctx.fill();
    ctx.beginPath();
    if (open) { ctx.moveTo(x - 36, y); ctx.lineTo(x + 28, y - 28); }
    else { ctx.moveTo(x - 36, y); ctx.lineTo(x + 36, y); }
    ctx.stroke();
    ctx.restore();
  }

  function drawBulb(ctx, cx, cy, r, lit, t) {
    ctx.save();
    const glow = lit ? 0.35 + Math.sin(t * 0.15) * 0.12 : 0;
    if (lit) {
      ctx.fillStyle = `rgba(255,239,158,${glow})`;
      ctx.beginPath(); ctx.arc(cx, cy, r + 16, 0, TAU); ctx.fill();
    }
    ctx.lineWidth = 5;
    ctx.strokeStyle = lit ? COLORS.bulb : COLORS.resistor;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.5, cy);
    ctx.lineTo(cx, cy - r * 0.4);
    ctx.lineTo(cx + r * 0.5, cy);
    ctx.stroke();
    if (lit) {
      ctx.fillStyle = COLORS.bulb;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.32, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  // 沿矩形回路跑动的小电荷；带上下跳动与拖尾光晕。
  function chargeDots(ctx, rect, phase, count, opts = {}) {
    const { color = COLORS.current, radius = 10, speed = 1, active = true, hop = true } = opts;
    const { x, y, w, h } = rect;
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
      const jump = hop && active ? Math.abs(Math.sin(phase * 0.35 + i)) * 7 : 0;
      pts.push([px, py - jump, i]);
    }
    ctx.save();
    ctx.fillStyle = active ? color : '#5d7488';
    for (const [px, py, i] of pts) {
      if (active) {
        ctx.fillStyle = 'rgba(75,227,192,0.18)';
        ctx.beginPath(); ctx.arc(px, py, radius + 5, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = active ? color : '#5d7488';
      ctx.beginPath(); ctx.arc(px, py, radius, 0, TAU); ctx.fill();
      // 小高光，像卡通糖豆
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(px - radius * 0.3, py - radius * 0.3, radius * 0.28, 0, TAU); ctx.fill();
    }
    ctx.restore();
    return pts;
  }

  function bigTag(ctx, x, y, symbol, name, unit, color, appear) {
    const a = easeOutBack(appear);
    ctx.save();
    ctx.globalAlpha = clamp01(a);
    ctx.translate(x, y + (1 - a) * 26);
    ctx.font = '700 34px "Baloo 2", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(symbol, 0, 0);
    ctx.font = '700 30px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = COLORS.text;
    ctx.fillText(name, 56, 0);
    ctx.font = '400 22px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = COLORS.sub;
    ctx.fillText(unit, 56, 34);
    ctx.restore();
  }

  // ---------- 第 2 课辅助绘制 ----------
  function ohmOverviewCard(ctx, W, H, appear) {
    const cardW = W * 0.46, cardH = H * 0.34;
    const x = (W - cardW) / 2, y = H * 0.30;
    const a = easeOutBack(appear);
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.translate(0, Math.max(0, 1 - a) * 30);
    rr(ctx, x, y, cardW, cardH, 30);
    ctx.fillStyle = COLORS.panel; ctx.fill();
    ctx.strokeStyle = COLORS.line; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 128px "Baloo 2", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = COLORS.text;
    ctx.fillText('I = V / R', W / 2, y + cardH * 0.46);
    ctx.font = '400 30px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = COLORS.sub;
    ctx.fillText('欧姆定律 · 整门课最常用的公式', W / 2, y + cardH * 0.80);
    ctx.restore();
  }

  function ohmOverviewDecor(ctx, W, H, local) {
    const dots = [
      { x: W * 0.20, y: H * 0.40, n: 4, color: COLORS.current },
      { x: W * 0.78, y: H * 0.56, n: 4, color: COLORS.hot },
    ];
    dots.forEach((g) => {
      for (let i = 0; i < g.n; i++) {
        const px = g.x + Math.sin(local * 0.12 + i) * 26;
        const py = g.y + Math.cos(local * 0.15 + i * 1.3) * 18;
        ctx.fillStyle = g.color;
        ctx.beginPath(); ctx.arc(px, py, 12, 0, TAU); ctx.fill();
      }
    });
  }

  function ohmCompare(ctx, W, H, local, opts) {
    const { leftTitle, rightTitle, leftSub, rightSub, leftDots, rightDots, leftColor, rightColor, note } = opts;
    const cardW = W * 0.35, cardH = H * 0.30;
    const lx = W * 0.10, rx = W * 0.55, cy = H * 0.34;
    const drawCard = (x, title, sub, n, color) => {
      const appear = easeOutBack(local / 20);
      ctx.save();
      ctx.globalAlpha = 1;
      rr(ctx, x, cy, cardW, cardH, 26);
      ctx.fillStyle = COLORS.panel; ctx.fill();
      ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 30px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = COLORS.text;
      ctx.fillText(title, x + cardW / 2, cy + 50);
      ctx.font = '400 24px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = COLORS.sub;
      ctx.fillText(sub, x + cardW / 2, cy + 96);
      for (let i = 0; i < n; i++) {
        const px = x + cardW / 2 + (i - (n - 1) / 2) * 44;
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(px, cy + cardH - 60, 13, 0, TAU); ctx.fill();
      }
      ctx.restore();
    };
    drawCard(lx, leftTitle, leftSub, leftDots, leftColor);
    drawCard(rx, rightTitle, rightSub, rightDots, rightColor);
    ctx.save();
    ctx.strokeStyle = COLORS.current; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(lx + cardW + 24, cy + cardH / 2); ctx.lineTo(rx - 24, cy + cardH / 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rx - 24, cy + cardH / 2); ctx.lineTo(rx - 48, cy + cardH / 2 - 16); ctx.lineTo(rx - 48, cy + cardH / 2 + 16);
    ctx.closePath(); ctx.fillStyle = COLORS.current; ctx.fill();
    ctx.textAlign = 'center'; ctx.font = '400 24px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = COLORS.sub; ctx.fillText(note, W / 2, cy + cardH + 50);
    ctx.restore();
  }

  // 通用面板卡与居中文本辅助
  function panelCard(ctx, x, y, w, h, r) {
    rr(ctx, x, y, w, h, r == null ? 26 : r);
    ctx.fillStyle = COLORS.panel; ctx.fill();
    ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2; ctx.stroke();
  }
  function centerText(ctx, text, x, y, font, color, align) {
    ctx.save();
    ctx.font = font; ctx.fillStyle = color;
    ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // ---------- 各分镜 ----------
  const BEATS = {
    overview(ctx, W, H, local, frames, t) {
      const c = mainCircuit(W, H);
      drawWires(ctx, c.rect);
      drawBattery(ctx, c.battery.cx, c.battery.cy, 130, 100, { bounce: easeOut(local / 20) });
      drawResistor(ctx, c.resistor.x, c.resistor.y, 230);
      drawSwitch(ctx, c.switch.x, c.switch.y, false);
      drawBulb(ctx, c.bulb.cx, c.bulb.cy, 56, true, t);
      chargeDots(ctx, c.rect, local, 9, { radius: 10 });
      const tags = [
        { x: W * 0.28, y: H * 0.82, sym: 'I', name: '电流', unit: '单位 安培 A', color: COLORS.current, at: 14 },
        { x: W * 0.48, y: H * 0.82, sym: 'V', name: '电压', unit: '单位 伏特 V', color: COLORS.hot, at: 34 },
        { x: W * 0.68, y: H * 0.82, sym: 'R', name: '电阻', unit: '单位 欧姆 Ω', color: COLORS.resistor, at: 54 },
      ];
      tags.forEach((tg) => bigTag(ctx, tg.x, tg.y, tg.sym, tg.name, tg.unit, tg.color, (local - tg.at) / 16));
    },

    current(ctx, W, H, local, frames, t) {
      const c = mainCircuit(W, H);
      drawWires(ctx, c.rect);
      drawBattery(ctx, c.battery.cx, c.battery.cy, 130, 100);
      drawResistor(ctx, c.resistor.x, c.resistor.y, 230);
      drawSwitch(ctx, c.switch.x, c.switch.y, false);
      drawBulb(ctx, c.bulb.cx, c.bulb.cy, 56, true, t);
      const zoom = { x: c.rect.x + 120, y: c.rect.y - 50, w: c.rect.w - 240, h: 80 };
      ctx.save();
      ctx.strokeStyle = COLORS.wire; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(zoom.x, zoom.y + zoom.h / 2); ctx.lineTo(zoom.x + zoom.w, zoom.y + zoom.h / 2); ctx.stroke();
      chargeDots(ctx, zoom, local, 16, { radius: 11, speed: 1.4 });
      ctx.restore();
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '700 32px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = COLORS.current;
      ctx.fillText('I  电流 · 安培（A）', W / 2, H * 0.78);
      ctx.font = '400 24px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = COLORS.sub;
      ctx.fillText('排队往前跑的小电荷，越多电流越大', W / 2, H * 0.83);
      ctx.restore();
    },

    voltage(ctx, W, H, local, frames, t) {
      const c = mainCircuit(W, H);
      drawWires(ctx, c.rect);
      drawBattery(ctx, c.battery.cx, c.battery.cy, 150, 120, { highlight: true });
      drawResistor(ctx, c.resistor.x, c.resistor.y, 230);
      drawSwitch(ctx, c.switch.x, c.switch.y, false);
      drawBulb(ctx, c.bulb.cx, c.bulb.cy, 56, true, t);
      chargeDots(ctx, c.rect, local, 9, { radius: 10 });
      const bx = c.battery.cx - 130;
      const topY = c.battery.cy - 60, botY = c.battery.cy + 60;
      const grow = easeOut(local / 24);
      ctx.save();
      ctx.strokeStyle = COLORS.hot; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(bx, botY); ctx.lineTo(bx, topY); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx, topY); ctx.lineTo(bx - 14, topY + 20); ctx.lineTo(bx + 14, topY + 20);
      ctx.closePath(); ctx.fillStyle = COLORS.hot; ctx.fill();
      ctx.font = '400 24px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'right';
      ctx.fillStyle = COLORS.hot; ctx.fillText('电位高（正极）', bx - 24, topY);
      ctx.fillStyle = COLORS.cold; ctx.fillText('电位低（负极）', bx - 24, botY);
      ctx.restore();
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '700 32px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = COLORS.hot;
      ctx.fillText('V  电压 · 伏特（V）', W / 2, H * 0.78);
      ctx.font = '400 24px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = COLORS.sub;
      ctx.fillText('推小电荷往前走的“推力”', W / 2, H * 0.83);
      ctx.restore();
    },

    resistance(ctx, W, H, local, frames, t) {
      const c = mainCircuit(W, H);
      drawWires(ctx, c.rect);
      drawBattery(ctx, c.battery.cx, c.battery.cy, 130, 100);
      drawResistor(ctx, c.resistor.x, c.resistor.y, 250, { highlight: true, narrow: true });
      drawSwitch(ctx, c.switch.x, c.switch.y, false);
      drawBulb(ctx, c.bulb.cx, c.bulb.cy, 56, true, t);
      chargeDots(ctx, { x: c.rect.x, y: c.rect.y, w: 360, h: 60 }, local, 7, { radius: 10 });
      chargeDots(ctx, { x: c.rect.x + 620, y: c.rect.y, w: c.rect.w - 620, h: 60 }, local, 3, { radius: 10, speed: 0.6 });
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '700 32px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = COLORS.resistor;
      ctx.fillText('R  电阻 · 欧姆（Ω）', W / 2, H * 0.78);
      ctx.font = '400 24px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = COLORS.sub;
      ctx.fillText('像减速带一样，让小电荷慢下来', W / 2, H * 0.83);
      ctx.restore();
    },

    analogy(ctx, W, H, local, frames, t) {
      const mid = W / 2, wy = H * 0.42;
      ctx.save();
      ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(mid, H * 0.2); ctx.lineTo(mid, H * 0.72); ctx.stroke();
      // 左：水路
      ctx.font = '700 26px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = COLORS.cold; ctx.fillText('水路（打比方）', mid / 2, H * 0.26);
      ctx.fillStyle = COLORS.panel; ctx.strokeStyle = COLORS.cold; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(mid / 2 - 230, wy, 48, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = COLORS.wire; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(mid / 2 - 182, wy); ctx.lineTo(mid / 2 + 170, wy); ctx.stroke();
      ctx.strokeStyle = COLORS.resistor;
      ctx.beginPath(); ctx.moveTo(mid / 2 + 70, wy - 18); ctx.lineTo(mid / 2 + 70, wy + 18); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const px = mid / 2 - 170 + ((local * 1.2 + i * 50) % 320);
        ctx.fillStyle = COLORS.cold;
        ctx.beginPath(); ctx.arc(px, wy, 8, 0, TAU); ctx.fill();
      }
      // 右：电路
      ctx.fillStyle = COLORS.current; ctx.fillText('电路（对应）', mid + mid / 2, H * 0.26);
      drawBattery(ctx, mid + mid / 2 - 230, wy, 100, 80);
      ctx.strokeStyle = COLORS.wire; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(mid + mid / 2 - 180, wy); ctx.lineTo(mid + mid / 2 + 170, wy); ctx.stroke();
      drawResistor(ctx, mid + mid / 2 + 50, wy, 120, { narrow: true });
      for (let i = 0; i < 8; i++) {
        const px = mid + mid / 2 - 160 + ((local * 1.2 + i * 50) % 300);
        ctx.fillStyle = COLORS.current;
        ctx.beginPath(); ctx.arc(px, wy, 8, 0, TAU); ctx.fill();
      }
      const pairs = [
        { y: wy + 110, l: '水泵 → 提供水压', r: '电池 → 提供电压' },
        { y: wy + 158, l: '水流', r: '电流' },
        { y: wy + 206, l: '细管子（阻碍）', r: '电阻（阻碍）' },
      ];
      ctx.font = '400 23px "Microsoft YaHei", sans-serif';
      for (const p of pairs) {
        ctx.fillStyle = COLORS.sub; ctx.fillText(p.l, mid / 2, p.y);
        ctx.fillStyle = COLORS.text; ctx.fillText(p.r, mid + mid / 2, p.y);
      }
      ctx.restore();
    },

    loop(ctx, W, H, local, frames, t) {
      const c = mainCircuit(W, H);
      const open = local > frames * 0.5;
      drawWires(ctx, c.rect);
      drawBattery(ctx, c.battery.cx, c.battery.cy, 130, 100);
      drawResistor(ctx, c.resistor.x, c.resistor.y, 230);
      drawSwitch(ctx, c.switch.x, c.switch.y, open);
      drawBulb(ctx, c.bulb.cx, c.bulb.cy, 56, !open, t);
      chargeDots(ctx, c.rect, local, 9, { radius: 10, active: !open });
      ctx.save();
      ctx.textAlign = 'center';
      if (open) {
        ctx.font = '700 30px "Microsoft YaHei", sans-serif'; ctx.fillStyle = COLORS.hot;
        ctx.fillText('路一断开，小电荷就停下', W / 2, H * 0.78);
      } else {
        ctx.font = '700 30px "Microsoft YaHei", sans-serif'; ctx.fillStyle = COLORS.current;
        ctx.fillText('连成一个圈，电荷才能跑起来', W / 2, H * 0.78);
      }
      ctx.restore();
    },

    summary(ctx, W, H, local, frames, t) {
      const c = mainCircuit(W, H);
      drawWires(ctx, c.rect);
      drawBattery(ctx, c.battery.cx, c.battery.cy, 130, 100);
      drawResistor(ctx, c.resistor.x, c.resistor.y, 230);
      drawSwitch(ctx, c.switch.x, c.switch.y, false);
      drawBulb(ctx, c.bulb.cx, c.bulb.cy, 56, true, t);
      chargeDots(ctx, c.rect, local, 9, { radius: 10 });
      const cardY = H * 0.6;
      const cards = [
        { x: W * 0.18, title: '电压越大', arrow: '→ 电流越大', dense: true },
        { x: W * 0.56, title: '电阻越大', arrow: '→ 电流越小', dense: false },
      ];
      cards.forEach((card, ci) => {
        const appear = easeOutBack((local - ci * 12) / 18);
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.translate(0, (1 - appear) * 22);
        rr(ctx, card.x, cardY, W * 0.26, H * 0.18, 22);
        ctx.fillStyle = COLORS.panel; ctx.fill();
        ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = '700 26px "Microsoft YaHei", sans-serif';
        ctx.fillStyle = COLORS.text; ctx.textAlign = 'left';
        ctx.fillText(card.title, card.x + 30, cardY + 44);
        ctx.font = '400 25px "Microsoft YaHei", sans-serif';
        ctx.fillStyle = COLORS.current;
        ctx.fillText(card.arrow, card.x + 30, cardY + 92);
        const n = card.dense ? 9 : 3;
        for (let i = 0; i < n; i++) {
          ctx.fillStyle = COLORS.current;
          ctx.beginPath(); ctx.arc(card.x + W * 0.16 + i * 22, cardY + 92, 9, 0, TAU); ctx.fill();
        }
        ctx.restore();
      });
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '700 28px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = COLORS.hot;
      ctx.fillText('I 电流 · V 电压 · R 电阻', W / 2, H * 0.88);
      ctx.restore();
    },

    // ---------- 第 2 课：欧姆定律 ----------
    ohmOverview(ctx, W, H, local, frames, t) {
      ohmOverviewCard(ctx, W, H, local / 24);
      ohmOverviewDecor(ctx, W, H, local);
    },

    ohmCircuit(ctx, W, H, local, frames, t) {
      const c = mainCircuit(W, H);
      drawWires(ctx, c.rect);
      drawBattery(ctx, c.battery.cx, c.battery.cy, 150, 120, { highlight: true });
      drawResistor(ctx, c.resistor.x, c.resistor.y, 230);
      drawSwitch(ctx, c.switch.x, c.switch.y, false);
      drawBulb(ctx, c.bulb.cx, c.bulb.cy, 56, true, t);
      chargeDots(ctx, c.rect, local, 9, { radius: 10 });
      const bx = c.battery.cx - 150;
      const topY = c.battery.cy - 70, botY = c.battery.cy + 70;
      ctx.save();
      ctx.strokeStyle = COLORS.hot; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(bx, botY); ctx.lineTo(bx, topY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, topY); ctx.lineTo(bx - 14, topY + 20); ctx.lineTo(bx + 14, topY + 20);
      ctx.closePath(); ctx.fillStyle = COLORS.hot; ctx.fill();
      ctx.restore();
    },

    ohmVoltUp(ctx, W, H, local, frames, t) {
      ohmCompare(ctx, W, H, local, {
        leftTitle: '电压加倍', leftSub: '推得更用力', leftDots: 4, leftColor: COLORS.hot,
        rightTitle: '电流加倍', rightSub: '小电荷更多更快', rightDots: 8, rightColor: COLORS.current,
        note: '电压越大，电流越大（成正比）',
      });
    },

    ohmResistUp(ctx, W, H, local, frames, t) {
      ohmCompare(ctx, W, H, local, {
        leftTitle: '电阻加倍', leftSub: '路变窄了', leftDots: 4, leftColor: COLORS.resistor,
        rightTitle: '电流减半', rightSub: '小电荷挤得慢', rightDots: 2, rightColor: COLORS.cold,
        note: '电阻越大，电流越小（成反比）',
      });
    },

    ohmFormula(ctx, W, H, local, frames, t) {
      const cards = [
        { x: W * 0.14, sym: 'I', name: '电流', color: COLORS.current },
        { x: W * 0.40, sym: 'V', name: '电压', color: COLORS.hot },
        { x: W * 0.66, sym: 'R', name: '电阻', color: COLORS.resistor },
      ];
      const cardW = W * 0.20, cardH = H * 0.30, cy = H * 0.34;
      cards.forEach((card) => {
        rr(ctx, card.x, cy, cardW, cardH, 24);
        ctx.fillStyle = COLORS.panel; ctx.fill();
        ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2; ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 64px "Baloo 2", "Microsoft YaHei", sans-serif';
        ctx.fillStyle = card.color;
        ctx.fillText(card.sym, card.x + cardW / 2, cy + cardH * 0.42);
        ctx.font = '400 28px "Microsoft YaHei", sans-serif';
        ctx.fillStyle = COLORS.text;
        ctx.fillText(card.name, card.x + cardW / 2, cy + cardH * 0.74);
      });
      ctx.save();
      ctx.textAlign = 'center'; ctx.font = '400 26px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = COLORS.sub;
      ctx.fillText('知道任意两个量，就能求出第三个', W / 2, cy + cardH + 60);
      ctx.restore();
    },

    ohmExample(ctx, W, H, local, frames, t) {
      const cards = [
        { x: W * 0.12, big: '5 V', sub: '电源电压' },
        { x: W * 0.40, big: '1 kΩ', sub: '电阻' },
        { x: W * 0.68, big: '5 mA', sub: '电流' },
      ];
      cards.forEach((card, ci) => {
        const appear = easeOutBack((local - ci * 12) / 18);
        ctx.save();
        ctx.globalAlpha = 1;
        const cardW = W * 0.20, cardH = H * 0.26;
        rr(ctx, card.x, H * 0.38, cardW, cardH, 24);
        ctx.fillStyle = COLORS.panel; ctx.fill();
        ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2; ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 54px "Baloo 2", "Microsoft YaHei", sans-serif';
        ctx.fillStyle = ci === 2 ? COLORS.current : COLORS.text;
        ctx.fillText(card.big, card.x + cardW / 2, H * 0.38 + cardH * 0.45);
        ctx.font = '400 24px "Microsoft YaHei", sans-serif';
        ctx.fillStyle = COLORS.sub;
        ctx.fillText(card.sub, card.x + cardW / 2, H * 0.38 + cardH * 0.78);
        ctx.restore();
      });
      ctx.save();
      ctx.textAlign = 'center'; ctx.font = '400 26px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = COLORS.hot;
      ctx.fillText('口算窍门：伏特 ÷ 千欧，直接就是毫安', W / 2, H * 0.74);
      ctx.restore();
    },

    ohmGraph(ctx, W, H, local, frames, t) {
      const ox = W * 0.30, oy = H * 0.72, axEnd = W * 0.82, ayTop = H * 0.28;
      ctx.save();
      // 坐标轴
      ctx.strokeStyle = COLORS.line; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(axEnd, oy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, ayTop); ctx.stroke();
      // 箭头
      ctx.fillStyle = COLORS.line;
      ctx.beginPath(); ctx.moveTo(axEnd, oy); ctx.lineTo(axEnd - 18, oy - 10); ctx.lineTo(axEnd - 18, oy + 10); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(ox, ayTop); ctx.lineTo(ox - 10, ayTop + 18); ctx.lineTo(ox + 10, ayTop + 18); ctx.closePath(); ctx.fill();
      ctx.textAlign = 'center'; ctx.font = '400 24px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = COLORS.sub;
      ctx.fillText('电压 V', axEnd - 40, oy + 40);
      ctx.fillText('电流 I', ox - 40, ayTop + 20);
      ctx.fillText('O', ox - 26, oy + 30);
      // 两条过原点直线：陡（电阻小）、缓（电阻大）
      const grow = easeOut(local / 30);
      const steep = { x: ox + (axEnd - ox) * 0.55 * grow, y: oy - (oy - ayTop) * 0.9 * grow };
      const flat = { x: ox + (axEnd - ox) * 0.85 * grow, y: oy - (oy - ayTop) * 0.45 * grow };
      ctx.lineWidth = 6;
      ctx.strokeStyle = COLORS.current;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(steep.x, steep.y); ctx.stroke();
      ctx.strokeStyle = COLORS.resistor;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(flat.x, flat.y); ctx.stroke();
      ctx.font = '400 24px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'left';
      ctx.fillStyle = COLORS.current; ctx.fillText('电阻小：线更陡', steep.x + 16, steep.y);
      ctx.fillStyle = COLORS.resistor; ctx.fillText('电阻大：线更缓', flat.x + 16, flat.y + 24);
      ctx.restore();
    },

    // ---------- 第 3 课：功率与能量 ----------
    peIntro(ctx, W, H, local, frames, t) {
      const cardW = W * 0.36, cardH = H * 0.34, cy = H * 0.30;
      const cards = [
        { x: W * 0.09, icon: '热', title: '电阻会不会烫坏？', sub: '发热太大就会烧坏', color: '#ff7a7a' },
        { x: W * 0.55, icon: '钟', title: '电池能撑多久？', sub: '看能量和耗电快慢', color: COLORS.cold },
      ];
      cards.forEach((c) => {
        panelCard(ctx, c.x, cy, cardW, cardH);
        centerText(ctx, c.icon, c.x + cardW / 2, cy + cardH * 0.28, '700 50px "Microsoft YaHei", sans-serif', c.color);
        centerText(ctx, c.title, c.x + cardW / 2, cy + cardH * 0.60, '700 28px "Microsoft YaHei", sans-serif', COLORS.text);
        centerText(ctx, c.sub, c.x + cardW / 2, cy + cardH * 0.82, '400 23px "Microsoft YaHei", sans-serif', COLORS.sub);
      });
    },

    pePower(ctx, W, H, local, frames, t) {
      panelCard(ctx, W * 0.27, H * 0.26, W * 0.46, H * 0.30, 30);
      centerText(ctx, 'P = V × I', W / 2, H * 0.40, '700 92px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.text);
      centerText(ctx, '功率 · 单位 瓦特（W）', W / 2, H * 0.55, '400 26px "Microsoft YaHei", sans-serif', COLORS.sub);
      const items = [
        { x: W * 0.18, label: '变成热', color: '#ff7a7a' },
        { x: W * 0.44, label: '变成光', color: COLORS.bulb },
        { x: W * 0.70, label: '变成转动', color: COLORS.current },
      ];
      items.forEach((it) => {
        panelCard(ctx, it.x, H * 0.66, W * 0.14, H * 0.14, 20);
        centerText(ctx, it.label, it.x + W * 0.07, H * 0.73, '400 24px "Microsoft YaHei", sans-serif', it.color);
      });
    },

    peFormula3(ctx, W, H, local, frames, t) {
      const cards = [
        { x: W * 0.09, big: 'P = V I', sub: '电压 × 电流' },
        { x: W * 0.40, big: 'P = I² R', sub: '电流平方 × 电阻' },
        { x: W * 0.71, big: 'P = V² / R', sub: '电压平方 ÷ 电阻' },
      ];
      cards.forEach((c) => {
        panelCard(ctx, c.x, H * 0.28, W * 0.20, H * 0.28);
        centerText(ctx, c.big, c.x + W * 0.10, H * 0.40, '700 38px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.hot);
        centerText(ctx, c.sub, c.x + W * 0.10, H * 0.56, '400 21px "Microsoft YaHei", sans-serif', COLORS.sub);
      });
      centerText(ctx, '例：5 V 接 100 Ω，电流 50 mA，三种写法都是 0.25 W', W / 2, H * 0.72, '400 26px "Microsoft YaHei", sans-serif', COLORS.text);
    },

    peRating(ctx, W, H, local, frames, t) {
      const rs = [
        { x: W * 0.16, w: 150, label: '0603 贴片', p: '1/10 W' },
        { x: W * 0.44, w: 210, label: '直插电阻', p: '1/4 W' },
        { x: W * 0.72, w: 270, label: '大功率', p: '1 W' },
      ];
      rs.forEach((r) => {
        const y = H * 0.42;
        drawResistor(ctx, r.x, y, r.w, { highlight: true });
        centerText(ctx, r.label, r.x + r.w / 2, H * 0.30, '700 26px "Microsoft YaHei", sans-serif', COLORS.text);
        centerText(ctx, '额定 ' + r.p, r.x + r.w / 2, H * 0.56, '400 24px "Microsoft YaHei", sans-serif', COLORS.hot);
      });
      centerText(ctx, '个头越大，散热越好；热散不出去，电阻就会烧坏', W / 2, H * 0.72, '400 26px "Microsoft YaHei", sans-serif', COLORS.sub);
    },

    peSquare(ctx, W, H, local, frames, t) {
      const ox = W * 0.30, oy = H * 0.72, axEnd = W * 0.82, ayTop = H * 0.28;
      ctx.save();
      ctx.strokeStyle = COLORS.line; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(axEnd, oy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, ayTop); ctx.stroke();
      centerText(ctx, '电压 V', axEnd - 40, oy + 40, '400 24px "Microsoft YaHei", sans-serif', COLORS.sub);
      centerText(ctx, '功率 P', ox - 40, ayTop + 20, '400 24px "Microsoft YaHei", sans-serif', COLORS.sub);
      const grow = easeOut(local / 30);
      ctx.strokeStyle = COLORS.hot; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ox, oy);
      for (let i = 0; i <= 20; i++) {
        const f = i / 20;
        ctx.lineTo(ox + (axEnd - ox) * f * grow, oy - (oy - ayTop) * f * f * grow);
      }
      ctx.stroke();
      centerText(ctx, '电压翻倍 → 功率变成 4 倍', W / 2, H * 0.22, '700 28px "Microsoft YaHei", sans-serif', COLORS.hot);
      ctx.restore();
    },

    peEnergy(ctx, W, H, local, frames, t) {
      centerText(ctx, 'E = P × t', W / 2, H * 0.30, '700 76px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.text);
      const items = [
        { x: W * 0.14, big: 'P', sub: '功率（瓦 W）' },
        { x: W * 0.45, big: '× t', sub: '时间（秒 / 时）' },
        { x: W * 0.72, big: 'E', sub: '能量（焦耳 / 瓦时）' },
      ];
      items.forEach((it) => {
        panelCard(ctx, it.x, H * 0.48, W * 0.18, H * 0.24);
        centerText(ctx, it.big, it.x + W * 0.09, H * 0.56, '700 44px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.current);
        centerText(ctx, it.sub, it.x + W * 0.09, H * 0.66, '400 20px "Microsoft YaHei", sans-serif', COLORS.sub);
      });
    },

    peBattery(ctx, W, H, local, frames, t) {
      const bx = W * 0.22, by = H * 0.46;
      ctx.save();
      ctx.lineWidth = 5; ctx.strokeStyle = COLORS.hot;
      rr(ctx, bx - 90, by - 55, 180, 110, 18); ctx.stroke();
      centerText(ctx, '3000 mAh', bx, by, '700 30px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.hot);
      ctx.restore();
      const rows = [
        { y: H * 0.34, big: '100 mA', sub: '平均电流' },
        { y: H * 0.50, big: '30 小时', sub: '续航 = 容量 ÷ 电流' },
        { y: H * 0.66, big: 'Ah × V', sub: '容量乘电压才是能量' },
      ];
      rows.forEach((r) => {
        panelCard(ctx, W * 0.52, r.y - 34, W * 0.34, 68);
        centerText(ctx, r.big, W * 0.69, r.y - 8, '700 30px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.text);
        centerText(ctx, r.sub, W * 0.69, r.y + 18, '400 21px "Microsoft YaHei", sans-serif', COLORS.sub);
      });
    },

    // ---------- 第 4 课：串联与并联 ----------
    spIntro(ctx, W, H, local, frames, t) {
      const cards = [
        { x: W * 0.10, title: '串联', sub: '首尾相接 · 一条路', color: COLORS.current },
        { x: W * 0.56, title: '并联', sub: '两端相接 · 几条路', color: COLORS.cold },
      ];
      cards.forEach((c) => {
        panelCard(ctx, c.x, H * 0.32, W * 0.34, H * 0.30);
        centerText(ctx, c.title, c.x + W * 0.17, H * 0.44, '700 44px "Microsoft YaHei", sans-serif', c.color);
        centerText(ctx, c.sub, c.x + W * 0.17, H * 0.58, '400 24px "Microsoft YaHei", sans-serif', COLORS.sub);
      });
    },

    spSeries(ctx, W, H, local, frames, t) {
      const c = mainCircuit(W, H);
      drawWires(ctx, c.rect);
      drawBattery(ctx, c.battery.cx, c.battery.cy, 130, 100);
      drawResistor(ctx, c.rect.x + 120, c.rect.y, 150);
      drawResistor(ctx, c.rect.x + 300, c.rect.y, 150);
      drawResistor(ctx, c.rect.x + 480, c.rect.y, 150);
      drawBulb(ctx, c.bulb.cx, c.bulb.cy, 56, true, t);
      chargeDots(ctx, c.rect, local, 9, { radius: 10 });
      centerText(ctx, '电流处处相同，电压按阻值来分', W / 2, H * 0.78, '400 26px "Microsoft YaHei", sans-serif', COLORS.sub);
    },

    spSeriesR(ctx, W, H, local, frames, t) {
      centerText(ctx, 'R = R1 + R2 + R3', W / 2, H * 0.30, '700 60px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.text);
      const rs = [{ x: W * 0.14, big: '1 kΩ' }, { x: W * 0.40, big: '2 kΩ' }, { x: W * 0.66, big: '3 kΩ' }];
      rs.forEach((r) => {
        panelCard(ctx, r.x, H * 0.46, W * 0.20, H * 0.22);
        centerText(ctx, r.big, r.x + W * 0.10, H * 0.57, '700 34px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.text);
      });
      centerText(ctx, '相加 = 6 kΩ，回路电流 1 mA', W / 2, H * 0.76, '400 26px "Microsoft YaHei", sans-serif', COLORS.current);
    },

    spParallel(ctx, W, H, local, frames, t) {
      const L = W * 0.22, R = W * 0.78, ty = H * 0.32, by = H * 0.62;
      ctx.save();
      ctx.lineWidth = 6; ctx.strokeStyle = COLORS.wire;
      ctx.beginPath(); ctx.moveTo(L, ty); ctx.lineTo(L, by); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(R, ty); ctx.lineTo(R, by); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(L, ty); ctx.lineTo(R, ty); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(L, by); ctx.lineTo(R, by); ctx.stroke();
      drawBattery(ctx, L, (ty + by) / 2, 110, 90);
      const cols = [W * 0.36, W * 0.50, W * 0.64];
      cols.forEach((cx) => {
        ctx.beginPath(); ctx.moveTo(cx, ty); ctx.lineTo(cx, by); ctx.stroke();
        drawResistor(ctx, cx - 60, (ty + by) / 2, 120, { narrow: true });
      });
      ctx.restore();
      centerText(ctx, '每条路电压相同，阻值越小电流越大', W / 2, H * 0.76, '400 26px "Microsoft YaHei", sans-serif', COLORS.sub);
    },

    spParallelR(ctx, W, H, local, frames, t) {
      centerText(ctx, '1/R = 1/R1 + 1/R2 + 1/R3', W / 2, H * 0.30, '700 50px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.text);
      panelCard(ctx, W * 0.16, H * 0.46, W * 0.68, H * 0.18);
      centerText(ctx, '总电阻比最小的那只还要小', W / 2, H * 0.52, '700 28px "Microsoft YaHei", sans-serif', COLORS.current);
      centerText(ctx, '两只一样大的电阻并联，阻值正好减半', W / 2, H * 0.60, '400 24px "Microsoft YaHei", sans-serif', COLORS.sub);
    },

    spCompare(ctx, W, H, local, frames, t) {
      const rows = [
        { k: '电流', s: '处处相同', p: '各支路相加' },
        { k: '电压', s: '相加等于总电压', p: '处处相同' },
        { k: '等效电阻', s: '相加，比最大还大', p: '倒数相加，比最小还小' },
        { k: '断开一只', s: '整串都没电', p: '其他照常工作' },
      ];
      const x0 = W * 0.18, col1 = W * 0.44, col2 = W * 0.68, rowH = 58, y0 = H * 0.34;
      centerText(ctx, '串联', col1, y0 - 34, '700 28px "Microsoft YaHei", sans-serif', COLORS.current);
      centerText(ctx, '并联', col2, y0 - 34, '700 28px "Microsoft YaHei", sans-serif', COLORS.cold);
      rows.forEach((r, i) => {
        const y = y0 + i * rowH;
        centerText(ctx, r.k, x0, y, '700 23px "Microsoft YaHei", sans-serif', COLORS.text, 'left');
        centerText(ctx, r.s, col1, y, '400 21px "Microsoft YaHei", sans-serif', COLORS.sub);
        centerText(ctx, r.p, col2, y, '400 21px "Microsoft YaHei", sans-serif', COLORS.sub);
      });
    },

    spUse(ctx, W, H, local, frames, t) {
      const cards = [
        { x: W * 0.10, big: '拼阻值', sub: '串起来加大，并联减小' },
        { x: W * 0.40, big: '插座并联', sub: '每个电器都拿到 220 V' },
        { x: W * 0.70, big: '电池串联', sub: '两节相加 1.5+1.5=3 V' },
      ];
      cards.forEach((c) => {
        panelCard(ctx, c.x, H * 0.34, W * 0.20, H * 0.30);
        centerText(ctx, c.big, c.x + W * 0.10, H * 0.44, '700 28px "Microsoft YaHei", sans-serif', COLORS.text);
        centerText(ctx, c.sub, c.x + W * 0.10, H * 0.58, '400 20px "Microsoft YaHei", sans-serif', COLORS.sub);
      });
    },

    // ---------- 第 5 课：分压器与基尔霍夫 ----------
    vdIntro(ctx, W, H, local, frames, t) {
      centerText(ctx, '只有 5 V，引脚只认 3.3 V', W / 2, H * 0.30, '700 34px "Microsoft YaHei", sans-serif', COLORS.text);
      panelCard(ctx, W * 0.14, H * 0.46, W * 0.22, H * 0.20);
      centerText(ctx, '5 V', W * 0.25, H * 0.56, '700 40px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.hot);
      centerText(ctx, '→', W * 0.50, H * 0.56, '700 40px sans-serif', COLORS.line);
      panelCard(ctx, W * 0.64, H * 0.46, W * 0.22, H * 0.20);
      centerText(ctx, '3.3 V', W * 0.75, H * 0.56, '700 40px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.current);
      centerText(ctx, '两只电阻就能解决，这就是分压器', W / 2, H * 0.74, '400 26px "Microsoft YaHei", sans-serif', COLORS.sub);
    },

    vdKCL(ctx, W, H, local, frames, t) {
      const nx = W * 0.5, ny = H * 0.46;
      ctx.save();
      ctx.fillStyle = COLORS.text; ctx.beginPath(); ctx.arc(nx, ny, 14, 0, TAU); ctx.fill();
      ctx.strokeStyle = COLORS.current; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(W * 0.18, ny); ctx.lineTo(nx - 20, ny); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(nx - 20, ny); ctx.lineTo(nx - 40, ny - 14); ctx.lineTo(nx - 40, ny + 14); ctx.closePath();
      ctx.fillStyle = COLORS.current; ctx.fill();
      centerText(ctx, 'I1 流入 5 mA', W * 0.26, ny - 42, '400 24px "Microsoft YaHei", sans-serif', COLORS.current);
      ctx.strokeStyle = COLORS.cold;
      ctx.beginPath(); ctx.moveTo(nx + 10, ny - 6); ctx.lineTo(W * 0.80, H * 0.32); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(nx + 10, ny + 6); ctx.lineTo(W * 0.80, H * 0.60); ctx.stroke();
      centerText(ctx, 'I2 3 mA', W * 0.74, H * 0.28, '400 24px "Microsoft YaHei", sans-serif', COLORS.cold);
      centerText(ctx, 'I3 2 mA', W * 0.74, H * 0.66, '400 24px "Microsoft YaHei", sans-serif', COLORS.cold);
      centerText(ctx, '流进 = 流出：5 = 3 + 2', W / 2, H * 0.78, '700 28px "Microsoft YaHei", sans-serif', COLORS.text);
      ctx.restore();
    },

    vdKVL(ctx, W, H, local, frames, t) {
      const c = mainCircuit(W, H);
      drawWires(ctx, c.rect);
      drawBattery(ctx, c.battery.cx, c.battery.cy, 130, 100, { highlight: true });
      drawResistor(ctx, c.resistor.x, c.resistor.y, 230);
      drawBulb(ctx, c.bulb.cx, c.bulb.cy, 56, true, t);
      chargeDots(ctx, c.rect, local, 9, { radius: 10 });
      centerText(ctx, '升高的 = 降低的：1.67 + 3.33 = 5 V', W / 2, H * 0.78, '700 26px "Microsoft YaHei", sans-serif', COLORS.text);
    },

    vdDivider(ctx, W, H, local, frames, t) {
      const L = W * 0.30, R = W * 0.70, ty = H * 0.28, my = H * 0.46, by = H * 0.64;
      ctx.save();
      ctx.lineWidth = 6; ctx.strokeStyle = COLORS.wire;
      ctx.beginPath(); ctx.moveTo(L, ty); ctx.lineTo(L, by); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(R, ty); ctx.lineTo(R, by); ctx.stroke();
      drawResistor(ctx, L - 60, ty + 30, 120, { highlight: true });
      drawResistor(ctx, L - 60, by - 30, 120, { highlight: true });
      ctx.beginPath(); ctx.moveTo(L, my); ctx.lineTo(R, my); ctx.stroke();
      drawBattery(ctx, R, my, 100, 80);
      centerText(ctx, 'R1 上', L, H * 0.22, '400 22px "Microsoft YaHei", sans-serif', COLORS.text);
      centerText(ctx, 'R2 下', L, H * 0.72, '400 22px "Microsoft YaHei", sans-serif', COLORS.text);
      centerText(ctx, 'Vout', R, my - 30, '400 22px "Microsoft YaHei", sans-serif', COLORS.current);
      centerText(ctx, 'Vout = Vin × R2 ÷ (R1 + R2)', W / 2, H * 0.78, '700 26px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.hot);
      ctx.restore();
    },

    vdRatio(ctx, W, H, local, frames, t) {
      const cards = [
        { x: W * 0.12, big: '5 V', sub: '输入 Vin' },
        { x: W * 0.38, big: '10 kΩ', sub: 'R1' },
        { x: W * 0.64, big: '20 kΩ', sub: 'R2' },
      ];
      cards.forEach((c) => {
        panelCard(ctx, c.x, H * 0.30, W * 0.20, H * 0.22);
        centerText(ctx, c.big, c.x + W * 0.10, H * 0.38, '700 32px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.text);
        centerText(ctx, c.sub, c.x + W * 0.10, H * 0.46, '400 21px "Microsoft YaHei", sans-serif', COLORS.sub);
      });
      centerText(ctx, 'Vout ≈ 3.33 V', W / 2, H * 0.58, '700 38px "Baloo 2", "Microsoft YaHei", sans-serif', COLORS.current);
      centerText(ctx, '两只相等 → 减半；同时放大十倍，比值不变', W / 2, H * 0.72, '400 24px "Microsoft YaHei", sans-serif', COLORS.sub);
    },

    vdLoad(ctx, W, H, local, frames, t) {
      centerText(ctx, '负载 RL 和 R2 并联，输出被拉低', W / 2, H * 0.26, '700 28px "Microsoft YaHei", sans-serif', COLORS.text);
      const cards = [
        { x: W * 0.14, big: '3.33 V', sub: '空载输出', color: COLORS.current },
        { x: W * 0.45, big: '2.00 V', sub: '接上 10 kΩ 负载', color: '#ff7a7a' },
      ];
      cards.forEach((c) => {
        panelCard(ctx, c.x, H * 0.38, W * 0.30, H * 0.24);
        centerText(ctx, c.big, c.x + W * 0.15, H * 0.46, '700 36px "Baloo 2", "Microsoft YaHei", sans-serif', c.color);
        centerText(ctx, c.sub, c.x + W * 0.15, H * 0.56, '400 22px "Microsoft YaHei", sans-serif', COLORS.sub);
      });
      centerText(ctx, '负载电阻至少是 R2 的十倍，输出才稳', W / 2, H * 0.72, '400 26px "Microsoft YaHei", sans-serif', COLORS.hot);
    },

    vdUse(ctx, W, H, local, frames, t) {
      const use = [{ x: W * 0.10, label: 'ADC 采样' }, { x: W * 0.40, label: '电位器旋钮' }, { x: W * 0.70, label: '电平转换' }];
      use.forEach((u) => {
        panelCard(ctx, u.x, H * 0.32, W * 0.20, H * 0.20);
        centerText(ctx, u.label, u.x + W * 0.10, H * 0.42, '700 24px "Microsoft YaHei", sans-serif', COLORS.current);
      });
      panelCard(ctx, W * 0.16, H * 0.58, W * 0.68, H * 0.18);
      centerText(ctx, '✕ 不能拿来给模块供电，供电要用稳压器', W / 2, H * 0.67, '700 26px "Microsoft YaHei", sans-serif', COLORS.hot);
    },
  };

  // 渲染器工厂：由播放器调用。
  window.createLessonRenderer = function (lesson, canvas) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const segs = lesson.segments;
    const fps = 30;
    const GAP = 0.25; // 段间停顿（秒）
    // 每段时长优先取真实旁白时长 audioSec，否则给 6 秒默认值。
    const segSec = segs.map((seg) => (Number(seg.audioSec) > 0 ? Number(seg.audioSec) : 6));
    const segStart = [];
    let acc = 0;
    segSec.forEach((s, i) => { segStart.push(acc); acc += s + (i < segSec.length - 1 ? GAP : 0); });
    const totalSec = acc;
    const totalFrames = Math.round(totalSec * fps);

    function segAt(timeSec) {
      for (let i = 0; i < segSec.length; i++) {
        if (timeSec < segStart[i] + segSec[i]) {
          return { seg: segs[i], index: i, local: timeSec - segStart[i], frames: Math.round(segSec[i] * fps), start: segStart[i] };
        }
      }
      const last = segSec.length - 1;
      return { seg: segs[last], index: last, local: segSec[last], frames: Math.round(segSec[last] * fps), start: segStart[last] };
    }

    function drawSubtitle(seg) {
      ctx.save();
      const maxW = W - 320;
      ctx.font = '500 30px "Microsoft YaHei", sans-serif';
      const chars = [...seg.narration];
      const lines = [];
      let line = '';
      for (const ch of chars) {
        if (ctx.measureText(line + ch).width > maxW && line) { lines.push(line); line = ch; }
        else line += ch;
      }
      if (line) lines.push(line);
      const boxH = lines.length * 42 + 28;
      const boxY = H - 150;
      ctx.fillStyle = 'rgba(10,22,38,0.72)';
      rr(ctx, 160, boxY, W - 320, boxH, 18); ctx.fill();
      ctx.fillStyle = COLORS.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach((ln, i) => {
        ctx.fillText(ln, W / 2, boxY + boxH / 2 + (i - (lines.length - 1) / 2) * 42);
      });
      ctx.restore();
    }

    return {
      fps, totalSec, totalFrames, segSec, segStart, segAt,
      render(timeSec) {
        const { seg, index, local, frames } = segAt(timeSec);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, COLORS.bg);
        grad.addColorStop(1, COLORS.bgSoft);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
        // 顶部标题
        ctx.save();
        ctx.font = '600 26px "Microsoft YaHei", sans-serif';
        ctx.fillStyle = COLORS.sub;
        ctx.textAlign = 'left';
        ctx.fillText(`${lesson.title}　|　${seg.title}`, 80, 80);
        ctx.restore();
        const beat = BEATS[seg.beats] || BEATS.overview;
        beat(ctx, W, H, Math.round(local * fps), frames, Math.round(timeSec * fps));
        drawSubtitle(seg);
      },
    };
  };
})();
