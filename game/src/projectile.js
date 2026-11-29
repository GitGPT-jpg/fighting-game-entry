// Ember Clash — the ember fireball: Kestrel and Boulder's special move.
// A glowing projectile that travels across the stage until it hits, is
// blocked, or leaves the arena.

import { ARENA_LEFT, ARENA_RIGHT, GROUND_Y } from './config.js';

export class Fireball {
  constructor(x, y, dir, owner) {
    this.x = x;
    this.y = y - 40;
    this.dir = dir;
    this.owner = owner;
    this.speed = 7.5;
    this.radius = 16;
    this.alive = true;
    this.trail = [];
  }

  update() {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 8) this.trail.shift();
    this.x += this.dir * this.speed;
    if (this.x < ARENA_LEFT - 40 || this.x > ARENA_RIGHT + 40) this.alive = false;
  }

  // Does the fireball touch the target fighter's body?
  hits(target) {
    const top = GROUND_Y - target.height;
    const half = target.width / 2;
    return (
      this.y > top - 10
      && this.y < GROUND_Y + 4
      && this.x > target.x - half - this.radius
      && this.x < target.x + half + this.radius
    );
  }

  draw(ctx) {
    // Fading trail.
    for (let i = 0; i < this.trail.length; i++) {
      const p = this.trail[i];
      const a = (i / this.trail.length) * 0.45;
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ff7a2f';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 10 * (i / this.trail.length) + 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(this.x, this.y, 2, this.x, this.y, 30);
    glow.addColorStop(0, 'rgba(255, 240, 180, 0.95)');
    glow.addColorStop(0.35, 'rgba(255, 140, 40, 0.85)');
    glow.addColorStop(1, 'rgba(255, 60, 10, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}
