// The hidden differences. Each entry names a painted element of the alley;
// scene-art.js draws that element one way on the left panel and the other
// way on the right. Positions jitter a little per scene so a memorised
// click map from scene 1 does not solve scene 3.
const BASE = [
  { id: 'lanternColour', x: 148, y: 86, r: 40, label: 'a lantern changed colour' },
  { id: 'moonPhase', x: 306, y: 58, r: 42, label: 'the moon changed phase' },
  { id: 'windowLight', x: 84, y: 238, r: 38, label: 'a window went dark' },
  { id: 'signShape', x: 502, y: 196, r: 42, label: 'the hanging sign changed' },
  { id: 'alleyCat', x: 168, y: 438, r: 44, label: 'the alley cat vanished' },
  { id: 'awningStripe', x: 356, y: 372, r: 48, label: 'the stall awning changed' },
  { id: 'missingLantern', x: 516, y: 104, r: 40, label: 'a lantern is missing' },
  { id: 'flowerPot', x: 258, y: 478, r: 40, label: 'the flowers changed colour' },
  { id: 'barrelBand', x: 452, y: 462, r: 42, label: 'a barrel lost its band' },
  { id: 'bannerFlag', x: 300, y: 150, r: 40, label: 'a banner flag changed' },
];

const JITTER = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [14, -8, -10, 6, 12, -14, -12, 10, -8, 16],
  [-12, 10, 12, -10, -14, 12, 10, -12, 14, -16],
];

export function differencesForLevel(levelIndex, count) {
  return BASE.slice(0, count).map((d, i) => ({
    ...d,
    x: d.x + JITTER[levelIndex][i],
    y: d.y + JITTER[levelIndex][(i + 3) % JITTER[levelIndex].length] / 2,
  }));
}

export function nearestDifference(diffs, found, x, y) {
  let best = null;
  for (const d of diffs) {
    if (found.has(d.id)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && (!best || dist < best.dist)) best = { diff: d, dist };
  }
  return best ? best.diff : null;
}
