// Ember Clash — drawing the fighters and the HUD.
// Fighters are drawn from code, not images: Kestrel is tall and slim with a
// crest and beak, Boulder is wide and low with stone shoulders and a striped
// head, so the two read apart in silhouette as well as in colour.

import { VIEW_W, VIEW_H, GROUND_Y } from './config.js';
import { STATE } from './fighter.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawFighter(ctx, f, time) {
  const d = f.def;
  const dir = f.facing;
  const flash = f.flash > 0;
  ctx.save();
  ctx.translate(f.x, f.y);

  if (f.state === STATE.KO) {
    // Lying flat on the ground, knocked out: head away from the attacker.
    ctx.rotate(dir * 1.45);
    ctx.translate(0, -10);
    drawBody(ctx, d, dir, 'ko', 0, time, flash);
    ctx.restore();
    return;
  }

  // Bob, lean and crouch by state.
  let bob = 0;
  let lean = 0;
  let crouch = 0;
  let pose = 'idle';
  if (f.state === STATE.WALK) {
    pose = 'walk';
    bob = Math.abs(Math.sin(f.walkCycle * 0.35)) * 3;
  } else if (f.state === STATE.JUMP) {
    pose = 'jump';
    lean = dir * 0.12;
  } else if (f.state === STATE.BLOCK || f.state === STATE.BLOCKSTUN) {
    pose = 'block';
    crouch = 12;
    lean = -dir * 0.08;
  } else if (f.state === STATE.PUNCH) {
    pose = 'punch';
    lean = dir * 0.1;
  } else if (f.state === STATE.KICK) {
    pose = 'kick';
    lean = -dir * 0.12;
  } else if (f.state === STATE.SPECIAL) {
    pose = 'special';
    lean = dir * 0.08;
  } else if (f.state === STATE.HIT) {
    pose = 'hit';
    lean = -dir * 0.22;
  } else if (f.state === STATE.WIN) {
    pose = 'win';
  } else {
    bob = Math.sin(time * 0.09 + f.x) * 2;
  }

  ctx.rotate(lean);
  ctx.translate(0, -bob + crouch);
  drawBody(ctx, d, dir, pose, f.stateFrame, time, flash);
  ctx.restore();
}

// The body itself, drawn facing `dir`. Origin is the feet on the ground.
function drawBody(ctx, d, dir, pose, frame, time, flash) {
  const main = flash ? '#ffffff' : d.body;
  const dark = flash ? '#eeeeee' : d.dark;
  const trim = flash ? '#ffffff' : d.trim;
  const accent = flash ? '#ffffff' : d.accent;
  const tall = d.style === 'falcon';
  const w = d.width;
  const h = d.height;
  const hipY = -h * 0.48;
  const shoulderY = -h * 0.82;
  const headY = -h * 0.92;

  // Shadow is drawn by the caller stage; here only the body.
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';

  // --- Legs ---
  const step = pose === 'walk' ? Math.sin(frame * 0.6) * 14 : 0;
  const legSpread = tall ? 16 : 20;
  ctx.fillStyle = dark;
  if (pose === 'kick') {
    // Standing leg only; the other leg is the attack, drawn later.
    ctx.fillRect(-legSpread / 2 - 7, hipY, 14, -hipY - 4);
  } else if (pose === 'jump') {
    ctx.fillRect(-legSpread - 4, hipY - 8, 13, -hipY - 2);
    ctx.fillRect(legSpread - 9, hipY - 16, 13, -hipY + 6);
  } else {
    ctx.fillRect(-legSpread - 6 + step * 0.4, hipY, 13, -hipY - 2);
    ctx.fillRect(legSpread - 7 - step * 0.4, hipY, 13, -hipY - 2);
  }
  // Boots.
  ctx.fillStyle = trim;
  ctx.fillRect(-legSpread - 8 + step * 0.4, -8, 18, 8);
  ctx.fillRect(legSpread - 10 - step * 0.4, -8, 18, 8);

  // --- Torso ---
  ctx.fillStyle = main;
  roundRect(ctx, -w / 2, shoulderY, w, hipY - shoulderY + 8, 10);
  ctx.fill();
  ctx.stroke();
  // Chest plate / belly.
  ctx.fillStyle = dark;
  roundRect(ctx, -w / 2 + 6, shoulderY + 10, w - 12, 22, 8);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.fillRect(-w / 2 + 10, shoulderY + 18, w - 20, 3);

  // Boulder's stone shoulders; Kestrel's wing feathers.
  if (!tall) {
    ctx.fillStyle = '#8b8f8a';
    ctx.beginPath();
    ctx.arc(-w / 2 + 2, shoulderY + 6, 13, 0, Math.PI * 2);
    ctx.arc(w / 2 - 2, shoulderY + 6, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = accent;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-dir * (w / 2) + dir * 4, shoulderY + 26 + i * 9);
      ctx.lineTo(-dir * (w / 2) - dir * 16, shoulderY + 34 + i * 9);
      ctx.lineTo(-dir * (w / 2) + dir * 4, shoulderY + 38 + i * 9);
      ctx.closePath();
      ctx.fill();
    }
  }

  // --- Head ---
  const headR = tall ? 21 : 24;
  const hx = dir * 4;
  const hy = headY;
  ctx.fillStyle = main;
  ctx.beginPath();
  ctx.arc(hx, hy, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (tall) {
    // Falcon crest.
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(hx - 8, hy - headR + 4);
    ctx.lineTo(hx - 2, hy - headR - 16);
    ctx.lineTo(hx + 6, hy - headR - 10);
    ctx.lineTo(hx + 12, hy - headR - 18);
    ctx.lineTo(hx + 14, hy - headR + 2);
    ctx.closePath();
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(hx + dir * (headR - 4), hy - 2);
    ctx.lineTo(hx + dir * (headR + 16), hy + 4);
    ctx.lineTo(hx + dir * (headR - 4), hy + 10);
    ctx.closePath();
    ctx.fill();
  } else {
    // Badger stripe.
    ctx.fillStyle = '#e8e6da';
    ctx.beginPath();
    ctx.moveTo(hx - 6, hy - headR);
    ctx.lineTo(hx + 6, hy - headR);
    ctx.lineTo(hx + 4, hy + headR * 0.4);
    ctx.lineTo(hx - 4, hy + headR * 0.4);
    ctx.closePath();
    ctx.fill();
    // Snout.
    ctx.fillStyle = dark;
    roundRect(ctx, hx + dir * headR - 14, hy + 2, 18, 12, 5);
    ctx.fill();
  }
  // Eye.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(hx + dir * 9, hy - 6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(hx + dir * 11, hy - 6, 2.5, 0, Math.PI * 2);
  ctx.fill();
  if (pose === 'ko') {
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx + dir * 4, hy - 10);
    ctx.lineTo(hx + dir * 14, hy - 2);
    ctx.moveTo(hx + dir * 14, hy - 10);
    ctx.lineTo(hx + dir * 4, hy - 2);
    ctx.stroke();
  }

  // --- Arms ---
  const armY = shoulderY + 14;
  if (pose === 'ko') {
    // Limp, flat along the body.
    ctx.fillStyle = main;
    ctx.fillRect(-w / 2 - 2, armY + 6, 12, 30);
    ctx.fillRect(w / 2 - 10, armY + 6, 12, 30);
  } else if (pose === 'punch') {
    // Rear arm tucked, front arm extended.
    ctx.fillStyle = dark;
    ctx.fillRect(-dir * (w / 2) - 6, armY, 14, 12);
    ctx.fillStyle = main;
    ctx.fillRect(dir * 2, armY - 2, dir * 46, 14);
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.arc(dir * 50, armY + 5, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'kick') {
    // Arms swing back, leg extended forward.
    ctx.fillStyle = main;
    ctx.fillRect(-dir * (w / 2) - 4, armY, 12, 26);
    ctx.fillStyle = dark;
    ctx.fillRect(dir * 4, hipY + 4, dir * 58, 15);
    ctx.fillStyle = trim;
    ctx.fillRect(dir * 58, hipY + 2, 12, 19);
    ctx.fillStyle = main;
    ctx.fillRect(-dir * (w / 2) - 10, armY + 4, 12, 24);
  } else if (pose === 'block') {
    // Both forearms up in front of the face.
    ctx.fillStyle = main;
    ctx.fillRect(dir * (w / 2) - 8, armY - 6, 12, 30);
    ctx.fillRect(dir * (w / 2) - 16, armY - 14, 12, 30);
    ctx.fillStyle = trim;
    ctx.fillRect(dir * (w / 2) - 16, armY - 18, 22, 8);
  } else if (pose === 'special') {
    // Both hands forward, charging.
    ctx.fillStyle = main;
    ctx.fillRect(dir * 2, armY - 4, dir * 34, 12);
    ctx.fillRect(dir * 2, armY + 12, dir * 30, 12);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(dir * 40, armY + 6, 9 + Math.sin(time * 0.3) * 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (pose === 'win') {
    // One fist raised.
    ctx.fillStyle = main;
    ctx.fillRect(-w / 2 - 4, armY, 12, 26);
    ctx.save();
    ctx.translate(dir * (w / 2) - 2, armY);
    ctx.rotate(-dir * 2.2);
    ctx.fillRect(-5, -34, 12, 34);
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.arc(1, -38, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Guard: fists up in front.
    const sway = pose === 'walk' ? Math.sin(frame * 0.6) * 4 : Math.sin(time * 0.09) * 2;
    ctx.fillStyle = main;
    ctx.fillRect(dir * (w / 2) - 10, armY - 2 + sway, 13, 26);
    ctx.fillRect(dir * (w / 2) - 22, armY + 6 - sway, 13, 24);
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.arc(dir * (w / 2) - 3, armY - 4 + sway, 8, 0, Math.PI * 2);
    ctx.arc(dir * (w / 2) - 15, armY + 4 - sway, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Kestrel's tail feather.
  if (tall && pose !== 'ko') {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-dir * (w / 2) + 4, hipY + 6);
    ctx.lineTo(-dir * (w / 2) - 22, hipY + 26);
    ctx.lineTo(-dir * (w / 2) + 2, hipY + 30);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawShadow(ctx, f) {
  const h = f.onGround ? 1 : Math.max(0.3, 1 - (GROUND_Y - f.y) / 400);
  ctx.fillStyle = `rgba(0,0,0,${0.35 * h})`;
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 8, (f.width / 2 + 14) * h, 7 * h, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---- HUD ----

export function drawHud(ctx, game) {
  const p1 = game.p1;
  const p2 = game.p2;
  drawHealthBar(ctx, 40, 26, 480, 26, p1, false);
  drawHealthBar(ctx, VIEW_W - 520, 26, 480, 26, p2, true);

  // Timer.
  ctx.fillStyle = 'rgba(20,12,20,0.8)';
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 52, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(Math.max(0, Math.ceil(game.timer))), VIEW_W / 2, 54);

  // Round pips below the fighter's name and title, clear of the text.
  drawPips(ctx, 44, 112, p1.roundsWon);
  drawPips(ctx, VIEW_W - 44, 112, p2.roundsWon, true);

  // Meters at the bottom corners.
  drawMeter(ctx, 40, VIEW_H - 34, p1, false);
  drawMeter(ctx, VIEW_W - 40, VIEW_H - 34, p2, true);

  // Controls reminder during a fight.
  if (game.phase === 'fight') {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick · H ember (50 meter)      P2: ←/→ · ↑ · ↓ · , punch · . kick · / ember', VIEW_W / 2, VIEW_H - 12);
  }
}

function drawHealthBar(ctx, x, y, w, h, fighter, rightAlign) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 6);
  ctx.fill();
  const frac = Math.max(0, fighter.hp / fighter.maxHp);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  if (rightAlign) {
    grad.addColorStop(0, '#ff5a3c');
    grad.addColorStop(1, '#ffc93c');
  } else {
    grad.addColorStop(0, '#ffc93c');
    grad.addColorStop(1, '#ff5a3c');
  }
  const bw = w * frac;
  ctx.fillStyle = grad;
  if (rightAlign) {
    roundRect(ctx, x + w - bw, y, bw, h, 5);
  } else {
    roundRect(ctx, x, y, bw, h, 5);
  }
  ctx.fill();
  // Damage ghost: the bar drains in two steps for readability.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x, y, w, 4);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = rightAlign ? 'right' : 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(fighter.name, rightAlign ? x + w : x, y + h + 24);
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(fighter.def.title, rightAlign ? x + w : x, y + h + 42);
}

function drawPips(ctx, x, y, won, rightAlign = false) {
  for (let i = 0; i < 2; i++) {
    const px = rightAlign ? x - i * 26 : x + i * 26;
    ctx.fillStyle = i < won ? '#ffd166' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(px, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawMeter(ctx, x, y, fighter, rightAlign) {
  const w = 220;
  const h = 12;
  const bx = rightAlign ? x - w : x;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, bx - 2, y - 2, w + 4, h + 4, 5);
  ctx.fill();
  ctx.fillStyle = fighter.meter >= 50 ? '#ff9a3c' : '#7a5a2e';
  roundRect(ctx, bx, y, w * (fighter.meter / 100), h, 4);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = rightAlign ? 'right' : 'left';
  ctx.fillText(fighter.meter >= 50 ? 'EMBER READY — special!' : 'EMBER', rightAlign ? bx + w : bx, y - 8);
}

export function drawBanner(ctx, text, sub, color = '#ffd166') {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(10,6,14,0.55)';
  ctx.fillRect(0, VIEW_H / 2 - 110, VIEW_W, 170);
  ctx.font = 'bold 92px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(0,0,0,0.8)';
  ctx.strokeText(text, VIEW_W / 2, VIEW_H / 2 - 30);
  ctx.fillStyle = color;
  ctx.fillText(text, VIEW_W / 2, VIEW_H / 2 - 30);
  if (sub) {
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(sub, VIEW_W / 2, VIEW_H / 2 + 38);
  }
  ctx.restore();
}
