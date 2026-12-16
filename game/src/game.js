// Lantern Alley — spot the difference across three night-market scenes.
// State machine (title / playing / paused / clear / timeout), input for
// mouse and keyboard, scoring with combos, hint pulses and the clock.
import { LEVELS, PANEL } from './palettes.js';
import { differencesForLevel, nearestDifference } from './differences.js';
import { drawAlley } from './scene-art.js';
import { Particles } from './particles.js';
import { sound } from './audio.js';
import {
  BUTTONS, LEVEL_CARDS, drawButton, drawClear, drawFooter, drawHeader,
  drawPanelFrames, drawPaused, drawTimeout, drawTitle, text,
} from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const fx = new Particles();

const state = {
  screen: 'title', levelIndex: 0, diffs: [], found: new Set(),
  score: 0, combo: 0, bestCombo: 0, timeLeft: 0, hintCooldown: 0,
  hintPulse: null, wrongMarks: [], message: '', messageUntil: 0,
  hintsUsed: 0, wrongClicks: 0, stars: 0, shake: 0, lastTickSecond: -1,
  cursor: { x: 300, y: 256, visible: false }, elapsed: 0,
};

function loadLevel(index, keepScore) {
  state.levelIndex = index;
  const level = LEVELS[index];
  state.diffs = differencesForLevel(index, level.diffs);
  state.found = new Set();
  state.timeLeft = level.seconds;
  state.combo = 0; state.hintCooldown = 0; state.hintPulse = null;
  state.wrongMarks = []; state.message = ''; state.lastTickSecond = -1;
  if (!keepScore) { state.score = 0; state.bestCombo = 0; state.hintsUsed = 0; state.wrongClicks = 0; }
}
function startGame(index) {
  loadLevel(index, false);
  state.screen = 'playing';
  sound.unlock(); sound.click();
}
function say(message, seconds = 2.6) {
  state.message = message;
  state.messageUntil = state.elapsed + seconds;
}

function panelLocal(mx, my) {
  if (my < PANEL.y || my > PANEL.y + PANEL.h) return null;
  if (mx >= PANEL.leftX && mx <= PANEL.leftX + PANEL.w)
    return { x: mx - PANEL.leftX, y: my - PANEL.y, side: 0 };
  if (mx >= PANEL.rightX && mx <= PANEL.rightX + PANEL.w)
    return { x: mx - PANEL.rightX, y: my - PANEL.y, side: 1 };
  return null;
}
const panelOriginX = (side) => (side === 0 ? PANEL.leftX : PANEL.rightX);

function guess(local) {
  if (state.screen !== 'playing') return;
  const hit = nearestDifference(state.diffs, state.found, local.x, local.y);
  if (hit) {
    state.found.add(hit.id);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const points = 100 + (state.combo - 1) * 25;
    state.score += points;
    sound.found(state.combo);
    for (const side of [0, 1]) {
      fx.burst(panelOriginX(side) + hit.x, PANEL.y + hit.y,
        ['#ffd23f', '#ff7ab6', '#5fd4c4', '#ffffff'], 24);
    }
    fx.label(panelOriginX(local.side) + hit.x, PANEL.y + hit.y - 44,
      `+${points}`, '#ffd23f', 32);
    const remaining = state.diffs.length - state.found.size;
    say(remaining > 0 ? `Found: ${hit.label}! ${remaining} to go.` : `Found: ${hit.label}!`);
    if (remaining === 0) finishLevel();
  } else {
    state.combo = 0;
    state.wrongClicks += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.shake = 0.28;
    state.wrongMarks.push({ ...local, age: 0 });
    sound.wrong();
    fx.label(local.x + panelOriginX(local.side), PANEL.y + local.y - 34, '-5s', '#ff6b6b', 28);
    say('Not there — 5 seconds gone. Look again…');
    if (state.timeLeft <= 0) timeout();
  }
}

function useHint() {
  if (state.screen !== 'playing' || state.hintCooldown > 0) return;
  const unfound = state.diffs.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintPulse = { diff: pick, age: 0 };
  state.hintCooldown = 12;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 150);
  sound.hint();
  say('A lantern glows near one difference… (-150)');
}

function finishLevel() {
  const bonus = Math.ceil(state.timeLeft) * 10;
  state.score += bonus;
  const frac = state.timeLeft / LEVELS[state.levelIndex].seconds;
  state.stars = frac > 0.45 ? 3 : frac > 0.2 ? 2 : 1;
  state.screen = 'clear';
  if (state.levelIndex === LEVELS.length - 1) {
    sound.win();
    for (let i = 0; i < 5; i++)
      fx.burst(240 + i * 200, 180 + (i % 2) * 90,
        ['#ffd23f', '#ff5347', '#5fd4c4', '#ff7ab6'], 40, 1.5);
  } else sound.clear();
  say(`Time bonus +${bonus}`);
}
function timeout() {
  state.screen = 'timeout';
  sound.timeout();
}

function inRect(mx, my, r) { return mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h; }

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const mx = (event.clientX - rect.left) * (canvas.width / rect.width);
  const my = (event.clientY - rect.top) * (canvas.height / rect.height);
  sound.unlock();
  if (state.screen === 'title') {
    for (const card of LEVEL_CARDS)
      if (inRect(mx, my, card)) { loadLevel(card.level, false); sound.click(); return; }
    if (inRect(mx, my, BUTTONS.play)) startGame(state.levelIndex);
    return;
  }
  if (state.screen === 'clear') {
    if (state.levelIndex < LEVELS.length - 1 && inRect(mx, my, BUTTONS.next)) {
      loadLevel(state.levelIndex + 1, true); state.screen = 'playing'; sound.click();
    } else if (inRect(mx, my, BUTTONS.again)) startGame(0);
    return;
  }
  if (state.screen === 'timeout') {
    if (inRect(mx, my, BUTTONS.again)) startGame(state.levelIndex);
    return;
  }
  if (inRect(mx, my, BUTTONS.hint)) { useHint(); return; }
  if (inRect(mx, my, BUTTONS.pause)) {
    state.screen = state.screen === 'paused' ? 'playing' : 'paused'; sound.click(); return;
  }
  if (inRect(mx, my, BUTTONS.restart)) { startGame(state.levelIndex); return; }
  if (state.screen !== 'playing') return;
  const local = panelLocal(mx, my);
  if (local) { state.cursor.visible = false; guess(local); }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  sound.unlock();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  if (key === 'm') { say(sound.toggleMute() ? 'Sound off' : 'Sound on'); return; }
  if (state.screen === 'title') {
    if (['1', '2', '3'].includes(key)) loadLevel(Number(key) - 1, false);
    if (key === 'enter' || key === ' ') startGame(state.levelIndex);
    return;
  }
  if (state.screen === 'clear') {
    if (key === 'enter' || key === ' ') {
      if (state.levelIndex < LEVELS.length - 1) {
        loadLevel(state.levelIndex + 1, true); state.screen = 'playing';
      } else startGame(0);
    }
    return;
  }
  if (state.screen === 'timeout') {
    if (key === 'enter' || key === ' ' || key === 'r') startGame(state.levelIndex);
    return;
  }
  if (key === 'p') { state.screen = state.screen === 'paused' ? 'playing' : 'paused'; return; }
  if (state.screen !== 'playing') return;
  if (key === 'h') useHint();
  if (key === 'r') startGame(state.levelIndex);
  const step = event.shiftKey ? 28 : 12;
  if (key.startsWith('arrow')) {
    state.cursor.visible = true;
    if (key === 'arrowleft') state.cursor.x = Math.max(8, state.cursor.x - step);
    if (key === 'arrowright') state.cursor.x = Math.min(PANEL.w - 8, state.cursor.x + step);
    if (key === 'arrowup') state.cursor.y = Math.max(8, state.cursor.y - step);
    if (key === 'arrowdown') state.cursor.y = Math.min(PANEL.h - 8, state.cursor.y + step);
  }
  if (key === ' ' || key === 'enter') {
    state.cursor.visible = true;
    guess({ x: state.cursor.x, y: state.cursor.y, side: 0 });
  }
});

function drawFoundRings() {
  for (const d of state.diffs) {
    if (!state.found.has(d.id)) continue;
    for (const side of [0, 1]) {
      const x = panelOriginX(side) + d.x, y = PANEL.y + d.y;
      ctx.beginPath(); ctx.arc(x, y, d.r * 0.92, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(20,8,40,.75)'; ctx.lineWidth = 9; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, d.r * 0.92, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + d.r * 0.66, y - d.r * 0.66, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#7ed957'; ctx.fill();
      ctx.strokeStyle = '#123d1e'; ctx.lineWidth = 2.5; ctx.stroke();
      text(ctx, '✓', x + d.r * 0.66, y - d.r * 0.66 + 1, 18, '#123d1e');
    }
  }
}
function drawOverlaysOnPanels() {
  if (state.hintPulse) {
    const { diff, age } = state.hintPulse;
    for (const side of [0, 1]) {
      const x = panelOriginX(side) + diff.x, y = PANEL.y + diff.y;
      for (let i = 0; i < 3; i++) {
        const r = 16 + ((age * 90 + i * 26) % 78);
        ctx.globalAlpha = Math.max(0, 0.95 - r / 90);
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.strokeStyle = '#5ff2e0'; ctx.lineWidth = 5; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  for (const mark of state.wrongMarks) {
    const x = panelOriginX(mark.side) + mark.x, y = PANEL.y + mark.y;
    ctx.globalAlpha = Math.max(0, 1 - mark.age / 0.9);
    ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 17, y - 17); ctx.lineTo(x + 17, y + 17);
    ctx.moveTo(x + 17, y - 17); ctx.lineTo(x - 17, y + 17); ctx.stroke();
    ctx.lineCap = 'butt'; ctx.globalAlpha = 1;
  }
  if (state.cursor.visible && state.screen === 'playing') {
    for (const side of [0, 1]) {
      const x = panelOriginX(side) + state.cursor.x, y = PANEL.y + state.cursor.y;
      ctx.strokeStyle = side === 0 ? '#ffffff' : 'rgba(255,255,255,.55)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 28, y); ctx.lineTo(x - 10, y); ctx.moveTo(x + 10, y); ctx.lineTo(x + 28, y);
      ctx.moveTo(x, y - 28); ctx.lineTo(x, y - 10); ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 28);
      ctx.stroke();
    }
  }
}

function update(dt) {
  state.elapsed += dt;
  fx.update(dt);
  if (state.message && state.elapsed > state.messageUntil) state.message = '';
  state.wrongMarks = state.wrongMarks.filter((m) => (m.age += dt) < 0.9);
  if (state.hintPulse && (state.hintPulse.age += dt) > 1.6) state.hintPulse = null;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
  if (state.screen !== 'playing') return;
  state.timeLeft -= dt;
  state.hintCooldown = Math.max(0, state.hintCooldown - dt);
  const second = Math.ceil(state.timeLeft);
  if (second <= 10 && second > 0 && second !== state.lastTickSecond) {
    state.lastTickSecond = second; sound.tick();
  }
  if (state.timeLeft <= 0) { state.timeLeft = 0; timeout(); }
}

function render() {
  ctx.save();
  if (state.shake > 0) {
    const amp = state.shake * 22;
    ctx.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
  }
  ctx.fillStyle = '#180d3d'; ctx.fillRect(-20, -20, 1320, 760);
  const level = LEVELS[state.levelIndex];
  for (const side of [0, 1]) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(panelOriginX(side), PANEL.y, PANEL.w, PANEL.h, 14);
    ctx.clip();
    ctx.translate(panelOriginX(side), PANEL.y);
    drawAlley(ctx, level, state.diffs, side === 1, state.elapsed);
    ctx.restore();
  }
  drawPanelFrames(ctx);
  drawFoundRings();
  drawOverlaysOnPanels();
  drawHeader(ctx, state);
  drawFooter(ctx, state);
  fx.draw(ctx);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'clear') drawClear(ctx, state, state.levelIndex === LEVELS.length - 1);
  if (state.screen === 'timeout') drawTimeout(ctx, state);
  if (state.screen === 'paused') drawPaused(ctx);
  ctx.restore();
}

// Screenshot staging: ?shot=cover|rain|festival|win drops straight into a
// mid-hunt moment (rings on, counter and combo live) so the maker's
// screenshots show the real game exactly as it plays.
function stageShot(name) {
  const scenes = { cover: 0, rain: 1, festival: 2, win: 2, title: 0 };
  if (!(name in scenes)) return false;
  loadLevel(scenes[name], false);
  if (name === 'title') { state.screen = 'title'; return true; }
  state.screen = 'playing';
  const preFound = name === 'win' ? state.diffs.length : 3;
  state.diffs.slice(0, preFound).forEach((d) => state.found.add(d.id));
  state.combo = 4; state.bestCombo = 4;
  state.score = name === 'win' ? 2850 : 1250;
  state.timeLeft = LEVELS[state.levelIndex].seconds * 0.68;
  state.hintCooldown = 7;
  if (name !== 'win') {
    state.hintPulse = { diff: state.diffs[preFound], age: 0.55 };
    say(`Found: ${state.diffs[preFound - 1].label}! ${state.diffs.length - preFound} to go.`, 999);
  } else {
    state.stars = 3; state.hintsUsed = 1; state.wrongClicks = 2;
    state.screen = 'clear';
  }
  return true;
}

loadLevel(0, false);
const shot = new URLSearchParams(location.search).get('shot');
if (!stageShot(shot)) state.screen = 'title';

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
