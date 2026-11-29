// Ember Clash — the Ember Canyon stage.
// A dusk canyon painted in canvas gradients: sun, mesas, torches and a stone
// floor. The stage never moves, so the fighters always read against it.

import { VIEW_W, VIEW_H, GROUND_Y } from './config.js';

export class Stage {
  constructor() {
    this.torchFlicker = 0;
    this.embers = [];
    for (let i = 0; i < 26; i++) {
      this.embers.push({
        x: Math.random() * VIEW_W,
        y: GROUND_Y - Math.random() * 320,
        speed: 0.3 + Math.random() * 0.7,
        size: 1 + Math.random() * 2.5,
        sway: Math.random() * Math.PI * 2,
      });
    }
  }

  update() {
    this.torchFlicker += 0.12;
    for (const e of this.embers) {
      e.y -= e.speed;
      e.sway += 0.03;
      e.x += Math.sin(e.sway) * 0.4;
      if (e.y < 60) {
        e.y = GROUND_Y - 10;
        e.x = Math.random() * VIEW_W;
      }
    }
  }

  draw(ctx) {
    // Sky: deep dusk purple down to ember orange at the horizon.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#241a3d');
    sky.addColorStop(0.45, '#5b2a4a');
    sky.addColorStop(0.75, '#b34a2e');
    sky.addColorStop(1, '#e07b39');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);

    // Low sun.
    const sun = ctx.createRadialGradient(640, 470, 10, 640, 470, 150);
    sun.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
    sun.addColorStop(0.4, 'rgba(255, 150, 70, 0.55)');
    sun.addColorStop(1, 'rgba(255, 120, 50, 0)');
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(640, 470, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(640, 470, 52, 0, Math.PI * 2);
    ctx.fill();

    // Far mesas.
    ctx.fillStyle = '#4a2540';
    this._mesa(ctx, 0, 380, 260, 150);
    this._mesa(ctx, 880, 360, 400, 170);
    ctx.fillStyle = '#5f2f42';
    this._mesa(ctx, 300, 420, 380, 110);
    this._mesa(ctx, 700, 430, 300, 100);

    // Near cliffs left and right.
    ctx.fillStyle = '#3a1f33';
    this._mesa(ctx, -40, 470, 220, 150);
    this._mesa(ctx, 1100, 470, 220, 150);

    // Stone floor.
    const floor = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
    floor.addColorStop(0, '#6b4a35');
    floor.addColorStop(0.12, '#54402f');
    floor.addColorStop(1, '#2e2118');
    ctx.fillStyle = floor;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = 'rgba(255, 190, 110, 0.25)';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 3);
    // Floor cracks, subtle.
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2;
    for (const [x0, x1] of [[180, 230], [520, 570], [900, 950], [1080, 1120]]) {
      ctx.beginPath();
      ctx.moveTo(x0, GROUND_Y + 40);
      ctx.lineTo((x0 + x1) / 2, GROUND_Y + 50);
      ctx.lineTo(x1, GROUND_Y + 38);
      ctx.stroke();
    }

    // Braziers at both edges.
    this._brazier(ctx, 96, GROUND_Y);
    this._brazier(ctx, VIEW_W - 96, GROUND_Y);

    // Drifting embers.
    for (const e of this.embers) {
      ctx.globalAlpha = 0.5 + 0.4 * Math.sin(e.sway * 3);
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  _mesa(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + h * 0.45);
    ctx.lineTo(x + w * 0.18, y + h * 0.3);
    ctx.lineTo(x + w * 0.3, y);
    ctx.lineTo(x + w * 0.72, y);
    ctx.lineTo(x + w * 0.84, y + h * 0.32);
    ctx.lineTo(x + w, y + h * 0.45);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }

  _brazier(ctx, x, y) {
    // Stone pedestal.
    ctx.fillStyle = '#3d2b20';
    ctx.fillRect(x - 16, y - 46, 32, 46);
    ctx.fillStyle = '#54402f';
    ctx.fillRect(x - 22, y - 52, 44, 10);
    // Bowl.
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.ellipse(x, y - 52, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Flame, flickering.
    const f = 1 + Math.sin(this.torchFlicker + x) * 0.18;
    const flame = ctx.createRadialGradient(x, y - 72, 2, x, y - 72, 30 * f);
    flame.addColorStop(0, 'rgba(255, 240, 170, 0.95)');
    flame.addColorStop(0.5, 'rgba(255, 140, 40, 0.8)');
    flame.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(x, y - 72, 16 * f, 26 * f, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
