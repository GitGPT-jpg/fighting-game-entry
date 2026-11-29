[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/GitGPT-jpg/fighting-game-entry/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/GitGPT-jpg/fighting-game-entry/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# Ember Clash — a two-player fighting game

A complete, original two-player fighting game that runs offline in a desktop
browser from its own static files. Two fighters meet in the Ember Canyon:
**Kestrel**, the fast ember falcon, against **Boulder**, the heavy stone
badger. Health bars, rounds, a timer, blocks, punches, kicks and a meter-fed
ember fireball — first to 2 rounds takes the canyon.

Built for the [make.fun](https://make.fun) best two-player fighting game
competition.

## Play it

Open `game/index.html` in desktop Chrome (or serve `game/` with
`node serve.ts` and open http://localhost:8080). No network request, no
build step, no install.

- **P1 — Kestrel:** `A` / `D` move, `W` jump, `S` block, `F` punch,
  `G` kick, `H` ember fireball (costs 50 meter)
- **P2 — Boulder:** `←` / `→` move, `↑` jump, `↓` block, `,` punch,
  `.` kick, `/` ember fireball (costs 50 meter)
- `Enter` start, `D` CPU vs CPU demo, `R` rematch, `M` mute

## How a round works

- **Moves with ranges:** punch is fast and short (78px), kick is slower and
  longer (112px), the ember fireball crosses the whole stage but costs meter
  and leaves you open for 22 frames.
- **Blocking** holds the hit to 1 chip damage and a short blockstun — but a
  block only works when you face your attacker.
- **Meter** builds when you deal or take damage; at 50 you can throw a
  fireball.
- **Rounds:** 60-second timer, best of 3, `K.O.!` or `TIME!` ends a round,
  and the winner poses while the loser stays down.
- **Feel:** hit-stop freezes the action on heavy hits, sparks and damage
  numbers mark every connect, and the screen shakes on a kick or a KO.
- **Sound:** every hit, block, jump and bell is synthesized live with
  WebAudio — no audio files ship with the game.

## Layout

```
main.ts                  the hand-in program (Node 22, stdlib only)
serve.ts                 tiny static server for local play-testing
game/
  index.html             the page — opens in desktop Chrome and plays
  src/config.js          tuning, fighter definitions, controls
  src/audio.js           synthesized sound effects (WebAudio)
  src/input.js           keyboard state, held keys and fresh presses
  src/fighter.js         fighter state machine, physics, attacks
  src/projectile.js      the ember fireball
  src/particles.js       hit sparks, dust, damage numbers
  src/stage.js           the Ember Canyon backdrop
  src/render.js          fighter art, shadows and the HUD
  src/game.js            match flow, rounds, timer, hits, demo AI
  src/main.js            bootstrap, frame loop, screenshot hooks
screenshots/             real renders of the game's own code
vendor/makefun-game.ts   the kit's dossier library, unchanged
```

## License

MIT — see [LICENSE](LICENSE).
