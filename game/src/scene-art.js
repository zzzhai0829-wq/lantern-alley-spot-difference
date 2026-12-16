// Hand-painted twin panels of Lantern Alley. drawAlley renders the whole
// street from primitives (no images); called twice per frame with the same
// seed and clock, so the panels are identical except where a difference
// element flips on the altered (right) panel.
import { PANEL } from './palettes.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}

export function drawLantern(ctx, x, y, r, colour, glowColour, sway) {
  const gx = x + sway;
  const glow = ctx.createRadialGradient(gx, y, 2, gx, y, r * 2.6);
  glow.addColorStop(0, glowColour + 'cc'); glow.addColorStop(1, glowColour + '00');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(gx, y, r * 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,40,.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - r - 14); ctx.lineTo(gx, y - r); ctx.stroke();
  ctx.save(); ctx.translate(gx, y);
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = colour; ctx.fill();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.34)';
  ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.25, r * 0.34, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,20,20,.45)'; ctx.lineWidth = 1.6;
  for (const k of [-0.55, -0.27, 0, 0.27, 0.55]) {
    ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * r + 2, r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#8a5a1d';
  rr(ctx, gx - r * 0.34, y - r - 5, r * 0.68, 6, 2); ctx.fill();
  rr(ctx, gx - r * 0.34, y + r - 1, r * 0.68, 6, 2); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(gx, y + r + 5); ctx.lineTo(gx, y + r + 17); ctx.stroke();
  circle(ctx, gx, y + r + 19, 3, '#ffd23f');
}

function drawMoon(ctx, x, y, full) {
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 74);
  glow.addColorStop(0, 'rgba(255,243,176,.75)'); glow.addColorStop(1, 'rgba(255,243,176,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 74, 0, Math.PI * 2); ctx.fill();
  circle(ctx, x, y, 30, '#fff3b0');
  circle(ctx, x - 9, y - 6, 5, '#e8d98a'); circle(ctx, x + 11, y + 10, 4, '#e8d98a');
  circle(ctx, x + 4, y - 14, 3, '#e8d98a');
  if (!full) circle(ctx, x + 17, y - 8, 26, 'rgba(46,26,94,.96)');
}

function drawPagoda(ctx, level) {
  ctx.fillStyle = level.far;
  const cx = 300;
  ctx.fillRect(cx - 34, 268, 68, 140);
  for (let i = 0; i < 4; i++) {
    const w = 118 - i * 20, y = 272 - i * 40;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, y); ctx.quadraticCurveTo(cx, y - 30, cx + w / 2, y);
    ctx.lineTo(cx + w / 2 - 14, y + 10); ctx.lineTo(cx - w / 2 + 14, y + 10);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(cx - (44 - i * 8), y + 8, 88 - i * 16, 30);
  }
  ctx.fillRect(cx - 2, 96, 4, 26); circle(ctx, cx, 92, 6, level.glow);
  for (let i = 0; i < 4; i++) for (const dx of [-20, 0, 20])
    { ctx.fillStyle = 'rgba(255,217,122,.9)'; ctx.fillRect(cx + dx - 4, 292 + i * 30 - i * 6, 8, 11); ctx.fillStyle = level.far; }
}

function drawBuilding(ctx, level, side, rand, altWindow, winPos) {
  const x = side < 0 ? -6 : 452, w = 154;
  ctx.fillStyle = side < 0 ? level.wallL : level.wallR;
  ctx.fillRect(x, 128, w, 292);
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  for (let y = 150; y < 420; y += 26) ctx.fillRect(x, y, w, 3);
  // tiled roof with upturned eaves
  ctx.fillStyle = level.roof;
  ctx.beginPath();
  const rx = side < 0 ? -18 : 440;
  ctx.moveTo(rx, 140); ctx.quadraticCurveTo(rx + 84, 96, rx + 172, 140);
  ctx.lineTo(rx + 156, 156); ctx.lineTo(rx + 14, 156); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(rx + 18 + i * 22, 146);
    ctx.quadraticCurveTo(rx + 28 + i * 22, 122, rx + 44 + i * 20, 138); ctx.stroke();
  }
  ctx.fillStyle = level.wallTrim; ctx.fillRect(x, 156, w, 5);
  // window grid, seeded so both panels match
  for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
    const wx = x + 18 + col * 46, wy = 178 + row * 58;
    const lit = rand() > 0.34;
    if (side < 0 && Math.abs(wx + 15 - winPos.x) < 26 && Math.abs(wy + 19 - winPos.y) < 34) continue;
    ctx.fillStyle = lit ? '#ffd97a' : '#1d1438';
    rr(ctx, wx, wy, 30, 38, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,40,.85)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx + 15, wy); ctx.lineTo(wx + 15, wy + 38);
    ctx.moveTo(wx, wy + 19); ctx.lineTo(wx + 30, wy + 19); ctx.stroke();
    if (lit) { ctx.fillStyle = 'rgba(255,140,66,.55)'; ctx.fillRect(wx + 3, wy + 24, 24, 11); }
  }
  // the difference window, drawn big and clear
  if (side < 0) {
    const { x: wx, y: wy } = { x: winPos.x - 17, y: winPos.y - 22 };
    ctx.fillStyle = altWindow ? '#1d1438' : '#ffe9a3';
    rr(ctx, wx, wy, 34, 44, 4); ctx.fill();
    ctx.strokeStyle = '#140a28'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx + 17, wy); ctx.lineTo(wx + 17, wy + 44);
    ctx.moveTo(wx, wy + 22); ctx.lineTo(wx + 34, wy + 22); ctx.stroke();
    if (!altWindow) { circle(ctx, wx + 24, wy + 13, 5, '#ff8c42'); }
  }
}

function drawSign(ctx, x, y, altered, colour) {
  ctx.strokeStyle = 'rgba(20,10,40,.9)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 34, y - 52); ctx.lineTo(x, y - 34); ctx.stroke();
  ctx.fillStyle = altered ? '#2e9e8f' : colour;
  rr(ctx, x - 26, y - 34, 52, 68, 8); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#fff7e0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  if (altered) { // diamond glyph
    ctx.beginPath(); ctx.moveTo(x, y - 20); ctx.lineTo(x + 15, y); ctx.lineTo(x, y + 20);
    ctx.lineTo(x - 15, y); ctx.closePath(); ctx.stroke();
    circle(ctx, x, y, 4, '#fff7e0');
  } else { // round glyph with strokes
    ctx.beginPath(); ctx.arc(x, y - 6, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 13, y + 16); ctx.lineTo(x + 13, y + 16);
    ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 24); ctx.stroke();
  }
  ctx.lineCap = 'butt';
}

function drawCat(ctx, x, y) {
  ctx.fillStyle = '#241436';
  ctx.beginPath(); ctx.ellipse(x, y, 30, 17, 0, 0, Math.PI * 2); ctx.fill(); // body
  circle(ctx, x + 26, y - 14, 14, '#241436'); // head
  ctx.beginPath(); // ears
  ctx.moveTo(x + 15, y - 24); ctx.lineTo(x + 19, y - 38); ctx.lineTo(x + 26, y - 26);
  ctx.moveTo(x + 28, y - 27); ctx.lineTo(x + 37, y - 38); ctx.lineTo(x + 39, y - 23);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#241436'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 27, y + 4);
  ctx.quadraticCurveTo(x - 48, y - 6, x - 42, y - 30); ctx.stroke(); // tail up
  ctx.lineCap = 'butt';
  circle(ctx, x + 22, y - 16, 2.6, '#ffd23f'); circle(ctx, x + 31, y - 16, 2.6, '#ffd23f');
  ctx.strokeStyle = '#ff7ab6'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 14, y - 4); ctx.quadraticCurveTo(x + 26, y + 2, x + 38, y - 4); ctx.stroke();
}

function drawStall(ctx, level, altAwning, awningPos) {
  const x = 262, y = 398;
  ctx.fillStyle = '#4a2c1a'; ctx.fillRect(x, y, 196, 66); // counter
  ctx.fillStyle = '#6e4426'; ctx.fillRect(x - 6, y - 8, 208, 12);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + i * 40, y + 4); ctx.lineTo(x + i * 40, y + 62); ctx.stroke(); }
  ctx.fillStyle = '#3a2210'; ctx.fillRect(x + 8, 330, 8, 72); ctx.fillRect(x + 180, 330, 8, 72);
  // goods: fruit piles, jars, steamer baskets
  const goods = ['#ff8c42', '#ffd23f', '#ff5347', '#7ed957', '#ff7ab6'];
  goods.forEach((c, i) => {
    const gx = x + 26 + i * 38;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3 - a; b++)
      circle(ctx, gx + b * 13 - (2 - a) * 6, y - 16 - a * 11, 8, c);
  });
  // striped awning (the difference)
  const main = altAwning ? level.awningAlt : level.awning;
  const top = awningPos.y - 46;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#fff3e0' : main;
    ctx.beginPath();
    ctx.moveTo(x - 16 + i * 29, top + 34); ctx.lineTo(x + 6 + i * 29, top);
    ctx.lineTo(x + 35 + i * 29, top); ctx.lineTo(x + 13 + i * 29, top + 34);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 2 + i * 29, top + 36, 14, 0, Math.PI); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(20,10,40,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 16, top + 34); ctx.lineTo(x + 216, top + 34); ctx.stroke();
}

function drawCratesAndBarrel(ctx, altBarrel, barrelPos, catPos, showCat) {
  const crate = (x, y, s) => {
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x, y, s, s);
    ctx.strokeStyle = '#5d3a17'; ctx.lineWidth = 3; ctx.strokeRect(x, y, s, s);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s, y + s);
    ctx.moveTo(x + s, y); ctx.lineTo(x, y + s); ctx.stroke();
  };
  crate(104, 448, 52); crate(158, 448, 52); crate(130, 398, 52);
  circle(ctx, 130, 444, 10, '#ff8c42'); circle(ctx, 184, 444, 10, '#ffd23f');
  if (showCat) drawCat(ctx, catPos.x, catPos.y);
  // barrel with (or without) its iron band
  const bx = barrelPos.x, by = barrelPos.y;
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath(); ctx.ellipse(bx, by, 30, 42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#96602e';
  ctx.beginPath(); ctx.ellipse(bx, by - 40, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,32,10,.7)'; ctx.lineWidth = 2;
  for (const dx of [-18, -6, 6, 18]) {
    ctx.beginPath(); ctx.moveTo(bx + dx, by - 38);
    ctx.quadraticCurveTo(bx + dx * 1.25, by, bx + dx, by + 38); ctx.stroke();
  }
  ctx.fillStyle = '#2b2b3d';
  ctx.fillRect(bx - 30, by - 30, 60, 8); ctx.fillRect(bx - 30, by + 24, 60, 8);
  if (!altBarrel) ctx.fillRect(bx - 31, by - 4, 62, 9); // middle band: the difference
  circle(ctx, bx - 8, by - 48, 9, '#ff5347'); circle(ctx, bx + 10, by - 50, 8, '#ffd23f');
}

function drawFlowerPot(ctx, x, y, altered) {
  ctx.fillStyle = '#b5502e';
  ctx.beginPath(); ctx.moveTo(x - 24, y - 6); ctx.lineTo(x + 24, y - 6);
  ctx.lineTo(x + 17, y + 26); ctx.lineTo(x - 17, y + 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d96c3f'; ctx.fillRect(x - 27, y - 14, 54, 10);
  ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 3;
  const petal = altered ? '#5fd4c4' : '#ff7ab6';
  const spots = [[-18, -34], [0, -44], [18, -34], [-9, -24], [10, -25]];
  for (const [dx, dy] of spots) {
    ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.quadraticCurveTo(x + dx / 2, y + dy / 2, x + dx, y + dy); ctx.stroke();
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, x + dx + Math.cos(a) * 7, y + dy + Math.sin(a) * 7, 6, petal);
    }
    circle(ctx, x + dx, y + dy, 4.5, '#ffd23f');
  }
  ctx.fillStyle = '#3fae6a';
  for (const [dx, dy] of [[-22, -16], [22, -18], [0, -20]]) {
    ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 11, 5, dx > 0 ? -0.6 : 0.6, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawAlley(ctx, level, diffs, altered, time) {
  const rand = rng(level.seed);
  const has = (id) => diffs.some((d) => d.id === id);
  const alt = (id) => altered && has(id);
  const pos = (id, fx, fy) => { const d = diffs.find((v) => v.id === id); return d || { x: fx, y: fy }; };
  const W = PANEL.w, H = PANEL.h;

  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  level.sky.forEach((c, i) => sky.addColorStop(i / (level.sky.length - 1), c));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 90; i++) { // stars, seeded identical on both panels
    const sx = rand() * W, sy = rand() * 240, sr = rand() * 1.8 + 0.5;
    ctx.globalAlpha = 0.35 + rand() * 0.65; circle(ctx, sx, sy, sr, '#fff7e0');
  }
  ctx.globalAlpha = 1;

  if (level.fireworks) {
    const bursts = [[92, 74, '#ffd23f'], [508, 62, '#5fd4c4'], [392, 118, '#ff7ab6'], [196, 44, '#ff8c42']];
    for (const [bx, by, c] of bursts) {
      ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.9;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2, r1 = 12, r2 = 34 + (i % 3) * 9;
        ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * r1, by + Math.sin(a) * r1);
        ctx.lineTo(bx + Math.cos(a) * r2, by + Math.sin(a) * r2); ctx.stroke();
        circle(ctx, bx + Math.cos(a) * r2, by + Math.sin(a) * r2, 2.6, c);
      }
      ctx.globalAlpha = 1;
    }
  }

  const moon = pos('moonPhase', 306, 58);
  drawMoon(ctx, moon.x, moon.y, alt('moonPhase'));
  drawPagoda(ctx, level);
  drawBuilding(ctx, level, -1, rand, alt('windowLight'), pos('windowLight', 84, 238));
  drawBuilding(ctx, level, 1, rand, false, pos('windowLight', 84, 238));

  // vertical shop signs with painted glyph strokes
  const signColours = ['#c93b6e', '#2e7fd9', '#e2603f', '#2e9e8f'];
  [[158, 252], [158, 352], [442, 318]].forEach(([sx, sy], i) => {
    ctx.fillStyle = signColours[(i + level.seed) % 4];
    rr(ctx, sx - 17, sy - 42, 34, 84, 6); ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = '#fff7e0'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (let g = 0; g < 3; g++) {
      const gy = sy - 26 + g * 26;
      ctx.beginPath(); ctx.moveTo(sx - 8, gy); ctx.lineTo(sx + 8, gy);
      ctx.moveTo(sx, gy - 6); ctx.lineTo(sx, gy + 8);
      ctx.moveTo(sx - 7, gy + 8); ctx.lineTo(sx + 7, gy + 8); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  });
  const sign = pos('signShape', 502, 196);
  drawSign(ctx, sign.x, sign.y, alt('signShape'), '#c93b6e');

  // ground: cobbled lane narrowing to the pagoda, warm light pools
  ctx.fillStyle = level.ground; ctx.fillRect(0, 408, W, H - 408);
  ctx.fillStyle = 'rgba(255,183,71,.14)';
  ctx.beginPath(); ctx.moveTo(196, 408); ctx.lineTo(404, 408); ctx.lineTo(520, H); ctx.lineTo(80, H);
  ctx.closePath(); ctx.fill();
  for (let row = 0; row < 5; row++) {
    const gy = 424 + row * 20, gw = 30 + row * 9;
    for (let x = 8 + (row % 2) * 18; x < W - 10; x += gw + 8) {
      ctx.fillStyle = level.cobble;
      ctx.beginPath(); ctx.ellipse(x + gw / 2, gy, gw / 2, 7 + row, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.10)';
      ctx.beginPath(); ctx.ellipse(x + gw / 2 - 4, gy - 3, gw / 3, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (level.rain) { // puddles mirroring the lanterns
    for (const [px, py, pw, c] of [[150, 486, 86, '#ffb347'], [330, 498, 110, '#ff7ab6'], [478, 484, 74, '#5fd4c4']]) {
      ctx.fillStyle = 'rgba(120,190,235,.34)';
      ctx.beginPath(); ctx.ellipse(px, py, pw / 2, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c + '88';
      ctx.beginPath(); ctx.ellipse(px - 8, py, pw / 5, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  drawStall(ctx, level, alt('awningStripe'), pos('awningStripe', 356, 372));
  // small side stall, left
  ctx.fillStyle = '#4a2c1a'; ctx.fillRect(28, 414, 96, 52);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#fff3e0' : '#2e7fd9';
    ctx.beginPath(); ctx.moveTo(20 + i * 28, 392); ctx.lineTo(38 + i * 28, 362);
    ctx.lineTo(62 + i * 28, 362); ctx.lineTo(46 + i * 28, 392); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 6; i++) circle(ctx, 44 + i * 15, 406, 8, level.lanterns[i % level.lanterns.length]);

  drawCratesAndBarrel(ctx, alt('barrelBand'), pos('barrelBand', 452, 462),
    pos('alleyCat', 168, 438), !alt('alleyCat'));
  const pot = pos('flowerPot', 258, 478);
  drawFlowerPot(ctx, pot.x, pot.y, alt('flowerPot'));
  drawFlowerPot(ctx, 540, 484, false);

  // lantern strings sagging across the lane (sway is clock-only: both
  // panels sway together, so motion never creates a false difference)
  const strings = [
    { y: 44, sag: 52, n: 7, r: 21 },
    { y: 128, sag: 44, n: 6, r: 18 },
    { y: 214, sag: 38, n: 5, r: 15 },
  ];
  strings.forEach((s, si) => {
    ctx.strokeStyle = 'rgba(16,8,36,.85)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-6, s.y);
    ctx.quadraticCurveTo(W / 2, s.y + s.sag * 2, W + 6, s.y); ctx.stroke();
    for (let i = 0; i < s.n; i++) {
      const t = (i + 0.5) / s.n;
      const lx = t * W, ly = s.y + Math.sin(t * Math.PI) * s.sag + s.r + 12;
      const sway = Math.sin(time * 1.4 + si * 2 + i * 1.3) * 2.4;
      drawLantern(ctx, lx, ly, s.r, level.lanterns[(i + si * 2) % level.lanterns.length],
        level.glow, sway);
    }
  });
  // difference lanterns sit proud of the strings so they read clearly
  const lc = pos('lanternColour', 148, 86);
  drawLantern(ctx, lc.x, lc.y, 25, alt('lanternColour') ? '#2ed3c6' : '#ff5347', level.glow,
    Math.sin(time * 1.4) * 2.4);
  const ml = pos('missingLantern', 516, 104);
  if (alt('missingLantern')) {
    ctx.strokeStyle = 'rgba(16,8,36,.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ml.x, ml.y - 38); ctx.lineTo(ml.x, ml.y - 16); ctx.stroke();
    ctx.beginPath(); ctx.arc(ml.x, ml.y - 10, 6, Math.PI * 0.2, Math.PI * 1.5); ctx.stroke();
  } else {
    drawLantern(ctx, ml.x, ml.y, 24, '#ffb347', level.glow, Math.sin(time * 1.4 + 2) * 2.4);
  }
  // banner flags on the middle string (scene 3 difference; drawn always,
  // only counted when the level lists it)
  const bf = pos('bannerFlag', 300, 150);
  const flagColours = ['#ff5347', '#ffd23f', '#5fd4c4', '#ff7ab6', '#ff8c42', '#7ed957', '#2e7fd9'];
  for (let i = 0; i < 7; i++) {
    const fx = bf.x - 108 + i * 36, fy = bf.y - 26 + Math.abs(i - 3) * -4 + 12;
    const isDiff = i === 3;
    ctx.fillStyle = isDiff && alt('bannerFlag') ? '#2ed3c6' : flagColours[i];
    ctx.beginPath(); ctx.moveTo(fx - 13, fy); ctx.lineTo(fx + 13, fy); ctx.lineTo(fx, fy + 30);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,40,.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  if (level.bunting) {
    for (let i = 0; i < 12; i++) {
      const fx = 30 + i * 49, fy = 292 + Math.sin(i / 11 * Math.PI) * 26;
      ctx.fillStyle = flagColours[i % flagColours.length];
      ctx.beginPath(); ctx.moveTo(fx - 11, fy); ctx.lineTo(fx + 11, fy); ctx.lineTo(fx, fy + 24);
      ctx.closePath(); ctx.fill();
    }
  }

  if (level.rain) {
    ctx.strokeStyle = 'rgba(180,220,255,.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    const rainRand = rng(level.seed + 77);
    for (let i = 0; i < 130; i++) {
      const rx = rainRand() * W, base = rainRand() * H;
      const ry = (base + time * 340) % H;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 17); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }

  // warm vignette to seat the scene
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(10,4,30,.42)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
}
