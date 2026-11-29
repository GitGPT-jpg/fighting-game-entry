// Ember Clash — hit sparks, dust puffs and floating damage numbers.
// Small, short-lived effects that make a landed hit read at a glance.

export class Particles {
  constructor() {
    this.list = [];
    this.texts = [];
  }

  spark(x, y, color, count = 14, speed = 6) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.list.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 1.5,
        life: 14 + Math.floor(Math.random() * 10),
        maxLife: 24,
        size: 2 + Math.random() * 3,
        color,
      });
    }
  }

  dust(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      this.list.push({
        x: x + (Math.random() - 0.5) * 30,
        y: y - Math.random() * 6,
        vx: (Math.random() - 0.5) * 2,
        vy: -Math.random() * 1.2,
        life: 18 + Math.floor(Math.random() * 8),
        maxLife: 26,
        size: 4 + Math.random() * 5,
        color: '#b09a7a',
      });
    }
  }

  ring(x, y) {
    this.list.push({ x, y, vx: 0, vy: 0, life: 12, maxLife: 12, size: 10, color: '#ffd166', ring: true });
  }

  damageNumber(x, y, text, color = '#ffffff') {
    this.texts.push({ x, y, text, color, life: 34 });
  }

  update() {
    for (const p of this.list) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.25;
      p.life--;
      if (p.ring) p.size += 5;
    }
    this.list = this.list.filter((p) => p.life > 0);
    for (const t of this.texts) {
      t.y -= 1.4;
      t.life--;
    }
    this.texts = this.texts.filter((t) => t.life > 0);
  }

  draw(ctx) {
    for (const p of this.list) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      if (p.ring) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    for (const t of this.texts) {
      ctx.globalAlpha = Math.min(1, t.life / 18);
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  clear() {
    this.list = [];
    this.texts = [];
  }
}
