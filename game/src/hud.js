// Header, footer and overlay screens. Everything the judge must read at a
// glance lives here: how many differences remain (huge), the timer bar,
// score and combo, and the hint button with its cooldown sweep.
import { LEVELS, PANEL, STAGE } from './palettes.js';

export const BUTTONS = {
  hint: { x: 24, y: 656, w: 196, h: 50, label: 'HINT  (H)' },
  pause: { x: 1060, y: 656, w: 92, h: 50, label: 'PAUSE' },
  restart: { x: 1164, y: 656, w: 92, h: 50, label: 'RETRY' },
  play: { x: 490, y: 470, w: 300, h: 74, label: '▶  PLAY' },
  next: { x: 490, y: 478, w: 300, h: 70, label: 'NEXT SCENE  ▶' },
  again: { x: 490, y: 492, w: 300, h: 70, label: 'PLAY AGAIN' },
};
export const LEVEL_CARDS = [0, 1, 2].map((i) => ({ x: 310 + i * 230, y: 356, w: 200, h: 92, level: i }));

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export function text(ctx, str, x, y, size, colour, align = 'center', weight = 900) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = colour; ctx.fillText(str, x, y);
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function drawButton(ctx, b, opts = {}) {
  const { fill = '#e2603f', edge = '#ffd23f', colour = '#fff7e0', size = 24, dim = 0 } = opts;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  if (dim > 0) { rr(ctx, b.x, b.y, b.w * Math.min(1, dim), b.h, 14); ctx.fillStyle = 'rgba(16,8,36,.55)'; ctx.fill(); }
  rr(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.strokeStyle = edge; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, size, colour);
}

export function drawHeader(ctx, s) {
  const level = LEVELS[s.levelIndex];
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#241453'); g.addColorStop(1, '#180d3d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, STAGE.w, 128);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, 126, STAGE.w, 3);

  text(ctx, '🏮 LANTERN ALLEY', 28, 34, 37, '#fff3b0', 'left');
  text(ctx, `${level.name} — spot the differences`, 30, 74, 21, '#cbb8ff', 'left', 700);
  // scene pips
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(36 + i * 30, 102, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < s.levelIndex ? '#7ed957' : i === s.levelIndex ? '#ffd23f' : '#4a3577';
    ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.stroke();
  }

  // the remaining counter: the biggest thing on screen
  const remaining = s.diffs.length - s.found.size;
  rr(ctx, 452, 10, 376, 84, 20);
  const pill = ctx.createLinearGradient(0, 10, 0, 94);
  pill.addColorStop(0, '#c93b6e'); pill.addColorStop(1, '#8e1d52');
  ctx.fillStyle = pill; ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, `${remaining} LEFT`, 640, 44, 52, '#ffffff');
  for (let i = 0; i < s.diffs.length; i++) {
    ctx.beginPath(); ctx.arc(640 + (i - (s.diffs.length - 1) / 2) * 30, 80, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < s.found.size ? '#7ed957' : 'rgba(255,255,255,.28)';
    ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; ctx.stroke();
    if (i < s.found.size) text(ctx, '✓', 640 + (i - (s.diffs.length - 1) / 2) * 30, 81, 13, '#123d1e');
  }

  text(ctx, `SCORE ${s.score}`, 1252, 32, 33, '#fff7e0', 'right');
  const comboColour = s.combo >= 3 ? '#ffd23f' : '#cbb8ff';
  text(ctx, s.combo > 1 ? `🔥 COMBO ×${s.combo}` : 'combo ×1', 1252, 70, 25, comboColour, 'right');
  text(ctx, `⏱ ${Math.ceil(Math.max(0, s.timeLeft))}s`, 1252, 102, 23,
    s.timeLeft <= 10 ? '#ff6b6b' : '#9fd8e8', 'right');

  // timer bar
  const frac = Math.max(0, Math.min(1, s.timeLeft / level.seconds));
  rr(ctx, 24, 108, 800, 13, 7); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
  if (frac > 0) {
    rr(ctx, 24, 108, Math.max(14, 800 * frac), 13, 7);
    ctx.fillStyle = frac > 0.45 ? '#7ed957' : frac > 0.22 ? '#ffb347' : '#ff5347';
    ctx.fill();
  }
}

export function drawFooter(ctx, s) {
  ctx.fillStyle = '#180d3d'; ctx.fillRect(0, 648, STAGE.w, 72);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, 648, STAGE.w, 3);
  const cool = s.hintCooldown > 0 ? s.hintCooldown / 12 : 0;
  drawButton(ctx, { ...BUTTONS.hint, label: cool > 0 ? 'HINT' : BUTTONS.hint.label }, {
    fill: cool > 0 ? '#5d4a7a' : '#2e9e8f', dim: cool,
    size: 23,
  });
  if (cool > 0) text(ctx, `${Math.ceil(s.hintCooldown)}s`, BUTTONS.hint.x + 162, 682, 21, '#ffd97a');
  text(ctx, s.message || 'Click either picture where they differ · wrong clicks cost 5s',
    640, 682, 22, '#e8defc', 'center', 700);
  drawButton(ctx, BUTTONS.pause, { fill: '#4a3577', edge: '#9f8fd0', size: 19 });
  drawButton(ctx, BUTTONS.restart, { fill: '#4a3577', edge: '#9f8fd0', size: 19 });
}

export function drawPanelFrames(ctx) {
  for (const x of [PANEL.leftX, PANEL.rightX]) {
    rr(ctx, x - 4, PANEL.y - 4, PANEL.w + 8, PANEL.h + 8, 16);
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.stroke();
    rr(ctx, x - 4, PANEL.y - 4, PANEL.w + 8, PANEL.h + 8, 16);
    ctx.strokeStyle = 'rgba(20,8,40,.65)'; ctx.lineWidth = 9; ctx.stroke();
  }
  text(ctx, 'ORIGINAL', PANEL.leftX + 86, PANEL.y + 24, 19, 'rgba(255,247,224,.92)');
  text(ctx, 'SPOT IT!', PANEL.rightX + PANEL.w - 76, PANEL.y + 24, 19, 'rgba(255,247,224,.92)');
}

function dim(ctx, alpha = 0.62) {
  ctx.fillStyle = `rgba(14,6,36,${alpha})`; ctx.fillRect(0, 0, STAGE.w, STAGE.h);
}
function panelCard(ctx, x, y, w, h) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
  rr(ctx, x, y, w, h, 24); ctx.fillStyle = 'rgba(32,18,74,.96)'; ctx.fill(); ctx.restore();
  rr(ctx, x, y, w, h, 24); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.stroke();
}

export function drawTitle(ctx, s) {
  dim(ctx, 0.45);
  text(ctx, '🏮 LANTERN ALLEY 🏮', 640, 196, 76, '#fff3b0');
  text(ctx, 'Two pictures of the night market. A handful of things changed.', 640, 252, 27, '#e8defc', 'center', 700);
  text(ctx, 'Find every difference before the lanterns burn down!', 640, 288, 27, '#e8defc', 'center', 700);
  for (const card of LEVEL_CARDS) {
    const lv = LEVELS[card.level];
    const selected = card.level === s.levelIndex;
    rr(ctx, card.x, card.y, card.w, card.h, 16);
    ctx.fillStyle = selected ? '#c93b6e' : 'rgba(48,30,96,.92)'; ctx.fill();
    ctx.strokeStyle = selected ? '#ffd23f' : '#7a63b8'; ctx.lineWidth = selected ? 4 : 2; ctx.stroke();
    text(ctx, `SCENE ${card.level + 1}`, card.x + card.w / 2, card.y + 24, 19, '#ffd97a');
    text(ctx, lv.name, card.x + card.w / 2, card.y + 52, 25, '#ffffff');
    text(ctx, `${lv.diffs} differences · ${lv.seconds}s`, card.x + card.w / 2, card.y + 76, 18, '#e8defc', 'center', 700);
  }
  drawButton(ctx, BUTTONS.play, { size: 34 });
  text(ctx, 'Mouse: click a difference   ·   Keys: arrows + Space, H hint, P pause, M mute, 1-3 scene',
    640, 592, 21, '#cbb8ff', 'center', 700);
  text(ctx, 'Wrong clicks cost 5 seconds and break your combo. Hints cost 150 points.',
    640, 624, 21, '#cbb8ff', 'center', 700);
}

export function drawClear(ctx, s, isFinal) {
  dim(ctx, 0.5);
  panelCard(ctx, 340, 168, 600, 400);
  text(ctx, isFinal ? '🎆 FESTIVAL COMPLETE! 🎆' : '✨ SCENE CLEAR! ✨', 640, 232, 46, '#fff3b0');
  text(ctx, isFinal ? 'Every lantern in the alley is accounted for.'
    : `${LEVELS[s.levelIndex].name} solved with ${Math.ceil(s.timeLeft)}s to spare.`,
    640, 282, 24, '#e8defc', 'center', 700);
  text(ctx, `SCORE  ${s.score}`, 640, 342, 44, '#ffffff');
  text(ctx, `best combo ×${s.bestCombo}   ·   hints used ${s.hintsUsed}   ·   wrong clicks ${s.wrongClicks}`,
    640, 392, 22, '#cbb8ff', 'center', 700);
  text(ctx, '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars), 640, 440, 44, '#ffd23f');
  drawButton(ctx, isFinal ? BUTTONS.again : BUTTONS.next, { size: 30 });
}

export function drawTimeout(ctx, s) {
  dim(ctx, 0.55);
  panelCard(ctx, 340, 168, 600, 400);
  text(ctx, '🕯️ THE LANTERNS WENT OUT', 640, 236, 42, '#ffb3a3');
  const remaining = s.diffs.length - s.found.size;
  text(ctx, `${remaining} difference${remaining === 1 ? '' : 's'} still hiding in ${LEVELS[s.levelIndex].name}.`,
    640, 290, 25, '#e8defc', 'center', 700);
  text(ctx, `SCORE  ${s.score}`, 640, 352, 44, '#ffffff');
  text(ctx, 'The rings show what you found — try the hint (H) next run.',
    640, 404, 22, '#cbb8ff', 'center', 700);
  text(ctx, '☆☆☆', 640, 446, 40, '#7a63b8');
  drawButton(ctx, BUTTONS.again, { size: 30 });
}

export function drawPaused(ctx) {
  dim(ctx, 0.55);
  text(ctx, '⏸ PAUSED', 640, 320, 64, '#fff3b0');
  text(ctx, 'Press P or click PAUSE to keep hunting.', 640, 382, 26, '#e8defc', 'center', 700);
}
