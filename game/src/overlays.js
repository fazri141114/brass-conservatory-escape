// Everything that sits over the room: the lock counter, the objective line,
// the inventory bar, and the three panels (keypad, moon dial, clue close-ups).

import { ITEMS, MOON_PHASES, elapsedSeconds, formatClock, locksOpen, objectiveFor } from './puzzles.js';

const BRASS = '#c9973f';
const BRASS_LIGHT = '#f2d492';
const CREAM = '#f4ead2';

function box(ctx, x, y, w, h, r, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function text(ctx, value, x, y, { size = 18, color = CREAM, align = 'center', weight = '' } = {}) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, serif`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function wrap(ctx, value, x, y, maxWidth, lineHeight, options = {}) {
  const words = value.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      text(ctx, line, x, yy, options);
      line = word;
      yy += lineHeight;
    } else line = trial;
  }
  if (line) text(ctx, line, x, yy, options);
  return yy;
}

export function drawHud(ctx, state, now) {
  box(ctx, 18, 14, 470, 58, 12, 'rgba(7,19,26,0.82)', BRASS, 1.5);
  text(ctx, 'THE BRASS CONSERVATORY', 38, 34, { size: 19, color: BRASS_LIGHT, align: 'left', weight: 'bold' });
  text(ctx, objectiveFor(state), 38, 58, { size: 13.5, color: '#c9ddd2', align: 'left' });
  const open = locksOpen(state);
  box(ctx, 980, 14, 282, 58, 12, 'rgba(7,19,26,0.82)', BRASS, 1.5);
  text(ctx, `LOCKS OPEN  ${open} / 3`, 1036, 34, { size: 19, color: open === 3 ? '#7fe0b2' : CREAM, align: 'left', weight: 'bold' });
  for (let i = 0; i < 3; i += 1) {
    text(ctx, i < open ? '🔓' : '🔒', 1044 + i * 34, 58, { size: 17, align: 'left' });
  }
  text(ctx, `⏱ ${formatClock(elapsedSeconds(state, now))}`, 1246, 58, { size: 17, color: '#c9ddd2', align: 'right' });
  const stalled = !state.escaped && now - state.lastProgressAt > 40000;
  if (stalled) {
    box(ctx, 556, 14, 168, 40, 20, 'rgba(92,35,32,0.9)', BRASS_LIGHT, 1.5);
    text(ctx, 'stuck? press H', 640, 35, { size: 16, color: '#fff7e0', weight: 'bold' });
  }
}

export function drawInventoryBar(ctx, state) {
  const grad = ctx.createLinearGradient(0, 620, 0, 720);
  grad.addColorStop(0, '#122e3b'); grad.addColorStop(1, '#07131a');
  ctx.fillStyle = grad; ctx.fillRect(0, 620, 1280, 100);
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 620); ctx.lineTo(1280, 620); ctx.stroke();
  text(ctx, 'INVENTORY', 24, 646, { size: 15, color: BRASS_LIGHT, align: 'left', weight: 'bold' });
  text(ctx, state.inventory.length ? 'what you have found' : 'empty — click the room', 24, 672, { size: 13, color: '#9fc6bd', align: 'left' });
  const slots = 6;
  for (let i = 0; i < slots; i += 1) {
    const x = 196 + i * 104;
    const item = state.inventory[i];
    const selected = item && item === state.selectedItem;
    box(ctx, x, 634, 92, 72, 10, selected ? '#1d5c43' : 'rgba(255,255,255,0.05)', selected ? '#7fe0b2' : 'rgba(201,151,63,0.55)', selected ? 3 : 1.5);
    if (item) {
      text(ctx, ITEMS[item].glyph, x + 46, 660, { size: 30 });
      text(ctx, ITEMS[item].name, x + 46, 692, { size: 12.5, color: CREAM, weight: 'bold' });
    } else {
      text(ctx, '·', x + 46, 670, { size: 26, color: 'rgba(201,221,210,0.4)' });
    }
  }
  // the room's last answer, always readable
  box(ctx, 838, 634, 424, 72, 10, 'rgba(244,234,210,0.08)', 'rgba(201,151,63,0.55)', 1.5);
  ctx.font = '15px Georgia, serif';
  wrap(ctx, state.message, 1050, 656, 396, 19, { size: 15, color: '#fff7e0' });
}

function dimRoom(ctx) {
  ctx.fillStyle = 'rgba(4,12,17,0.62)';
  ctx.fillRect(0, 0, 1280, 620);
}

function panel(ctx, title, subtitle) {
  dimRoom(ctx);
  box(ctx, 390, 92, 500, 470, 18, '#102a36', BRASS, 4);
  box(ctx, 406, 108, 468, 438, 12, null, 'rgba(242,212,146,0.45)', 1.5);
  text(ctx, title, 640, 146, { size: 28, color: BRASS_LIGHT, weight: 'bold' });
  text(ctx, subtitle, 640, 180, { size: 16, color: '#c9ddd2' });
  text(ctx, 'Esc or click outside to step back', 640, 530, { size: 14, color: '#9fc6bd' });
}

export const KEYPAD_BUTTONS = [];
export function drawKeypadPanel(ctx, state, hoverKey) {
  panel(ctx, 'LOCK I · KEYPAD', 'Four digits. The room has been showing them all along.');
  box(ctx, 500, 206, 280, 58, 10, '#07131a', BRASS, 2);
  const shown = state.keypadEntry.split('').join(' ') || '– – – –';
  text(ctx, shown, 640, 236, { size: 36, color: '#7fe0b2', weight: 'bold' });
  KEYPAD_BUTTONS.length = 0;
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  keys.forEach((key, i) => {
    const x = 512 + (i % 3) * 92;
    const y = 286 + Math.floor(i / 3) * 58;
    KEYPAD_BUTTONS.push({ key, x, y, w: 76, h: 46 });
    box(ctx, x, y, 76, 46, 10, key === hoverKey ? '#1d5c43' : '#17352a', BRASS, key === hoverKey ? 3 : 1.5);
    text(ctx, key, x + 38, y + 24, { size: 24, color: CREAM, weight: 'bold' });
  });
}

export const DIAL_BUTTONS = [];
export function drawDialPanel(ctx, state, hoverDial) {
  panel(ctx, 'LOCK II · MOON DIAL', 'Crank fitted. Click a dial to turn it — the glass remembers the order.');
  DIAL_BUTTONS.length = 0;
  for (let i = 0; i < 3; i += 1) {
    const cx = 520 + i * 120;
    DIAL_BUTTONS.push({ index: i, x: cx - 52, y: 226, w: 104, h: 170 });
    const active = i === state.dialCursor || i === hoverDial;
    box(ctx, cx - 52, 226, 104, 170, 14, active ? 'rgba(29,92,67,0.55)' : 'rgba(255,255,255,0.04)', active ? '#7fe0b2' : 'rgba(201,151,63,0.6)', active ? 3 : 1.5);
    ctx.beginPath(); ctx.arc(cx, 292, 40, 0, Math.PI * 2);
    ctx.fillStyle = '#0a1c24'; ctx.fill(); ctx.strokeStyle = BRASS_LIGHT; ctx.lineWidth = 4; ctx.stroke();
    for (let tick = 0; tick < 12; tick += 1) {
      const a = (tick / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * 31, 292 - Math.cos(a) * 31);
      ctx.lineTo(cx + Math.sin(a) * 38, 292 - Math.cos(a) * 38);
      ctx.strokeStyle = BRASS; ctx.lineWidth = 2.5; ctx.stroke();
    }
    text(ctx, MOON_PHASES[state.dials[i]].glyph, cx, 295, { size: 46, color: '#f7efd6' });
    text(ctx, MOON_PHASES[state.dials[i]].name.toUpperCase(), cx, 356, { size: 16, color: BRASS_LIGHT, weight: 'bold' });
    text(ctx, '⟳ turn', cx, 380, { size: 14, color: '#c9ddd2' });
  }
  text(ctx, 'crescent · full · half — as the stained glass reads', 640, 446, { size: 17, color: '#c9ddd2' });
  text(ctx, '← → choose a dial · ↑ ↓ turn it', 640, 478, { size: 15, color: '#9fc6bd' });
}

export function drawCluePanel(ctx, state) {
  if (state.overlay === 'poster') {
    panel(ctx, 'THE TIDE POSTER', 'Pinned where anyone locked in would read it first.');
    box(ctx, 500, 214, 280, 250, 8, '#efe3c2', BRASS, 4);
    text(ctx, 'GARDENER’S TIDE TABLE', 640, 252, { size: 20, color: '#10222b', weight: 'bold' });
    text(ctx, 'LOW  01:05', 640, 292, { size: 20, color: '#44545c' });
    ctx.strokeStyle = '#b3372c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(640, 356, 104, 44, -0.03, 0, Math.PI * 2); ctx.stroke();
    text(ctx, 'HIGH TIDE', 640, 338, { size: 18, color: '#b3372c', weight: 'bold' });
    text(ctx, '07:14', 640, 374, { size: 48, color: '#10222b', weight: 'bold' });
    text(ctx, 'the moon drinks first', 640, 430, { size: 16, color: '#44545c' });
  } else if (state.overlay === 'glass') {
    panel(ctx, 'THE STAINED GLASS', 'Three moons over the door, left to right, in plain sight.');
    ['CRESCENT', 'FULL', 'HALF'].forEach((label, i) => {
      const cx = 520 + i * 120;
      ctx.beginPath(); ctx.arc(cx, 320, 52, 0, Math.PI * 2);
      ctx.fillStyle = '#274b73'; ctx.fill(); ctx.strokeStyle = BRASS_LIGHT; ctx.lineWidth = 3; ctx.stroke();
      text(ctx, MOON_PHASES[[1, 3, 2][i]].glyph, cx, 323, { size: 58, color: '#f7efd6' });
      text(ctx, label, cx, 402, { size: 17, color: BRASS_LIGHT, weight: 'bold' });
      if (i < 2) text(ctx, '›', cx + 60, 320, { size: 40, color: BRASS_LIGHT });
    });
    text(ctx, 'Lock II wants exactly this order.', 640, 462, { size: 18, color: '#c9ddd2' });
  }
}

export function drawEscapePanel(ctx, state) {
  dimRoom(ctx);
  box(ctx, 340, 150, 600, 330, 20, 'rgba(10,38,30,0.94)', '#7fe0b2', 4);
  text(ctx, '🌙  YOU ESCAPED  🌙', 640, 216, { size: 42, color: '#f7efd6', weight: 'bold' });
  text(ctx, 'Three locks, one room, every clue in plain sight.', 640, 264, { size: 19, color: '#c9ddd2' });
  const stats = [
    ['Time', formatClock(elapsedSeconds(state))],
    ['Moves', String(state.moves)],
    ['Hints used', String(state.hintsUsed)],
    ['Locks opened', '3 / 3'],
  ];
  stats.forEach(([label, value], i) => {
    const x = 440 + (i % 2) * 260;
    const y = 326 + Math.floor(i / 2) * 62;
    text(ctx, label, x, y, { size: 15, color: '#9fc6bd', align: 'left' });
    text(ctx, value, x + 150, y, { size: 24, color: BRASS_LIGHT, align: 'left', weight: 'bold' });
  });
  text(ctx, 'Press R to be locked in again', 640, 446, { size: 17, color: '#7fe0b2' });
}
