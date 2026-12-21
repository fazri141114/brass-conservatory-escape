# The Brass Conservatory — One Room, Three Locks

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/fazri141114/brass-conservatory-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/fazri141114/brass-conservatory-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An original escape room game for the make.fun bounty
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).
Rain on a glass dome, a fern taller than you, and a door locked three ways.
Everything you need is in the room, in a single frame — including the clues,
which are hidden exactly where a gardener would leave them: in plain sight.

## The three locks

1. **Lock I — the keypad cabinet.** Four digits. The gardener's tide poster
   has one hour circled twice in red, and even the stopped clock agrees.
2. **Lock II — the moon-dial safe.** Its crank is inside Lock I, and the
   stained glass over the door remembers the order of the three moons.
3. **Lock III — the door.** A heavy brass key, green with rust. The key alone
   will not turn it; something behind a screwed-shut vent will help.

Along the way: a screwdriver on the potting bench, an oil can behind the
vent, a crank and a note in the cabinet, and an inventory bar that keeps
everything you have found in view. A hint arrives when the room has stalled
(or press `H`), and escaping reports your time, moves and hints used.

## Play

Static files, no build step, no network. Serve the folder and open the game:

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` in desktop Chrome. Mouse: click what glows.
Keyboard: arrow keys choose an object, `Enter` uses it, `0`–`9` work the
keypad, arrows turn the moon dials, `H` is a hint, `R` locks you in again,
`Esc` steps back from a panel.

## Layout

- `game/index.html` — the page; loads only files under `game/`
- `game/src/puzzles.js` — the three locks, the clue chain, inventory, hints
- `game/src/room-art.js` — the conservatory drawn in one frame, all locks visible
- `game/src/overlays.js` — HUD, inventory bar, keypad / dial / clue panels, escape report
- `game/src/audio.js` — clicks, dial thunks and lock sounds, synthesized, no files
- `game/src/main.js` — mouse and keyboard wiring, plus `?shot=` screenshot states
- `screenshots/` — four real renders of the game's own code (cover first)
- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to the output and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged

## License

MIT — see [LICENSE](LICENSE).
