// The room itself, drawn fresh every frame: one conservatory in a single frame,
// so all three locks, both clues and the inventory are readable at a glance.

import { MOON_PHASES, has } from './puzzles.js';

export const HOTSPOTS = [
  { id: 'poster',  x: 62,   y: 104, w: 178, h: 224, label: 'Tide poster — the clue in plain sight' },
  { id: 'vent',    x: 282,  y: 150, w: 132, h: 96,  label: 'Brass vent' },
  { id: 'clock',   x: 486,  y: 78,  w: 148, h: 148, label: 'Stopped clock' },
  { id: 'glass',   x: 700,  y: 66,  w: 238, h: 142, label: 'Stained glass moons' },
  { id: 'cabinet', x: 62,   y: 356, w: 196, h: 216, label: 'LOCK I — keypad cabinet' },
  { id: 'bench',   x: 292,  y: 452, w: 238, h: 118, label: 'Potting bench' },
  { id: 'safe',    x: 574,  y: 330, w: 224, h: 242, label: 'LOCK II — moon-dial safe' },
  { id: 'fern',    x: 836,  y: 360, w: 132, h: 212, label: 'Tall fern' },
  { id: 'fountain',x: 392,  y: 540, w: 250, h: 66,  label: 'Backward fountain' },
  { id: 'door',    x: 1002, y: 128, w: 216, h: 444, label: 'LOCK III — the door' },
];

const BRASS = '#c9973f';
const BRASS_LIGHT = '#f2d492';
const CREAM = '#f4ead2';
const INK = '#10222b';

function box(ctx, x, y, w, h, r, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function text(ctx, value, x, y, { size = 18, color = CREAM, align = 'center', font = 'Georgia, serif', weight = '' } = {}) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function tag(ctx, label, x, y, open) {
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  box(ctx, x - w / 2, y - 15, w, 30, 15, open ? '#1d5c43' : '#5c2320', BRASS_LIGHT, 1.5);
  text(ctx, label, x, y + 1, { size: 15, color: '#fff7e0', weight: 'bold' });
}

function drawSkyAndGlass(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#0a2e42');
  sky.addColorStop(0.55, '#123f4a');
  sky.addColorStop(1, '#0d2b33');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 620);
  // moon behind the dome
  const moonGlow = ctx.createRadialGradient(1120, 74, 8, 1120, 74, 150);
  moonGlow.addColorStop(0, 'rgba(244,234,210,0.9)');
  moonGlow.addColorStop(0.25, 'rgba(244,234,210,0.28)');
  moonGlow.addColorStop(1, 'rgba(244,234,210,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(940, 0, 340, 260);
  ctx.beginPath(); ctx.arc(1120, 74, 34, 0, Math.PI * 2); ctx.fillStyle = '#f7efD6'; ctx.fill();
  ctx.beginPath(); ctx.arc(1106, 64, 30, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10,46,66,0.18)'; ctx.fill();
  // arched glass panes
  ctx.strokeStyle = 'rgba(159,198,189,0.4)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 8; i += 1) {
    const x = 40 + i * 150;
    ctx.beginPath(); ctx.moveTo(x, 620); ctx.lineTo(x, 150); ctx.quadraticCurveTo(x, 34, 640, 22); ctx.stroke();
  }
  for (const y of [150, 300, 450]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(640, y - 56, 1280, y); ctx.stroke();
  }
  // rain, slanting, never the same twice
  ctx.strokeStyle = 'rgba(190,225,235,0.35)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 90; i += 1) {
    const x = ((i * 173 + t * 0.22) % 1340) - 30;
    const y = ((i * 97 + t * 0.55) % 660) - 20;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22); ctx.stroke();
  }
  // tiled floor in perspective
  const floor = ctx.createLinearGradient(0, 540, 0, 620);
  floor.addColorStop(0, '#17414a'); floor.addColorStop(1, '#0a252e');
  ctx.fillStyle = floor; ctx.fillRect(0, 540, 1280, 80);
  ctx.strokeStyle = 'rgba(201,151,63,0.35)'; ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i += 1) {
    ctx.beginPath(); ctx.moveTo(640 + i * 46, 540); ctx.lineTo(640 + i * 118, 620); ctx.stroke();
  }
  for (const y of [558, 582, 608]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
}

function drawPosterClue(ctx) {
  box(ctx, 62, 104, 178, 224, 6, '#efe3c2', BRASS, 4);
  box(ctx, 74, 116, 154, 200, 4, null, '#8a6a2f', 1.5);
  text(ctx, 'GARDENER’S', 151, 140, { size: 17, color: INK, weight: 'bold' });
  text(ctx, 'TIDE TABLE', 151, 163, { size: 21, color: INK, weight: 'bold' });
  ctx.strokeStyle = '#8a6a2f'; ctx.beginPath(); ctx.moveTo(92, 182); ctx.lineTo(210, 182); ctx.stroke();
  text(ctx, 'LOW  01:05', 151, 204, { size: 18, color: '#44545c' });
  // the clue, hidden in plain sight and circled twice in red
  ctx.strokeStyle = '#b3372c'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(151, 242, 74, 27, -0.04, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(151, 242, 82, 33, 0.03, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'HIGH TIDE', 151, 231, { size: 16, color: '#b3372c', weight: 'bold' });
  text(ctx, '07:14', 151, 256, { size: 34, color: INK, weight: 'bold' });
  text(ctx, 'the moon drinks first', 151, 294, { size: 14, color: '#44545c' });
  tag(ctx, 'CLUE IN PLAIN SIGHT', 348, 118, true);
}

function drawVentAndClock(ctx, state) {
  box(ctx, 282, 150, 132, 96, 8, '#6e5326', BRASS, 3);
  for (let i = 0; i < 5; i += 1) {
    box(ctx, 296, 164 + i * 15, 104, 7, 3, state.ventOpen ? '#0a1c24' : '#3d2f16', null);
  }
  if (state.ventOpen) {
    ctx.save(); ctx.translate(282, 246); ctx.rotate(0.32);
    box(ctx, 0, 0, 92, 12, 5, BRASS, '#6e5326', 2); ctx.restore();
    text(ctx, 'vent open', 348, 266, { size: 15, color: BRASS_LIGHT });
  } else {
    text(ctx, 'something rattles…', 348, 266, { size: 15, color: '#c9ddd2' });
  }
  // stopped clock, agreeing with the poster
  ctx.beginPath(); ctx.arc(560, 152, 72, 0, Math.PI * 2);
  ctx.fillStyle = '#efe3c2'; ctx.fill(); ctx.strokeStyle = BRASS; ctx.lineWidth = 7; ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(560 + Math.sin(a) * 56, 152 - Math.cos(a) * 56);
    ctx.lineTo(560 + Math.sin(a) * 64, 152 - Math.cos(a) * 64);
    ctx.strokeStyle = INK; ctx.lineWidth = i % 3 === 0 ? 4 : 2; ctx.stroke();
  }
  const hourA = ((7 + 14 / 60) / 12) * Math.PI * 2;
  const minA = (14 / 60) * Math.PI * 2;
  ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(560, 152); ctx.lineTo(560 + Math.sin(hourA) * 36, 152 - Math.cos(hourA) * 36); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(560, 152); ctx.lineTo(560 + Math.sin(minA) * 52, 152 - Math.cos(minA) * 52); ctx.stroke();
  ctx.beginPath(); ctx.arc(560, 152, 7, 0, Math.PI * 2); ctx.fillStyle = '#b3372c'; ctx.fill();
  text(ctx, 'stopped at 7:14', 560, 242, { size: 15, color: '#c9ddd2' });
}

function drawStainedGlass(ctx) {
  box(ctx, 700, 66, 238, 142, 70, '#1b3a5c', BRASS, 4);
  const panes = ['#274b73', '#31597f', '#274b73'];
  const labels = ['CRESCENT', 'FULL', 'HALF'];
  for (let i = 0; i < 3; i += 1) {
    const cx = 758 + i * 62;
    ctx.beginPath(); ctx.arc(cx, 122, 27, 0, Math.PI * 2);
    ctx.fillStyle = panes[i]; ctx.fill(); ctx.strokeStyle = BRASS_LIGHT; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, MOON_PHASES[[1, 3, 2][i]].glyph, cx, 124, { size: 34, color: '#f7efd6' });
    text(ctx, labels[i], cx, 168, { size: 11, color: BRASS_LIGHT, weight: 'bold' });
    if (i < 2) text(ctx, '›', cx + 31, 122, { size: 26, color: BRASS_LIGHT });
  }
  text(ctx, 'the glass remembers the order', 819, 192, { size: 14, color: '#c9ddd2' });
}

function drawKeypadCabinet(ctx, state) {
  box(ctx, 62, 356, 196, 216, 10, '#274b3a', BRASS, 4);
  if (state.cabinetOpen) {
    box(ctx, 82, 386, 156, 150, 8, '#0d2018', '#3f7a5c', 2);
    text(ctx, 'crank taken', 160, 438, { size: 19, color: BRASS_LIGHT });
    text(ctx, 'note taken', 160, 468, { size: 19, color: BRASS_LIGHT });
    ctx.save(); ctx.translate(62, 356); ctx.rotate(-0.16);
    box(ctx, -16, 0, 22, 216, 8, '#315c47', BRASS, 3); ctx.restore();
  } else {
    box(ctx, 92, 392, 136, 34, 6, '#0a1c24', BRASS, 2);
    text(ctx, state.overlay === 'keypad' ? (state.keypadEntry.padEnd(4, '–')) : '– – – –', 160, 410, { size: 24, color: '#7fe0b2', weight: 'bold' });
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const cx = 112 + c * 48; const cy = 452 + r * 38;
        ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2);
        ctx.fillStyle = '#17352a'; ctx.fill(); ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
        text(ctx, String(r * 3 + c + 1), cx, cy + 1, { size: 16, color: CREAM, weight: 'bold' });
      }
    }
  }
  tag(ctx, state.cabinetOpen ? 'LOCK I · OPEN ✓' : 'LOCK I · KEYPAD', 160, 342, state.cabinetOpen);
}

function drawBenchFernFountain(ctx, state, t) {
  // potting bench with the screwdriver
  box(ctx, 292, 500, 238, 18, 4, '#6b4a2a', '#8a6a2f', 2);
  box(ctx, 306, 518, 16, 54, 3, '#54391f', null);
  box(ctx, 500, 518, 16, 54, 3, '#54391f', null);
  for (let i = 0; i < 3; i += 1) {
    const x = 316 + i * 58;
    ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x + 8, 468); ctx.lineTo(x + 42, 468); ctx.lineTo(x + 50, 500); ctx.closePath();
    ctx.fillStyle = '#a65a38'; ctx.fill(); ctx.strokeStyle = '#7c3f24'; ctx.stroke();
    ctx.strokeStyle = '#3f9e63'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let leaf = -1; leaf <= 1; leaf += 1) {
      ctx.beginPath(); ctx.moveTo(x + 25, 468);
      ctx.quadraticCurveTo(x + 25 + leaf * 20, 438, x + 25 + leaf * 30, 424 + Math.abs(leaf) * 8); ctx.stroke();
    }
  }
  if (!has(state, 'screwdriver')) {
    ctx.save(); ctx.translate(452, 488); ctx.rotate(-0.35);
    box(ctx, -34, -6, 42, 12, 6, '#b3372c', '#7c231c', 2);
    box(ctx, 8, -3, 44, 6, 3, '#cfd8dc', '#78909c', 1.5);
    ctx.restore();
    text(ctx, 'screwdriver', 452, 444, { size: 14, color: BRASS_LIGHT });
  }
  // tall fern, honest decoy
  box(ctx, 862, 512, 84, 60, 8, '#7c3f24', BRASS, 2);
  ctx.strokeStyle = '#2e7d4f'; ctx.lineCap = 'round';
  for (let i = 0; i < 11; i += 1) {
    const sway = Math.sin(t / 900 + i) * 5;
    ctx.lineWidth = 5 - (i % 3);
    ctx.beginPath(); ctx.moveTo(904, 516);
    ctx.quadraticCurveTo(904 + (i - 5) * 16, 440, 904 + (i - 5) * 24 + sway, 376 + Math.abs(i - 5) * 13);
    ctx.stroke();
  }
  // backward fountain
  ctx.beginPath(); ctx.ellipse(517, 586, 126, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1d5a6b'; ctx.fill(); ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(174,226,240,0.85)'; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath(); ctx.moveTo(517 + i * 34, 584);
    ctx.quadraticCurveTo(517 + i * 14, 540 + Math.abs(i) * 6, 517, 556); ctx.stroke();
  }
  box(ctx, 503, 548, 28, 34, 6, '#315c47', BRASS, 2);
}

function drawMoonDialSafe(ctx, state) {
  box(ctx, 574, 330, 224, 242, 14, '#243447', BRASS, 5);
  box(ctx, 592, 348, 188, 206, 10, null, 'rgba(242,212,146,0.5)', 2);
  if (state.safeOpen) {
    box(ctx, 606, 374, 160, 140, 8, '#0a1620', '#3d6a72', 2);
    text(ctx, '🗝', 686, 424, { size: 52 });
    text(ctx, 'brass key taken', 686, 478, { size: 18, color: BRASS_LIGHT });
  } else {
    for (let i = 0; i < 3; i += 1) {
      const cx = 626 + i * 60;
      ctx.beginPath(); ctx.arc(cx, 428, 27, 0, Math.PI * 2);
      ctx.fillStyle = '#10222b'; ctx.fill(); ctx.strokeStyle = BRASS_LIGHT; ctx.lineWidth = 3; ctx.stroke();
      for (let tick = 0; tick < 8; tick += 1) {
        const a = (tick / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.sin(a) * 21, 428 - Math.cos(a) * 21);
        ctx.lineTo(cx + Math.sin(a) * 26, 428 - Math.cos(a) * 26);
        ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
      }
      text(ctx, MOON_PHASES[state.dials[i]].glyph, cx, 430, { size: 30, color: '#f7efd6' });
      text(ctx, MOON_PHASES[state.dials[i]].name, cx, 472, { size: 13, color: '#c9ddd2' });
    }
    // crank socket: empty until Lock I gives up its handle
    ctx.beginPath(); ctx.arc(686, 522, 17, 0, Math.PI * 2);
    ctx.fillStyle = has(state, 'crank') ? '#1d5c43' : '#0a1620'; ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, has(state, 'crank') ? '⚙' : '◇', 686, 524, { size: 20, color: BRASS_LIGHT });
    text(ctx, has(state, 'crank') ? 'crank fitted — click to turn' : 'crank socket: empty', 686, 378, { size: 15, color: '#c9ddd2' });
  }
  tag(ctx, state.safeOpen ? 'LOCK II · OPEN ✓' : 'LOCK II · MOON DIAL', 686, 314, state.safeOpen);
}

function drawExitDoor(ctx, state) {
  box(ctx, 1002, 128, 216, 444, 12, '#3a2c1c', BRASS, 5);
  if (state.escaped) {
    const glow = ctx.createLinearGradient(1014, 0, 1206, 0);
    glow.addColorStop(0, '#f7efd6'); glow.addColorStop(0.6, '#bfe3c8'); glow.addColorStop(1, '#7fb98e');
    box(ctx, 1018, 144, 184, 412, 8, glow, null);
    ctx.beginPath(); ctx.arc(1110, 226, 38, 0, Math.PI * 2); ctx.fillStyle = '#fff8dc'; ctx.fill();
    ctx.fillStyle = '#2e7d4f';
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath(); ctx.ellipse(1038 + i * 24, 548, 17, 42, (i - 3) * 0.18, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, 'THE GARDEN', 1110, 330, { size: 24, color: '#17452e', weight: 'bold' });
    text(ctx, 'wet grass · moonlight', 1110, 362, { size: 16, color: '#17452e' });
  } else {
    box(ctx, 1026, 152, 168, 180, 8, '#4a3823', '#6e5326', 3);
    box(ctx, 1026, 356, 168, 190, 8, '#4a3823', '#6e5326', 3);
    ctx.strokeStyle = 'rgba(201,151,63,0.55)'; ctx.lineWidth = 2;
    for (const x of [1068, 1110, 1152]) { ctx.beginPath(); ctx.moveTo(x, 152); ctx.lineTo(x, 546); ctx.stroke(); }
    // the great brass lock plate
    box(ctx, 1058, 392, 104, 104, 16, '#8a6a2f', BRASS_LIGHT, 4);
    ctx.beginPath(); ctx.arc(1110, 430, 22, 0, Math.PI * 2); ctx.fillStyle = '#10222b'; ctx.fill();
    box(ctx, 1102, 442, 16, 34, 7, '#10222b', null);
    if (has(state, 'key')) text(ctx, '🗝', 1110, 430, { size: 40 });
    text(ctx, state.oiled ? 'oiled — turn the key' : has(state, 'key') ? 'key fits · rust holds' : 'brass keyhole · rust', 1110, 524, { size: 15, color: BRASS_LIGHT });
  }
  tag(ctx, state.escaped ? 'LOCK III · OPEN ✓' : 'LOCK III · THE DOOR', 1110, 112, state.escaped);
}

export function drawRoom(ctx, state, t, hoverId, focusId) {
  drawSkyAndGlass(ctx, t);
  drawPosterClue(ctx);
  drawVentAndClock(ctx, state);
  drawStainedGlass(ctx);
  drawKeypadCabinet(ctx, state);
  drawBenchFernFountain(ctx, state, t);
  drawMoonDialSafe(ctx, state);
  drawExitDoor(ctx, state);
  // hover / keyboard focus outline, and the pulse of the thing that just answered
  for (const spot of HOTSPOTS) {
    const isHover = spot.id === hoverId || spot.id === focusId;
    const pulse = spot.id === state.flash && t - state.flashAt < 650;
    if (!isHover && !pulse) continue;
    ctx.save();
    ctx.strokeStyle = pulse ? '#7fe0b2' : BRASS_LIGHT;
    ctx.lineWidth = pulse ? 5 : 3;
    ctx.setLineDash(isHover && !pulse ? [10, 7] : []);
    ctx.beginPath(); ctx.roundRect(spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 14); ctx.stroke();
    ctx.restore();
  }
  const active = HOTSPOTS.find((s) => s.id === (hoverId || focusId));
  if (active && !state.overlay && !state.escaped) {
    ctx.font = 'bold 16px Georgia, serif';
    const w = ctx.measureText(active.label).width + 28;
    const x = Math.min(1272 - w, Math.max(8, active.x + active.w / 2 - w / 2));
    box(ctx, x, 578, w, 34, 17, 'rgba(7,19,26,0.88)', BRASS, 1.5);
    text(ctx, active.label, x + w / 2, 596, { size: 16, color: '#fff7e0', weight: 'bold' });
  }
}
