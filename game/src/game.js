// Ember Clash — the match: phases, rounds, timer, hits and the demo AI.
// Phases: title → intro ("ROUND n") → fight → roundEnd ("K.O.!") → next
// round or matchEnd. Hits land only in a move's active frames and inside its
// range; a blocked hit chips 1 HP and pushes the defender back.

import {
  VIEW_W, VIEW_H, GROUND_Y, ROUND_TIME, ROUNDS_TO_WIN, MOVES, FIGHTERS, KEYS,
} from './config.js';
import { Fighter, STATE } from './fighter.js';
import { Fireball } from './projectile.js';
import { Particles } from './particles.js';
import { Stage } from './stage.js';
import { SoundBank } from './audio.js';
import { drawFighter, drawShadow, drawHud, drawBanner } from './render.js';

const PHASE = {
  TITLE: 'title',
  INTRO: 'intro',
  FIGHT: 'fight',
  ROUND_END: 'roundEnd',
  MATCH_END: 'matchEnd',
};

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stage = new Stage();
    this.particles = new Particles();
    this.sounds = new SoundBank();
    this.p1 = new Fighter(FIGHTERS.kestrel, 420, 1);
    this.p2 = new Fighter(FIGHTERS.boulder, 860, -1);
    this.fireballs = [];
    this.phase = PHASE.TITLE;
    this.phaseFrame = 0;
    this.round = 1;
    this.timer = ROUND_TIME;
    this.frame = 0;
    this.hitStop = 0;
    this.shake = 0;
    this.banner = null;
    this.demo = false; // CPU controls both fighters (title screen "D", or ?demo=1)
    this.winner = null;
    this.timeScale = 1;
  }

  startMatch() {
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.round = 1;
    this.winner = null;
    this.startRound();
  }

  startRound() {
    this.p1.reset(420, 1);
    this.p2.reset(860, -1);
    this.fireballs = [];
    this.particles.clear();
    this.timer = ROUND_TIME;
    this.phase = PHASE.INTRO;
    this.phaseFrame = 0;
    this.banner = { text: `ROUND ${this.round}`, sub: 'First to 2 rounds takes the canyon', color: '#ffd166' };
    this.sounds.bell();
  }

  // Input mapping for one player: held directions plus fresh attack presses.
  readInput(keyboard, map) {
    return {
      left: keyboard.isDown(map.left),
      right: keyboard.isDown(map.right),
      jump: keyboard.wasPressed(map.jump),
      block: keyboard.isDown(map.block),
      punch: keyboard.wasPressed(map.punch),
      kick: keyboard.wasPressed(map.kick),
      special: keyboard.wasPressed(map.special),
    };
  }

  // A simple CPU brain: walk into range, strike, sometimes block or jump.
  cpuInput(me, foe) {
    const gap = me.gapTo(foe);
    const r = Math.random();
    const input = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
    if (me.busy || me.state === STATE.KO) return input;
    const toward = foe.x > me.x ? 'right' : 'left';
    if (gap > MOVES.kick.range) {
      input[toward] = true;
      if (r < 0.02) input.jump = true;
    } else if (gap > MOVES.punch.range) {
      if (r < 0.45) input.kick = true;
      else if (r < 0.6) input.punch = true;
      else if (r < 0.66) input.block = true;
      else input[toward] = true;
    } else {
      if (r < 0.4) input.punch = true;
      else if (r < 0.55) input.kick = true;
      else if (r < 0.62 && me.meter >= MOVES.special.meterCost) input.special = true;
      else if (r < 0.72) input.block = true;
      else if (r < 0.76) input.jump = true;
    }
    // Occasionally back off instead of crowding.
    if (r > 0.96) input[foe.x > me.x ? 'left' : 'right'] = true;
    return input;
  }

  update(keyboard) {
    this.frame++;
    this.stage.update();
    this.particles.update();
    if (this.shake > 0) this.shake *= 0.85;
    if (this.hitStop > 0) {
      this.hitStop--;
      return; // freeze the fighters for a beat on a heavy hit
    }

    if (this.phase === PHASE.TITLE) {
      if (keyboard.wasPressed('Enter')) {
        this.sounds.unlock();
        this.sounds.select();
        this.demo = false;
        this.startMatch();
      } else if (keyboard.wasPressed('KeyD')) {
        this.sounds.unlock();
        this.sounds.select();
        this.demo = true;
        this.startMatch();
      }
      // Idle fighters pose on the title screen.
      this.p1.update(null, this.p2);
      this.p2.update(null, this.p1);
      return;
    }

    if (keyboard.wasPressed('KeyM')) this.sounds.toggleMute();

    if (this.phase === PHASE.INTRO) {
      this.phaseFrame++;
      if (this.phaseFrame > 90) {
        this.phase = PHASE.FIGHT;
        this.phaseFrame = 0;
        this.banner = null;
      }
      return;
    }

    if (this.phase === PHASE.ROUND_END || this.phase === PHASE.MATCH_END) {
      this.phaseFrame++;
      this.p1.update(null, this.p2);
      this.p2.update(null, this.p1);
      if (this.phase === PHASE.ROUND_END && this.phaseFrame > 150) {
        if (this.p1.roundsWon >= ROUNDS_TO_WIN || this.p2.roundsWon >= ROUNDS_TO_WIN) {
          this.phase = PHASE.MATCH_END;
          this.phaseFrame = 0;
          this.winner = this.p1.roundsWon >= ROUNDS_TO_WIN ? this.p1 : this.p2;
          this.winner.state = STATE.WIN;
          this.winner.stateFrame = 0;
          this.banner = { text: `${this.winner.name} WINS!`, sub: 'Press R for a rematch', color: '#ffd166' };
        } else if (this.banner && this.banner.text === 'DRAW') {
          this.startRound(); // a drawn round is fought again, same round number
        } else {
          this.round++;
          this.startRound();
        }
      }
      if (this.phase === PHASE.MATCH_END && keyboard.wasPressed('KeyR')) {
        this.startMatch();
      }
      return;
    }

    // ---- PHASE.FIGHT ----
    const in1 = this.demo ? this.cpuInput(this.p1, this.p2) : this.readInput(keyboard, KEYS.p1);
    const in2 = this.demo ? this.cpuInput(this.p2, this.p1) : this.readInput(keyboard, KEYS.p2);
    this.p1.update(in1, this.p2);
    this.p2.update(in2, this.p1);

    // Fighters cannot pass through each other.
    const minGap = (this.p1.width + this.p2.width) / 2 - 6;
    const dx = this.p2.x - this.p1.x;
    if (Math.abs(dx) < minGap) {
      const push = (minGap - Math.abs(dx)) / 2;
      const dir = dx >= 0 ? 1 : -1;
      this.p1.x -= dir * push;
      this.p2.x += dir * push;
      this.p1.clampArena();
      this.p2.clampArena();
    }

    // New attacks: spawn the fireball at the end of the special's startup.
    for (const f of [this.p1, this.p2]) {
      if (f.move === 'special' && f.stateFrame === MOVES.special.startup && !f.moveHitDone) {
        f.moveHitDone = true;
        this.fireballs.push(new Fireball(f.x + f.facing * 40, GROUND_Y, f.facing, f));
        this.sounds.fireball();
        this.particles.ring(f.x + f.facing * 44, GROUND_Y - 60);
      }
    }

    // Melee hits.
    this.tryMeleeHit(this.p1, this.p2);
    this.tryMeleeHit(this.p2, this.p1);

    // Fireballs.
    for (const ball of this.fireballs) {
      ball.update();
      const target = ball.owner === this.p1 ? this.p2 : this.p1;
      if (ball.alive && ball.hits(target) && target.state !== STATE.KO) {
        ball.alive = false;
        this.applyHit(ball.owner, target, 'special');
      }
    }
    this.fireballs = this.fireballs.filter((b) => b.alive);

    // Timer.
    if (this.frame % 60 === 0) this.timer--;
    if (this.timer <= 0) this.endRoundByTimeout();
  }

  tryMeleeHit(attacker, defender) {
    if (!attacker.attackActive() || attacker.moveHitDone) return;
    if (attacker.move === 'special') return; // the fireball does the hitting
    if (defender.state === STATE.KO) return;
    if (attacker.gapTo(defender) > attacker.attackRange) return;
    // Both fighters must be roughly on the same height to connect.
    if (Math.abs(attacker.y - defender.y) > 90) return;
    attacker.moveHitDone = true;
    this.applyHit(attacker, defender, attacker.move);
  }

  applyHit(attacker, defender, move) {
    const blocked = defender.blocking
      && ((defender.facing === 1 && attacker.x < defender.x) || (defender.facing === -1 && attacker.x > defender.x));
    const result = defender.takeHit(move, attacker, blocked);
    attacker.gainMeter(MOVES[move].meter);
    const hitX = defender.x - defender.facing * (defender.width / 2);
    const hitY = GROUND_Y - defender.height * 0.6;
    if (blocked) {
      this.sounds.block();
      this.particles.spark(hitX, hitY, '#9fd8ff', 8, 4);
      this.particles.damageNumber(hitX, hitY - 30, 'BLOCK', '#9fd8ff');
    } else {
      this.sounds[move === 'kick' ? 'kick' : 'punch']();
      this.particles.spark(hitX, hitY, '#ffd166', move === 'kick' ? 20 : 14, move === 'kick' ? 7 : 6);
      this.particles.damageNumber(hitX, hitY - 30, `-${result.damage}`, '#ffffff');
      this.hitStop = move === 'kick' ? 5 : 3;
      this.shake = move === 'kick' ? 7 : 4;
    }
    if (defender.hp <= 0) this.endRound(attacker);
  }

  endRound(winner) {
    const loser = winner === this.p1 ? this.p2 : this.p1;
    winner.roundsWon++;
    winner.gainMeter(20);
    this.sounds.ko();
    this.shake = 10;
    this.hitStop = 14;
    this.phase = PHASE.ROUND_END;
    this.phaseFrame = 0;
    this.banner = { text: 'K.O.!', sub: `${winner.name} takes round ${this.round}`, color: '#ff5a3c' };
    loser.state = STATE.KO;
    if (winner.state !== STATE.KO) {
      winner.state = STATE.WIN;
      winner.stateFrame = 0;
    }
  }

  endRoundByTimeout() {
    this.timer = 0;
    const winner = this.p1.hp === this.p2.hp ? null : this.p1.hp > this.p2.hp ? this.p1 : this.p2;
    if (!winner) {
      // A draw: replay the round, no round awarded.
      this.phase = PHASE.ROUND_END;
      this.phaseFrame = 0;
      this.banner = { text: 'DRAW', sub: 'The round is fought again', color: '#ffffff' };
      return;
    }
    this.endRound(winner);
    this.banner = { text: 'TIME!', sub: `${winner.name} takes round ${this.round} on health`, color: '#ffd166' };
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0.5) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }
    this.stage.draw(ctx);
    drawShadow(ctx, this.p1);
    drawShadow(ctx, this.p2);
    for (const ball of this.fireballs) ball.draw(ctx);
    drawFighter(ctx, this.p1, this.frame);
    drawFighter(ctx, this.p2, this.frame);
    this.particles.draw(ctx);
    ctx.restore();

    if (this.phase === PHASE.TITLE) {
      this.drawTitle();
    } else {
      drawHud(ctx, this);
      if (this.banner) drawBanner(ctx, this.banner.text, this.banner.sub, this.banner.color);
    }
  }

  drawTitle() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(12,6,18,0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 108px "Trebuchet MS", sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    ctx.strokeText('EMBER CLASH', VIEW_W / 2, 190);
    const grad = ctx.createLinearGradient(0, 120, 0, 250);
    grad.addColorStop(0, '#ffd166');
    grad.addColorStop(1, '#ff5a3c');
    ctx.fillStyle = grad;
    ctx.fillText('EMBER CLASH', VIEW_W / 2, 190);
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('A two-player fighting game in the Ember Canyon', VIEW_W / 2, 258);

    // Fighter cards.
    this.drawFighterCard(300, 330, this.p1);
    this.drawFighterCard(980, 330, this.p2);
    ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('VS', VIEW_W / 2, 360);

    ctx.font = '22px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Press ENTER to fight — first to 2 rounds', VIEW_W / 2, 520);
    ctx.fillStyle = '#ffd166';
    ctx.fillText('Press D for a CPU vs CPU demo', VIEW_W / 2, 556);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '17px "Trebuchet MS", sans-serif';
    ctx.fillText('P1  A/D move · W jump · S block · F punch · G kick · H ember fireball', VIEW_W / 2, 606);
    ctx.fillText('P2  ←/→ move · ↑ jump · ↓ block · , punch · . kick · / ember fireball', VIEW_W / 2, 634);
    ctx.fillText('M mute · R rematch after a match ends', VIEW_W / 2, 662);
  }

  drawFighterCard(cx, cy, fighter) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.roundRect(cx - 170, cy - 60, 340, 120, 14);
    ctx.fill();
    ctx.strokeStyle = fighter.def.trim;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = fighter.def.accent;
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.fillText(fighter.name, cx, cy - 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = '17px "Trebuchet MS", sans-serif';
    ctx.fillText(fighter.def.title, cx, cy + 8);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.fillText(fighter.def.blurb, cx, cy + 34);
  }
}
