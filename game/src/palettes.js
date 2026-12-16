// The three Lantern Alley scenes: one hand-drawn alley, three moods.
// Each level re-lights the same street (palette), adds weather or festival
// dressing, hides one more difference, and tightens the clock.
export const LEVELS = [
  {
    name: 'Dusk Market', tag: 'Scene 1 · the stalls open', seconds: 80, diffs: 8,
    sky: ['#2e1a5e', '#7b2d6e', '#e2603f', '#ffb347'], far: '#4a2568', roof: '#2a1748',
    wallL: '#5d2a52', wallR: '#6e2f4a', wallTrim: '#ffb347', ground: '#3d2148',
    cobble: '#57305e', awning: '#e23b3b', awningAlt: '#2e7fd9', glow: '#ffd97a',
    lanterns: ['#ff5347', '#ffb347', '#ff7ab6', '#ffd23f', '#ff8c42'],
    rain: false, fireworks: false, bunting: false, seed: 1207,
  },
  {
    name: 'Rainy Alley', tag: 'Scene 2 · puddles and umbrellas', seconds: 90, diffs: 9,
    sky: ['#0d1b3e', '#173a63', '#2a5d8a', '#5d8fb8'], far: '#1c3358', roof: '#101f3d',
    wallL: '#24405f', wallR: '#2b3a63', wallTrim: '#9fd8e8', ground: '#1a2c47',
    cobble: '#2c4a6e', awning: '#2e9e8f', awningAlt: '#e2603f', glow: '#ffe9a3',
    lanterns: ['#ffb347', '#ff7ab6', '#5fd4c4', '#ffd23f', '#ff8c42'],
    rain: true, fireworks: false, bunting: false, seed: 3311,
  },
  {
    name: 'Festival Finale', tag: 'Scene 3 · fireworks over the roofs', seconds: 100, diffs: 10,
    sky: ['#12082e', '#33125e', '#6e1d6e', '#c93b6e'], far: '#38165e', roof: '#1d0b3d',
    wallL: '#4a1d5e', wallR: '#5e2148', wallTrim: '#ffd23f', ground: '#2e1445',
    cobble: '#47255e', awning: '#c93b6e', awningAlt: '#2e9e8f', glow: '#fff3b0',
    lanterns: ['#ffd23f', '#ff5347', '#5fd4c4', '#ff7ab6', '#ffb347'],
    rain: false, fireworks: true, bunting: true, seed: 9021,
  },
];

// Panel geometry in the 1280x720 logical stage. Both panels share one
// local coordinate space, so a difference has a single (x, y) that is
// drawn, ringed and clicked identically on the left and the right.
export const PANEL = { w: 600, h: 512, y: 132, leftX: 24, rightX: 656 };
export const STAGE = { w: 1280, h: 720 };
