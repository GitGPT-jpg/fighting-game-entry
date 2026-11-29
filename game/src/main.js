// Ember Clash — bootstrap: the frame loop and the screenshot hooks.
// The loop runs at the display's refresh rate with a fixed 60Hz step so the
// fight plays the same on any monitor. The URL query ?demo=1 starts a CPU
// vs CPU match at once; ?shot=fight|ko stages a moment for screenshots.

import { VIEW_W, VIEW_H, GROUND_Y } from './config.js';
import { Keyboard } from './input.js';
import { Game } from './game.js';
import { Fireball } from './projectile.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const keyboard = new Keyboard();
const game = new Game(canvas);

const params = new URLSearchParams(window.location.search);
if (params.get('demo') === '1') {
  game.demo = true;
  game.startMatch();
}
if (params.get('shot') === 'fight') {
  game.demo = true;
  game.startMatch();
  game.phase = 'fight';
  game.phaseFrame = 0;
  game.banner = null;
  game.p1.x = 560;
  game.p2.x = 720;
  game.p1.meter = 80;
  game.p2.meter = 65;
}
if (params.get('shot') === 'ko') {
  game.demo = true;
  game.startMatch();
  game.round = 2;
  game.p1.roundsWon = 1;
  game.p2.roundsWon = 1;
  game.phase = 'fight';
  game.phaseFrame = 0;
  game.banner = null;
  game.p1.x = 600;
  game.p2.x = 700;
  game.p2.hp = 6;
  game.p1.meter = 100;
}

// A tiny debug handle for screenshot runs: force the KO banner on demand,
// or throw an ember fireball from player one.
window.emberClash = {
  game,
  forceKo() {
    game.p2.hp = 1;
    game.applyHit(game.p1, game.p2, 'kick');
  },
  throwEmber() {
    game.fireballs.push(new Fireball(game.p1.x + game.p1.facing * 40, GROUND_Y, game.p1.facing, game.p1));
  },
};

let last = performance.now();
let accumulator = 0;
const STEP = 1000 / 60;

function frame(now) {
  accumulator += Math.min(100, now - last);
  last = now;
  while (accumulator >= STEP) {
    accumulator -= STEP;
    game.update(keyboard);
    keyboard.endFrame();
  }
  game.draw();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
