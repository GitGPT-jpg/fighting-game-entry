// Ember Clash — tuning and fighter definitions.
// Every number here is the game's own balance: reach, recovery and damage
// are what make the two fighters play differently.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 612;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const WALK_SPEED = 3.4;
export const JUMP_VELOCITY = -13.5;
export const GRAVITY = 0.72;
export const ARENA_LEFT = 70;
export const ARENA_RIGHT = VIEW_W - 70;

// A move: how far it reaches, how long it lasts, what it costs the attacker.
export const MOVES = {
  punch: { range: 78, damage: 6, startup: 4, active: 4, recovery: 9, hitstun: 13, blockstun: 7, pushback: 4, meter: 8 },
  kick: { range: 112, damage: 10, startup: 8, active: 5, recovery: 15, hitstun: 18, blockstun: 10, pushback: 8, meter: 12 },
  special: { range: 0, damage: 12, startup: 12, active: 2, recovery: 22, hitstun: 20, blockstun: 12, pushback: 6, meterCost: 50 },
};

export const FIGHTERS = {
  kestrel: {
    id: 'kestrel',
    name: 'KESTREL',
    title: 'The Ember Falcon',
    body: '#e2483a',
    dark: '#8f1f16',
    trim: '#ffb347',
    accent: '#ffd166',
    height: 168,
    width: 52,
    speed: 3.9,
    jump: -14.2,
    hp: 100,
    style: 'falcon',
    blurb: 'Fast jabs, long reach, fragile wings.',
  },
  boulder: {
    id: 'boulder',
    name: 'BOULDER',
    title: 'The Stone Badger',
    body: '#2e8f86',
    dark: '#14524c',
    trim: '#c9d6c5',
    accent: '#8fd0c2',
    height: 150,
    width: 66,
    speed: 2.9,
    jump: -12.4,
    hp: 115,
    style: 'badger',
    blurb: 'Slow, heavy, and very hard to move.',
  },
};

export const KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'Comma', kick: 'Period', special: 'Slash' },
};
