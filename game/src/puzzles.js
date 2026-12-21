// The three locks of the Brass Conservatory, and how each clue answers the next.
// Lock I   — a keypad cabinet. Its code is the tide hour on the poster, in plain sight.
// Lock II  — a moon-dial safe. Its order is the stained glass above the door.
// Lock III — the door itself: a brass key, but only once its rust has been oiled.

export const MOON_PHASES = [
  { glyph: '◌', name: 'new' },
  { glyph: '☾', name: 'crescent' },
  { glyph: '◐', name: 'half' },
  { glyph: '◯', name: 'full' },
];
export const DIAL_ANSWER = [1, 3, 2]; // crescent, full, half — read left to right in the glass
export const KEYPAD_ANSWER = '0714';  // "HIGH TIDE 07:14" on the gardener's poster

export const ITEMS = {
  screwdriver: { name: 'Screwdriver', glyph: '🪛', note: 'flat-head, still warm from the bench lamp' },
  oil:         { name: 'Oil can',     glyph: '🫗', note: 'smells of cedar and old hinges' },
  crank:       { name: 'Crank handle',glyph: '⚙',  note: 'square socket, exactly safe-sized' },
  key:         { name: 'Brass key',   glyph: '🗝',  note: 'heavy, green at the teeth' },
  note:        { name: 'Moon note',   glyph: '✉',  note: '“the glass remembers the order”' },
};

export function createState(now = Date.now()) {
  return {
    startedAt: now,
    finishedAt: 0,
    moves: 0,
    hintsUsed: 0,
    inventory: [],
    selectedItem: '',
    overlay: '',            // '', 'keypad', 'dial', 'poster', 'glass'
    keypadEntry: '',
    dials: [0, 0, 0],
    dialCursor: 0,
    cabinetOpen: false,
    safeOpen: false,
    ventOpen: false,
    oiled: false,
    escaped: false,
    message: 'Rain on glass. The door is locked three ways — start with what the room shows you.',
    lastProgressAt: now,
    flash: '',              // hotspot id that just answered, for the glow pulse
    flashAt: 0,
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

function give(state, item, message) {
  if (!has(state, item)) state.inventory.push(item);
  state.selectedItem = item;
  return say(state, message, true);
}

function say(state, message, progress = false) {
  state.message = message;
  if (progress) state.lastProgressAt = Date.now();
  return message;
}

export function objectiveFor(state) {
  if (state.escaped) return 'You are out. The conservatory keeps its rain.';
  if (!has(state, 'screwdriver')) return 'Search the room: three locks, and every clue is in plain sight.';
  if (!state.ventOpen) return 'Something rattles behind the vent. A screwdriver would know.';
  if (!state.cabinetOpen) return 'Lock I is a keypad. The poster has been shouting a number all along.';
  if (!state.safeOpen) return 'Lock II is a moon dial. The stained glass remembers the order.';
  if (!state.oiled) return 'Lock III: the brass key fits, but rust holds the door. Oil first.';
  return 'Oil, key, turn. The garden is on the other side of Lock III.';
}

export function hintFor(state) {
  state.hintsUsed += 1;
  if (!has(state, 'screwdriver')) return 'Hint: the potting bench, lower left of the fountain. Take the screwdriver.';
  if (!state.ventOpen) return 'Hint: use the screwdriver on the brass vent beside the poster.';
  if (!state.cabinetOpen) return 'Hint: HIGH TIDE 07:14 — the keypad wants those four digits, zero first.';
  if (!state.safeOpen) return 'Hint: fit the crank, then turn the dials to crescent, full, half — as in the glass.';
  if (!state.oiled) return 'Hint: pour the oil can over the door lock before you turn the brass key.';
  return 'Hint: click the door. You have everything the room was hiding.';
}

// One click on one thing in the room. Returns the line the room answers with.
export function interact(state, id) {
  if (state.escaped) return say(state, 'The door stands open behind you. Press R to be locked in again.');
  state.moves += 1;
  state.flash = id;
  state.flashAt = Date.now();

  switch (id) {
    case 'poster':
      state.overlay = 'poster';
      return say(state, 'The gardener’s tide poster. One hour is circled twice, in red.');
    case 'glass':
      state.overlay = 'glass';
      return say(state, 'Stained glass: crescent, full, half — three moons over the door, in that order.');
    case 'clock':
      return say(state, 'The clock stopped at 7:14. Even the clock agrees with the poster.');
    case 'bench':
      if (!has(state, 'screwdriver')) return give(state, 'screwdriver', 'Taken: a flat-head screwdriver, warm from the bench lamp.');
      return say(state, 'Seed packets, twine, a chipped cup. Nothing else the locks would want.');
    case 'fern':
      return say(state, 'A fern taller than you. Something glints in its pot — only a bottle cap. A decoy, honestly labelled.');
    case 'fountain':
      return say(state, 'The fountain runs backwards, uphill, politely. The room is showing off; the locks are not here.');
    case 'vent':
      if (state.ventOpen) return say(state, 'The vent hangs open. The oil can was the only tenant.');
      if (!has(state, 'screwdriver')) return say(state, 'Four screws, one rattle. You need a screwdriver before this opens.');
      state.ventOpen = true;
      return give(state, 'oil', 'Screws out. Behind the vent: an oil can, cedar-scented, exactly door-sized.');
    case 'cabinet':
      if (state.cabinetOpen) return say(state, 'Lock I stands open. The crank and the moon note were its whole secret.');
      state.overlay = 'keypad';
      state.keypadEntry = '';
      return say(state, 'Lock I — a four-digit keypad. Somewhere in this room, four digits are in plain sight.');
    case 'safe':
      if (state.safeOpen) return say(state, 'Lock II stands open, empty but for moonlight.');
      if (!has(state, 'crank')) return say(state, 'Lock II — a moon dial with no handle. Its crank is locked somewhere else first.');
      state.overlay = 'dial';
      return say(state, 'The crank fits Lock II. Three dials, four moons each. The glass knows the order.');
    case 'door': {
      if (!has(state, 'key')) return say(state, 'Lock III — the door. A brass keyhole, green with rust. No key yet.');
      if (!state.oiled) {
        if (has(state, 'oil')) {
          state.oiled = true;
          return say(state, 'Oil over the keyhole, oil over the teeth. The rust lets go with a sigh. Now the key.', true);
        }
        return say(state, 'The brass key fits but will not turn: rust. Find oil before you force it.');
      }
      state.escaped = true;
      state.finishedAt = Date.now();
      return say(state, 'The key turns like it was oiled yesterday. Moonlight, wet grass — you are out.', true);
    }
    default:
      return say(state, 'Glass, rain, leaves. The locks are the way out.');
  }
}

export function pressKeypad(state, digit) {
  if (state.cabinetOpen) return state.message;
  if (digit === 'C') { state.keypadEntry = ''; return say(state, 'Keypad cleared. Four digits, in plain sight somewhere.'); }
  if (digit === '⌫') { state.keypadEntry = state.keypadEntry.slice(0, -1); return state.message; }
  if (!/^[0-9]$/.test(digit) || state.keypadEntry.length >= 4) return state.message;
  state.keypadEntry += digit;
  state.moves += 1;
  if (state.keypadEntry.length < 4) return say(state, `Keypad: ${'•'.repeat(state.keypadEntry.length)}${'–'.repeat(4 - state.keypadEntry.length)}`);
  if (state.keypadEntry === KEYPAD_ANSWER) {
    state.cabinetOpen = true;
    state.overlay = '';
    give(state, 'crank', '0714. Lock I clicks open: a crank handle and a note — “the glass remembers the order”.');
    if (!has(state, 'note')) state.inventory.push('note');
    return state.message;
  }
  const wrong = state.keypadEntry;
  state.keypadEntry = '';
  return say(state, `${wrong} — the keypad buzzes red. The poster’s hour, exactly as printed.`);
}

export function turnDial(state, index, step = 1) {
  if (state.safeOpen) return state.message;
  state.dialCursor = index;
  state.dials[index] = (state.dials[index] + step + MOON_PHASES.length) % MOON_PHASES.length;
  state.moves += 1;
  const names = state.dials.map((d) => MOON_PHASES[d].name).join(', ');
  if (state.dials.every((d, i) => d === DIAL_ANSWER[i])) {
    state.safeOpen = true;
    state.overlay = '';
    return give(state, 'key', 'Crescent, full, half. Lock II sighs open on a heavy brass key.');
  }
  return say(state, `The dials read ${names}. The glass over the door reads otherwise.`);
}

export function locksOpen(state) {
  return [state.cabinetOpen, state.safeOpen, state.escaped].filter(Boolean).length;
}

export function elapsedSeconds(state, now = Date.now()) {
  const end = state.finishedAt || now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
