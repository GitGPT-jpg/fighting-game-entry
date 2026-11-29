// Ember Clash — one fighter: state machine, physics and attacks.
// A fighter is idle, walking, jumping, blocking, attacking, stunned or down.
// Every move has startup, active and recovery frames; only the active frames
// can land a hit, and a hit only lands inside the move's range.

import { GROUND_Y, GRAVITY, MOVES, ARENA_LEFT, ARENA_RIGHT } from './config.js';

export const STATE = {
  IDLE: 'idle',
  WALK: 'walk',
  JUMP: 'jump',
  BLOCK: 'block',
  PUNCH: 'punch',
  KICK: 'kick',
  SPECIAL: 'special',
  HIT: 'hit',
  BLOCKSTUN: 'blockstun',
  KO: 'ko',
  WIN: 'win',
};

export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.name = def.name;
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 faces right, -1 faces left
    this.hp = def.hp;
    this.maxHp = def.hp;
    this.meter = 0;
    this.state = STATE.IDLE;
    this.stateFrame = 0;
    this.move = null; // active move key
    this.moveHitDone = false;
    this.stunFrames = 0;
    this.roundsWon = 0;
    this.walkCycle = 0;
    this.flash = 0; // white hit flash frames
    this.blockHeld = false;
    this.onGround = true;
  }

  get width() { return this.def.width; }
  get height() { return this.def.height; }

  get busy() {
    return this.state === STATE.PUNCH || this.state === STATE.KICK || this.state === STATE.SPECIAL
      || this.state === STATE.HIT || this.state === STATE.BLOCKSTUN || this.state === STATE.KO;
  }

  get blocking() {
    return this.state === STATE.BLOCK || this.state === STATE.BLOCKSTUN;
  }

  get attackRange() {
    return this.move ? MOVES[this.move].range : 0;
  }

  startMove(kind) {
    this.move = kind;
    this.moveHitDone = false;
    this.state = kind === 'punch' ? STATE.PUNCH : kind === 'kick' ? STATE.KICK : STATE.SPECIAL;
    this.stateFrame = 0;
    this.vx = 0;
  }

  // The attack is in its active window this frame.
  attackActive() {
    if (!this.move) return false;
    const m = MOVES[this.move];
    return this.stateFrame >= m.startup && this.stateFrame < m.startup + m.active;
  }

  attackFinished() {
    if (!this.move) return true;
    const m = MOVES[this.move];
    return this.stateFrame >= m.startup + m.active + m.recovery;
  }

  takeHit(move, attacker, blocked) {
    const m = MOVES[move];
    if (blocked) {
      this.hp = Math.max(1, this.hp - 1); // chip damage never KOs
      this.state = STATE.BLOCKSTUN;
      this.stateFrame = 0;
      this.stunFrames = m.blockstun;
      this.vx = attacker.facing * 2.2;
      this.meter = Math.min(100, this.meter + 4);
      return { damage: 1, blocked: true, stun: m.blockstun, push: 2.2 };
    }
    this.hp = Math.max(0, this.hp - m.damage);
    this.flash = 4;
    this.meter = Math.min(100, this.meter + 6);
    this.stunFrames = m.hitstun;
    if (this.hp <= 0) {
      this.state = STATE.KO;
      this.stateFrame = 0;
      this.vy = -9;
      this.vx = attacker.facing * 5;
      this.onGround = false;
    } else {
      this.state = STATE.HIT;
      this.stateFrame = 0;
      this.vx = attacker.facing * m.pushback;
    }
    return { damage: m.damage, blocked: false, stun: m.hitstun, push: m.pushback };
  }

  gainMeter(amount) {
    this.meter = Math.min(100, this.meter + amount);
  }

  update(input, opponent) {
    this.stateFrame++;
    if (this.flash > 0) this.flash--;

    // Face the opponent whenever free to act.
    if (!this.busy && this.state !== STATE.WIN) {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }

    if (this.state === STATE.KO) {
      this.vy += GRAVITY;
      this.y += this.vy;
      this.x += this.vx;
      this.vx *= 0.94;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.vx = 0;
      }
      this.clampArena();
      return;
    }

    if (this.state === STATE.HIT || this.state === STATE.BLOCKSTUN) {
      const limit = this.stunFrames || 12;
      this.x += this.vx;
      this.vx *= 0.86;
      if (this.stateFrame >= limit) {
        this.state = STATE.IDLE;
        this.stateFrame = 0;
        this.vx = 0;
      }
      this.clampArena();
      return;
    }

    if (this.state === STATE.PUNCH || this.state === STATE.KICK || this.state === STATE.SPECIAL) {
      if (!this.onGround) {
        this.vy += GRAVITY;
        this.y += this.vy;
        if (this.y >= GROUND_Y) {
          this.y = GROUND_Y;
          this.vy = 0;
          this.onGround = true;
        }
      }
      if (this.attackFinished()) {
        this.move = null;
        this.state = STATE.IDLE;
        this.stateFrame = 0;
      }
      this.clampArena();
      return;
    }

    // Free to act: read the controls.
    if (input) {
      if (this.onGround && input.jump) {
        this.vy = this.def.jump;
        this.onGround = false;
        this.state = STATE.JUMP;
        this.stateFrame = 0;
      } else if (input.block && this.onGround) {
        this.state = STATE.BLOCK;
        this.stateFrame = 0;
        this.vx = 0;
      } else if (input.punch) {
        this.startMove('punch');
      } else if (input.kick) {
        this.startMove('kick');
      } else if (input.special && this.meter >= MOVES.special.meterCost) {
        this.meter -= MOVES.special.meterCost;
        this.startMove('special');
      } else if (input.left || input.right) {
        const dir = input.left ? -1 : 1;
        this.x += dir * this.def.speed;
        this.state = STATE.WALK;
        this.walkCycle += 1;
      } else {
        this.state = this.onGround ? STATE.IDLE : STATE.JUMP;
      }
    }

    if (!this.onGround) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        if (this.state === STATE.JUMP) {
          this.state = STATE.IDLE;
          this.stateFrame = 0;
        }
      }
      // Air drift.
      if (input) {
        if (input.left) this.x -= this.def.speed * 0.7;
        if (input.right) this.x += this.def.speed * 0.7;
      }
    }
    this.clampArena();
  }

  clampArena() {
    const half = this.width / 2;
    if (this.x < ARENA_LEFT + half) this.x = ARENA_LEFT + half;
    if (this.x > ARENA_RIGHT - half) this.x = ARENA_RIGHT - half;
  }

  // Distance between the fighters' facing edges, for range checks.
  gapTo(other) {
    const myEdge = this.x + (this.facing * this.width) / 2;
    const theirEdge = other.x - (other.facing * other.width) / 2;
    return Math.abs(theirEdge - myEdge);
  }

  reset(x, facing) {
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = this.maxHp;
    this.meter = 0;
    this.state = STATE.IDLE;
    this.stateFrame = 0;
    this.move = null;
    this.moveHitDone = false;
    this.stunFrames = 0;
    this.flash = 0;
    this.onGround = true;
  }
}
