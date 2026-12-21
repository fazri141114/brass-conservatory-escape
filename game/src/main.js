// Wiring: mouse and keyboard into the puzzles, the room drawn every frame,
// and ?shot= states so the screenshots are real renders of this exact code.

import { createState, has, hintFor, interact, pressKeypad, turnDial } from './puzzles.js';
import { HOTSPOTS, drawRoom } from './room-art.js';
import {
  DIAL_BUTTONS, KEYPAD_BUTTONS,
  drawCluePanel, drawDialPanel, drawEscapePanel, drawHud, drawInventoryBar, drawKeypadPanel,
} from './overlays.js';
import { playClick, playDialTurn, playDoorCreak, playKeypadBeep, playLockOpen, playPickup } from './audio.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');

let state = createState();
let hoverId = '';
let focusIndex = 0;
let hoverKey = '';
let hoverDial = -1;

function applyShotPreset() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  const now = Date.now();
  if (shot === 'cover') {
    state.inventory = ['screwdriver', 'oil', 'crank', 'note'];
    state.selectedItem = 'crank';
    state.ventOpen = true;
    state.cabinetOpen = true;
    state.startedAt = now - 161000;
    state.message = 'Lock I is open and the crank is in hand. Lock II, the moon dial, is waiting.';
  } else if (shot === 'keypad') {
    state.inventory = ['screwdriver', 'oil'];
    state.selectedItem = 'oil';
    state.ventOpen = true;
    state.overlay = 'keypad';
    state.keypadEntry = '071';
    state.startedAt = now - 94000;
    state.message = 'Lock I — a four-digit keypad. The poster’s hour, exactly as printed.';
  } else if (shot === 'dial') {
    state.inventory = ['screwdriver', 'oil', 'crank', 'note'];
    state.selectedItem = 'crank';
    state.ventOpen = true;
    state.cabinetOpen = true;
    state.dials = [1, 3, 0];
    state.dialCursor = 2;
    state.overlay = 'dial';
    state.startedAt = now - 213000;
    state.message = 'Crescent, full… one dial left. The glass remembers the order.';
  } else if (shot === 'escaped') {
    state.inventory = ['screwdriver', 'oil', 'crank', 'note', 'key'];
    state.selectedItem = 'key';
    state.ventOpen = true;
    state.cabinetOpen = true;
    state.safeOpen = true;
    state.oiled = true;
    state.escaped = true;
    state.dials = [1, 3, 2];
    state.moves = 23;
    state.hintsUsed = 1;
    state.startedAt = now - 277000;
    state.finishedAt = now;
    state.message = 'The key turns like it was oiled yesterday. Moonlight, wet grass — you are out.';
  }
  state.lastProgressAt = now;
  focusIndex = -1; // screenshot states show the room, not a keyboard focus ring
}
applyShotPreset();

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function hotspotAt(x, y) {
  // later hotspots are drawn on top, so they win the click
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const s = HOTSPOTS[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s.id;
  }
  return '';
}

function inventoryAt(x, y) {
  if (y < 634 || y > 706) return '';
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = 196 + i * 104;
    if (x >= sx && x <= sx + 92) return state.inventory[i];
  }
  return '';
}

function answerSound(before) {
  if (state.escaped && !before.escaped) playDoorCreak();
  else if ((state.cabinetOpen && !before.cabinetOpen) || (state.safeOpen && !before.safeOpen)) playLockOpen();
  else if (state.inventory.length > before.items) playPickup();
  else playClick();
}

function snapshot() {
  return { escaped: state.escaped, cabinetOpen: state.cabinetOpen, safeOpen: state.safeOpen, items: state.inventory.length };
}

function useHotspot(id) {
  if (!id) return;
  const before = snapshot();
  interact(state, id);
  focusIndex = Math.max(0, HOTSPOTS.findIndex((s) => s.id === id));
  answerSound(before);
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = canvasPoint(event);
  hoverId = state.overlay ? '' : hotspotAt(x, y);
  hoverKey = '';
  hoverDial = -1;
  if (state.overlay === 'keypad') {
    const hit = KEYPAD_BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    hoverKey = hit ? hit.key : '';
  }
  if (state.overlay === 'dial') {
    const hit = DIAL_BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    hoverDial = hit ? hit.index : -1;
  }
  canvas.style.cursor = hoverId || hoverKey || hoverDial >= 0 ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const { x, y } = canvasPoint(event);
  if (state.overlay === 'keypad') {
    const hit = KEYPAD_BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (hit) {
      const before = snapshot();
      const wasFull = state.keypadEntry.length === 3 && /^[0-9]$/.test(hit.key);
      pressKeypad(state, hit.key);
      if (state.cabinetOpen && !before.cabinetOpen) playLockOpen();
      else playKeypadBeep(!wasFull || state.cabinetOpen);
      return;
    }
    if (x < 390 || x > 890 || y < 92 || y > 562) { state.overlay = ''; playClick(); }
    return;
  }
  if (state.overlay === 'dial') {
    const hit = DIAL_BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (hit) {
      const before = snapshot();
      turnDial(state, hit.index, event.shiftKey ? -1 : 1);
      if (state.safeOpen && !before.safeOpen) playLockOpen(); else playDialTurn();
      return;
    }
    if (x < 390 || x > 890 || y < 92 || y > 562) { state.overlay = ''; playClick(); }
    return;
  }
  if (state.overlay) { state.overlay = ''; playClick(); return; }
  const item = inventoryAt(x, y);
  if (item) {
    state.selectedItem = item;
    state.message = `${item === 'key' && !state.oiled ? 'Brass key: rust first, then turning.' : 'Selected.'} Click a lock to use what you carry.`;
    playClick();
    return;
  }
  useHotspot(hotspotAt(x, y));
});

function restart() {
  state = createState();
  hoverId = '';
  focusIndex = 0;
  state.message = 'Locked in again. Rain on glass, three locks, every clue in plain sight.';
  playClick();
}

canvas.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'Escape') { state.overlay = ''; event.preventDefault(); return; }
  if (key === 'r' || key === 'R') { restart(); return; }
  if (key === 'h' || key === 'H') {
    if (!state.overlay && !state.escaped) { state.message = hintFor(state); playClick(); }
    return;
  }
  if (state.overlay === 'keypad') {
    if (/^[0-9]$/.test(key) || key === 'Backspace') {
      const before = snapshot();
      pressKeypad(state, key === 'Backspace' ? '⌫' : key);
      if (state.cabinetOpen && !before.cabinetOpen) playLockOpen(); else playKeypadBeep(true);
      event.preventDefault();
    }
    return;
  }
  if (state.overlay === 'dial') {
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      state.dialCursor = (state.dialCursor + (key === 'ArrowRight' ? 1 : 2)) % 3;
      playClick(); event.preventDefault();
    } else if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'Enter' || key === ' ') {
      const before = snapshot();
      turnDial(state, state.dialCursor, key === 'ArrowDown' ? -1 : 1);
      if (state.safeOpen && !before.safeOpen) playLockOpen(); else playDialTurn();
      event.preventDefault();
    }
    return;
  }
  if (state.overlay) {
    if (key === 'Enter' || key === ' ') { state.overlay = ''; event.preventDefault(); }
    return;
  }
  if (key === 'ArrowRight' || key === 'ArrowDown') {
    focusIndex = (focusIndex + 1) % HOTSPOTS.length; playClick(); event.preventDefault();
  } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
    focusIndex = (focusIndex + HOTSPOTS.length - 1) % HOTSPOTS.length; playClick(); event.preventDefault();
  } else if (key === 'Enter' || key === ' ') {
    useHotspot(HOTSPOTS[focusIndex].id); event.preventDefault();
  }
});

function frame(now) {
  drawRoom(ctx, state, now, hoverId, state.overlay || focusIndex < 0 ? '' : HOTSPOTS[focusIndex].id);
  drawHud(ctx, state, Date.now());
  drawInventoryBar(ctx, state);
  if (state.overlay === 'keypad') drawKeypadPanel(ctx, state, hoverKey);
  else if (state.overlay === 'dial') drawDialPanel(ctx, state, hoverDial);
  else if (state.overlay) drawCluePanel(ctx, state);
  else if (state.escaped) drawEscapePanel(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A tiny handle for play-testing in the console; the game needs nothing from it.
window.brassConservatory = { get state() { return state; }, has: (item) => has(state, item), restart };
