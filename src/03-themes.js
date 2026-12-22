
/* ───────────────────────────── Themes ───────────────────────────── */

const PAL = {
  fireworks: [
    ['255,214,120', '255,170,80', '255,240,200'],
    ['255,110,150', '255,170,200', '255,230,240'],
    ['130,200,255', '170,220,255', '230,245,255'],
    ['180,140,255', '220,190,255', '255,255,255'],
    ['130,255,180', '200,255,220', '255,255,255'],
    ['255,90,90', '255,180,120', '255,240,200'],
  ],
  diwali: [
    ['255,214,120', '255,170,80', '255,240,200'],
    ['255,120,60', '255,200,120', '255,240,210'],
    ['255,100,170', '255,180,220', '255,240,250'],
    ['140,220,255', '200,240,255', '255,255,255'],
  ],
  tricolour: ['#FF9933', '#FFFFFF', '#138808'],
  marigold: ['#ff8f00', '#ffa000', '#ffb300', '#f57c00', '#ffca28'],
  party: ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff', '#ff8fab', '#f8961e'],
};

// Tall decorations (pot, flag, balloons, candle) go where there is room above the card.
function ensureTall(fx, st, key, need, width, side, avoidKeys) {
  const cur = st[key];
  if (cur && cur.cs.alive && fx.cards.includes(cur.cs)) return cur;
  const owner = 'tall:' + key;
  fx.release(owner);
  const avoid = (avoidKeys || []).map((k) => st[k] && st[k].cs).filter(Boolean);
  st[key] = fx.placeTall(need * fx.s, width * fx.s, side, avoid, owner);
  return st[key];
}

function fairyLights(ctx, fx, t) {
  const s = fx.s, cols = ['255,82,82', '76,220,120', '255,206,84', '90,160,255', '255,140,220'];
  drapeTop(ctx, fx, 13 * s, 34 * s, 'rgba(40,60,40,0.85)', (x, y, k) => {
    const col = cols[k % cols.length];
    const b = 0.55 + 0.45 * Math.sin(t * 1.7 + k * 2.3) * (0.7 + 0.3 * Math.sin(t * 0.4 + k));
    drawGlow(ctx, x, y + 9 * s, 20 * s, col, 0.45 * b);
    ctx.fillStyle = '#3a3f3a'; ctx.fillRect(x - 2 * s, y, 4 * s, 4 * s);
    ctx.fillStyle = 'rgba(' + col + ',' + (0.55 + 0.45 * b) + ')';
    ctx.beginPath(); ctx.ellipse(x, y + 9.5 * s, 4 * s, 6 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,' + 0.55 * b + ')';
    ctx.beginPath(); ctx.ellipse(x - 1.3 * s, y + 7.6 * s, 1.1 * s, 2 * s, 0, 0, TAU); ctx.fill();
  });
}

function pennantBunting(ctx, fx, t, colors) {
  const s = fx.s;
  drapeTop(ctx, fx, 12 * s, 28 * s, 'rgba(230,230,230,0.55)', (x, y, k) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.6 + k * 0.9) * 0.1 + fx.wind * 0.002);
    ctx.fillStyle = colors[k % colors.length];
    ctx.beginPath(); ctx.moveTo(-8 * s, 0); ctx.lineTo(8 * s, 0); ctx.lineTo(0, 19 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8 * s, 0); ctx.lineTo(0, 19 * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  });
}

function chakra(ctx, x, y, r, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.96)'; ctx.beginPath(); ctx.arc(x, y, r * 1.28, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#06038D'; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.25); ctx.lineWidth = r * 0.06;
  for (let i = 0; i < 24; i++) { ctx.rotate(TAU / 24); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r, 0); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#06038D'; ctx.beginPath(); ctx.arc(x, y, r * 0.18, 0, TAU); ctx.fill();
}

function wavingFlag(ctx, x, y, w, h, t, s) {
  // pole
  ctx.strokeStyle = '#d9d4c8'; ctx.lineWidth = 2 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h * 2.3); ctx.stroke();
  ctx.fillStyle = '#e8c35a'; ctx.beginPath(); ctx.arc(x, y - h * 2.3 - 1.5 * s, 2.2 * s, 0, TAU); ctx.fill();
  const top = y - h * 2.25, N = 14, cols = ['#FF9933', '#FFFFFF', '#138808'];
  for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N;
    const dy0 = Math.sin(t * 3.6 - u0 * 5) * h * 0.09 * u0, dy1 = Math.sin(t * 3.6 - u1 * 5) * h * 0.09 * u1;
    const x0 = x - u0 * w, x1 = x - u1 * w - 0.5;
    const shadeK = 0.85 + 0.15 * Math.cos(t * 3.6 - u0 * 5);
    for (let b = 0; b < 3; b++) {
      ctx.fillStyle = cols[b];
      ctx.globalAlpha = shadeK;
      ctx.beginPath();
      ctx.moveTo(x0, top + dy0 + (b * h) / 3); ctx.lineTo(x1, top + dy1 + (b * h) / 3);
      ctx.lineTo(x1, top + dy1 + ((b + 1) * h) / 3 + 0.4); ctx.lineTo(x0, top + dy0 + ((b + 1) * h) / 3 + 0.4); ctx.closePath(); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  const cu = 0.5, cdy = Math.sin(t * 3.6 - cu * 5) * h * 0.09 * cu;
  ctx.strokeStyle = '#06038D'; ctx.lineWidth = 0.8 * s;
  ctx.beginPath(); ctx.ellipse(x - cu * w, top + h / 2 + cdy, h * 0.13, h * 0.13, 0, 0, TAU); ctx.stroke();
}

function mangoToran(ctx, fx, t) {
  const s = fx.s, greens = ['#2e7d32', '#388e3c', '#1b5e20', '#43a047'];
  drapeTop(ctx, fx, 9 * s, 17 * s, 'rgba(150,110,50,0.85)', (x, y, k) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.3 + k * 0.7) * 0.08 + fx.wind * 0.002);
    if (k % 5 === 2) {
      ctx.fillStyle = '#ff9800'; ctx.beginPath(); ctx.arc(0, 6 * s, 5 * s, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffb74d'; ctx.beginPath(); ctx.arc(-1.2 * s, 4.8 * s, 2.2 * s, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = greens[k % greens.length];
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6 * s, 9 * s, 0, 21 * s); ctx.quadraticCurveTo(-6 * s, 9 * s, 0, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(200,230,170,0.5)'; ctx.lineWidth = 0.7 * s; ctx.beginPath(); ctx.moveTo(0, 1 * s); ctx.lineTo(0, 19 * s); ctx.stroke();
    }
    ctx.restore();
  });
}

function marigoldToran(ctx, fx, t) {
  const s = fx.s, W = fx.W, step = 9 * s;
  for (let x = 0, i = 0; x <= W + step; x += step, i++) {
    ctx.fillStyle = i % 2 ? '#ffb300' : '#f57c00';
    ctx.beginPath(); ctx.arc(x, 4 * s, 4.6 * s, 0, TAU); ctx.fill();
  }
  const n = Math.max(6, Math.round(W / (38 * s)));
  for (let i = 0; i <= n; i++) {
    const x = (i * W) / n, len = i % 2 ? 5 : 3, sw = Math.sin(t * 1.2 + i * 0.7) * 2.2 * s + fx.wind * 0.03;
    for (let j = 0; j < len; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#ffb300' : '#f57c00';
      ctx.beginPath(); ctx.arc(x + sw * (j / len), 12 * s + j * 9 * s, 4.6 * s, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(180,70,0,0.25)'; ctx.beginPath(); ctx.arc(x + sw * (j / len) + 1.2 * s, 13 * s + j * 9 * s, 2.4 * s, 0, TAU); ctx.fill();
    }
    if (i % 2) { ctx.fillStyle = '#2e7d32'; ctx.beginPath(); ctx.ellipse(x + sw, 12 * s + len * 9 * s + 3 * s, 3.4 * s, 7 * s, 0, 0, TAU); ctx.fill(); }
  }
}

function lantern(ctx, x, len, t, col, s, ph) {
  ctx.save(); ctx.translate(x, 0); ctx.rotate(Math.sin(t * 0.9 + ph) * 0.06);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke();
  const y = len, h = 44 * s, w = 17 * s;
  drawGlow(ctx, 0, y + h * 0.55, 46 * s, '255,170,70', 0.32 + 0.05 * Math.sin(t * 7 + ph));
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + h * 0.38); ctx.lineTo(0, y + h); ctx.lineTo(-w, y + h * 0.38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,150,0.55)';
  ctx.beginPath(); ctx.moveTo(0, y + h * 0.1); ctx.lineTo(w * 0.45, y + h * 0.38); ctx.lineTo(0, y + h * 0.85); ctx.lineTo(-w * 0.45, y + h * 0.38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd54f'; ctx.fillRect(-w, y + h * 0.36, w * 2, 2.4 * s);
  ctx.strokeStyle = '#ffca28'; ctx.lineWidth = 1.1 * s;
  for (const dx of [-5, -2, 1, 4]) { ctx.beginPath(); ctx.moveTo(dx * 0.4 * s, y + h); ctx.lineTo(dx * s, y + h + 14 * s + Math.sin(t * 2 + dx) * 1.5 * s); ctx.stroke(); }
  ctx.restore();
}

function diya(ctx, x, y, s, t, ph) {
  const fl = 0.6 * Math.sin(t * 10 + ph) + 0.4 * Math.sin(t * 23 + ph * 2);
  drawGlow(ctx, x + 5 * s, y - 12 * s, 34 * s * (1 + fl * 0.06), '255,180,70', 0.42);
  ctx.fillStyle = '#8a3412';
  ctx.beginPath(); ctx.moveTo(-13 * s + x, y - 6 * s); ctx.quadraticCurveTo(x, y + 6 * s, x + 13 * s, y - 6 * s); ctx.lineTo(x + 17 * s, y - 8.5 * s); ctx.lineTo(x + 9 * s, y - 7.5 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c2410c'; ctx.beginPath(); ctx.ellipse(x, y - 6.3 * s, 13 * s, 2.6 * s, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f5d76e'; ctx.beginPath(); ctx.ellipse(x, y - 6.3 * s, 10 * s, 1.6 * s, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(x + i * 4.5 * s, y - 2.4 * s + Math.abs(i) * 0.6 * s, 0.7 * s, 0, TAU); ctx.fill(); }
  drawFlame(ctx, x + 13.5 * s, y - 8.5 * s, 13 * s, fl);
}

function candle(ctx, x, y, s, t) {
  const fl = 0.6 * Math.sin(t * 8.3) + 0.4 * Math.sin(t * 21);
  drawGlow(ctx, x, y - 52 * s, 70 * s * (1 + fl * 0.05), '255,190,90', 0.32);
  const g = ctx.createLinearGradient(x - 7 * s, 0, x + 7 * s, 0);
  g.addColorStop(0, '#e8dcc2'); g.addColorStop(0.45, '#fbf6ea'); g.addColorStop(1, '#d8cbad');
  ctx.fillStyle = g; ctx.fillRect(x - 7 * s, y - 40 * s, 14 * s, 40 * s);
  ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(x, y - 40 * s, 7 * s, 2.2 * s, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(250,244,230,0.9)'; ctx.beginPath(); ctx.ellipse(x - 4 * s, y - 33 * s, 1.6 * s, 4 * s, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.moveTo(x, y - 40 * s); ctx.lineTo(x, y - 44 * s); ctx.stroke();
  drawFlame(ctx, x, y - 44 * s, 17 * s, fl);
}

function egg(ctx, x, y, r, col, pat, rot, s) {
  ctx.save(); ctx.translate(x, y - r * 1.25); ctx.rotate(rot);
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.5, r * 0.1, 0, 0, r * 1.4);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(1, shade(col, -0.25));
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.28, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = r * 0.18;
  if (pat === 0) { for (const yy of [-0.35, 0.25]) { ctx.beginPath(); ctx.moveTo(-r, yy * r); ctx.lineTo(r, yy * r); ctx.stroke(); } }
  else if (pat === 1) { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const xx = -r + (i * 2 * r) / 8, yy = (i % 2 ? -0.22 : 0.22) * r; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  else { for (const [dx, dy] of [[-0.4, -0.5], [0.4, -0.2], [-0.3, 0.35], [0.45, 0.55], [0, 0]]) { ctx.beginPath(); ctx.arc(dx * r, dy * r, r * 0.15, 0, TAU); ctx.fill(); } }
  ctx.restore(); ctx.restore();
}

/* Butterflies for Easter */
class Butterfly {
  constructor(fx, kind) {
    this.fx = fx; this.kind = kind; const s = fx.s;
    this.x = Math.random() < 0.5 ? -30 : fx.W + 30; this.y = rand(0.2, 0.6) * fx.H;
    this.tx = rand(0.2, 0.8) * fx.W; this.ty = rand(0.15, 0.6) * fx.H;
    this.vx = 0; this.vy = 0; this.ph = rand(0, TAU); this.state = 'fly'; this.timer = rand(5, 12); this.perch = null;
    this.size = rand(9, 13) * s; this.open = 1;
  }
  update(dt, t) {
    const fx = this.fx, s = fx.s;
    if (this.state === 'perch') {
      const p = this.perch;
      if (!p.cs.alive) { this.state = 'fly'; fx.release(this); return; }
      this.x = p.cs.r.left + p.ox; this.y = fx.surfaceY(p.cs, this.x) - 2 * s;
      this.open = 0.5 + 0.5 * Math.sin(t * 1.4 + this.ph);
      this.timer -= dt;
      if (this.timer <= 0) { this.state = 'fly'; fx.release(this); this.timer = rand(6, 14); this.ty = this.y - rand(60, 140) * s; this.tx = this.x + rand(-200, 200) * s; }
      return;
    }
    this.timer -= dt;
    if (Math.hypot(this.tx - this.x, this.ty - this.y) < 30 * s || Math.random() < dt * 0.15) {
      this.tx = clamp(this.x + rand(-260, 260) * s, 20, fx.W - 20); this.ty = clamp(this.y + rand(-140, 140) * s, 40 * s, fx.H * 0.8);
    }
    if (this.timer <= 0 && !this.perch && fx.eff.bird_perch !== false) {
      const spot = fx.findPerch(26 * s);
      if (spot) { this.perch = spot; fx.occupy(spot.cs, spot.ox - 8 * s, spot.ox + 8 * s, this); this.state = 'go'; }
      this.timer = rand(6, 14);
    }
    if (this.state === 'go' && this.perch) {
      const p = this.perch;
      if (!p.cs.alive) { this.state = 'fly'; this.perch = null; fx.release(this); }
      else {
        this.tx = p.cs.r.left + p.ox; this.ty = fx.surfaceY(p.cs, this.tx) - 2 * s;
        if (Math.hypot(this.tx - this.x, this.ty - this.y) < 4 * s) { this.state = 'perch'; this.timer = rand(4, 12); return; }
      }
    }
    const dx = this.tx - this.x, dy = this.ty - this.y, d = Math.hypot(dx, dy) || 1, sp = 55 * s;
    this.vx += ((dx / d) * sp - this.vx) * dt * 2;
    this.vy += ((dy / d) * sp - this.vy) * dt * 2 + Math.sin(t * 9 + this.ph) * 140 * s * dt;
    this.x += (this.vx + fx.wind * 0.3) * dt; this.y += this.vy * dt;
    if (this.state !== 'go' && this.perch) { this.perch = null; }
    this.open = Math.abs(Math.sin(t * 13 + this.ph));
  }
  draw(ctx) {
    const s = this.size, k = this.kind;
    ctx.save(); ctx.translate(this.x, this.y);
    const ang = this.state === 'perch' ? 0 : clamp(this.vx * 0.004, -0.5, 0.5);
    ctx.rotate(ang);
    const o = 0.15 + 0.85 * this.open;
    for (const d of [-1, 1]) {
      ctx.save(); ctx.scale(d * o, 1);
      ctx.fillStyle = k.fore; ctx.beginPath(); ctx.moveTo(0, -s * 0.1); ctx.quadraticCurveTo(s * 0.9, -s * 1.1, s * 1.15, -s * 0.45); ctx.quadraticCurveTo(s * 0.9, s * 0.05, 0, s * 0.05); ctx.fill();
      ctx.fillStyle = k.hind; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 0.95, s * 0.2, s * 0.7, s * 0.8); ctx.quadraticCurveTo(s * 0.25, s * 0.85, 0, s * 0.2); ctx.fill();
      ctx.strokeStyle = k.edge; ctx.lineWidth = s * 0.12;
      ctx.beginPath(); ctx.moveTo(s * 0.45, -s * 0.85); ctx.quadraticCurveTo(s * 1.0, -s * 1.0, s * 1.15, -s * 0.45); ctx.stroke();
      if (k.dots) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 0.95, -s * 0.62, s * 0.07, 0, TAU); ctx.arc(s * 0.78, -s * 0.8, s * 0.06, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    ctx.fillStyle = '#2b2622'; ctx.beginPath(); ctx.ellipse(0, s * 0.1, s * 0.09, s * 0.5, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2b2622'; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.35); ctx.quadraticCurveTo(-s * 0.15, -s * 0.7, -s * 0.28, -s * 0.85); ctx.moveTo(0, -s * 0.35); ctx.quadraticCurveTo(s * 0.15, -s * 0.7, s * 0.28, -s * 0.85); ctx.stroke();
    ctx.restore();
  }
}
const BUTTERFLY_KINDS = [
  { fore: '#f08a24', hind: '#f5a04a', edge: '#2a1d14', dots: true },   // plain tiger
  { fore: '#7fb7e8', hind: '#a9d1f2', edge: '#1d2836', dots: true },   // blue tiger
  { fore: '#f6dc4c', hind: '#f9e77d', edge: '#4a3b12', dots: false },  // grass yellow
];

/* Kite for Independence Day */
function drawKite(ctx, k, x, y, t, s, H) {
  const z = k.z * s;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 0.8 * s;
  ctx.beginPath(); ctx.moveTo(x, y + z); ctx.quadraticCurveTo(x + k.sd * 60 * s, y + (H - y) * 0.55, x + k.sd * 140 * s, H + 10); ctx.stroke();
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.8 + k.ph) * 0.16 + k.dip * 0.6);
  const path = () => { ctx.beginPath(); ctx.moveTo(0, -z); ctx.lineTo(z * 0.78, 0); ctx.lineTo(0, z); ctx.lineTo(-z * 0.78, 0); ctx.closePath(); };
  path();
  if (k.tri) {
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#FF9933'; ctx.fillRect(-z, -z, 2 * z, (2 * z) / 3);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-z, -z / 3, 2 * z, (2 * z) / 3);
    ctx.fillStyle = '#138808'; ctx.fillRect(-z, z / 3, 2 * z, (2 * z) / 3);
    ctx.restore();
    chakra(ctx, 0, 0, z * 0.13, 0);
  } else {
    ctx.fillStyle = k.c1; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = k.c2; ctx.beginPath(); ctx.moveTo(0, -z); ctx.lineTo(z, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.strokeStyle = 'rgba(60,40,20,0.55)'; ctx.lineWidth = 0.9 * s;
  ctx.beginPath(); ctx.moveTo(0, -z); ctx.lineTo(0, z); ctx.moveTo(-z * 0.78, 0); ctx.quadraticCurveTo(0, -z * 0.35, z * 0.78, 0); ctx.stroke();
  ctx.fillStyle = k.tri ? '#138808' : k.c2;
  ctx.beginPath(); ctx.moveTo(0, z * 0.92); ctx.lineTo(z * 0.22, z * 1.25); ctx.lineTo(-z * 0.22, z * 1.25); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function balloonBunch(ctx, fx, ax, ay, t, cols, n, ph, k) {
  const s = fx.s * (k || 1);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.32 + Math.sin(t * 0.9 + ph + i) * 0.05 + fx.wind * 0.0015;
    const L = (62 + (i % 2) * 14 + i * 3) * s;
    const bx = ax + Math.cos(a) * L, by = ay + Math.sin(a) * L + Math.sin(t * 1.3 + i + ph) * 2 * s;
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.9 * s;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(ax + (bx - ax) * 0.3 + 6 * s, ay + (by - ay) * 0.6, bx, by + 13 * s); ctx.stroke();
    drawBalloon(ctx, bx, by, 12 * s, cols[i % cols.length], s);
  }
  ctx.fillStyle = '#e0e0e0'; ctx.beginPath(); ctx.arc(ax, ay, 1.8 * s, 0, TAU); ctx.fill();
}

const AVATARS = new Map();
function avatarFor(hass, entity) {
  const st = entity && hass && hass.states[entity];
  const url = st && st.attributes.entity_picture;
  if (!url) return null;
  let rec = AVATARS.get(url);
  if (!rec) { const img = new Image(); rec = { img, ok: false }; img.onload = () => { rec.ok = true; }; img.src = url; AVATARS.set(url, rec); }
  return rec.ok ? rec.img : null;
}

const THEMES = {
  christmas: {
    init(fx, st) { st.snow = new Snow(fx); },
    decorate(fx, st, cs, i) {
      st.snow.ensure(cs);
      if (i < 2 && cs.exposedBottom && cs.r.bottom < fx.H - 30 * fx.s) st.snow.makeIcicles(cs);
    },
    update(fx, st, dt, t) { st.snow.update(dt, t); },
    draw(fx, st, ctx, t) { fairyLights(ctx, fx, t); st.snow.drawCaps(ctx); st.snow.drawFlakes(ctx); },
  },

  newyear: {
    init(fx, st) {
      st.fw = new Fireworks(fx);
      st.conf = new Faller(fx, { count: clamp(30 * fx.k, 8, 80), colors: ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#f78c6b', '#c77dff', '#ffffff', '#ffd700'], size: [4.5, 8.5], speed: [30, 55], spin: 5, flutter: 22, settle: 0.7, rest: [6, 22], draw: DRAW.confetti });
    },
    update(fx, st, dt, t) { st.fw.update(dt, (fx.evening ? 1.5 : 4) / Math.max(0.3, fx.k), PAL.fireworks); st.conf.update(dt, t); },
    draw(fx, st, ctx) { st.fw.draw(ctx); st.conf.draw(ctx); },
    fireworksNow(fx) { return fx.evening; },
  },

  pongal: {
    init(fx, st) {
      st.pet = new Faller(fx, { count: clamp(14 * fx.k, 4, 40), colors: ['#ffffff', '#fffaf0', '#fff3d6'], size: [3.5, 6], speed: [20, 36], spin: 3, flutter: 16, settle: 0.6, rest: [8, 25], draw: DRAW.jasmine });
      st.froth = []; st.steam = []; st.spill = 0; st.k0 = fx.t;
    },
    _geo(fx, st) {
      const T = ensureTall(fx, st, 'pg', 140, 130, 0.62);
      if (!T) return null;
      const k = T.scale, s = fx.s, x = T.cs.r.left + T.ox;
      const ps = s * k * 0.95, px = x + 14 * s * k, base = fx.cardTopY(T.cs, px);
      return { T, k, x, ps, px, base, cy: base - 30 * ps, rx: 34 * ps, ry: 30 * ps };
    },
    update(fx, st, dt, t) {
      st.pet.update(dt, t);
      const g = this._geo(fx, st);
      if (!g) return;
      const s = fx.s, { ps, px, base, cy, rx, ry } = g;
      st.spill -= dt;
      if (st.spill <= 0) {
        const left = Math.random() < 0.5;
        st.froth.push({ a: left ? Math.PI * 0.64 : Math.PI * 0.36, side: left ? -1 : 1, v: rand(0.35, 0.7), life: 0, r: rand(2.2, 3.4) * ps });
        st.spill = rand(0.4, 1.0) / Math.max(0.5, fx.k);
      }
      for (let i = st.froth.length - 1; i >= 0; i--) {
        const f = st.froth[i];
        f.life += dt;
        // froth runs down the outside of the pot from the shoulder towards the base
        if (f.side < 0) f.a = Math.min(f.a + f.v * dt, Math.PI * 1.42);
        else f.a = Math.max(f.a - f.v * dt, -Math.PI * 0.42);
        f.x = px + Math.cos(f.a) * rx * 1.03; f.y = cy - Math.sin(f.a) * ry * 1.03;
        if (f.life > 5) st.froth.splice(i, 1);
      }
      if (Math.random() < dt * 3 * Math.max(0.5, fx.k)) st.steam.push({ x: px + rand(-10, 10) * ps, y: base - 72 * ps, r: 4 * ps, a: 0.32 });
      for (let i = st.steam.length - 1; i >= 0; i--) {
        const p2 = st.steam[i];
        p2.y -= 18 * s * dt; p2.x += (Math.sin(t + p2.y * 0.05) * 6 * s + fx.wind * 0.4) * dt; p2.r += 6 * s * dt; p2.a -= 0.11 * dt;
        if (p2.a <= 0) st.steam.splice(i, 1);
      }
    },
    draw(fx, st, ctx, t) {
      const s = fx.s;
      // Surya in the top-left corner
      ctx.save(); ctx.translate(6 * s, 6 * s); ctx.rotate(t * 0.08);
      ctx.strokeStyle = 'rgba(255,193,7,0.38)'; ctx.lineWidth = 2.2 * s;
      for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.beginPath(); ctx.moveTo(44 * s, 0); ctx.lineTo(64 * s, 0); ctx.stroke(); }
      ctx.restore();
      drawGlow(ctx, 6 * s, 6 * s, 90 * s, '255,193,7', 0.45);
      ctx.fillStyle = 'rgba(255,183,0,0.9)'; ctx.beginPath(); ctx.arc(6 * s, 6 * s, 34 * s, 0, TAU); ctx.fill();
      mangoToran(ctx, fx, t);
      this._kolam(fx, st, ctx, t);
      const g = this._geo(fx, st);
      if (g) {
        // two sugarcane stalks propped up behind the pot
        const L = 132 * s * g.k, by = fx.cardTopY(g.T.cs, g.x) + 0.5;
        this._cane(ctx, g.x - 22 * s * g.k, by, L, 0.16 + Math.sin(t * 0.7) * 0.006, t, s * g.k, fx);
        this._cane(ctx, g.x - 30 * s * g.k, by, L * 0.94, 0.27 + Math.sin(t * 0.7 + 1) * 0.006, t + 1, s * g.k, fx);
        this._pot(st, ctx, g, t);
      }
      st.pet.draw(ctx);
    },
    _cane(ctx, x, y, L, lean, t, s, fx) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.lineCap = 'round';
      const g = ctx.createLinearGradient(-4 * s, 0, 4 * s, 0);
      g.addColorStop(0, '#4a1f33'); g.addColorStop(0.5, '#7b3556'); g.addColorStop(1, '#4a1f33');
      ctx.strokeStyle = g; ctx.lineWidth = 7 * s;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -L); ctx.stroke();
      ctx.strokeStyle = '#c9a77c'; ctx.lineWidth = 1.6 * s;
      const segs = Math.max(3, Math.round(L / (24 * s)));
      for (let k = 1; k < segs; k++) { const yy = -(k * L) / segs; ctx.beginPath(); ctx.moveTo(-3.6 * s, yy); ctx.lineTo(3.6 * s, yy); ctx.stroke(); }
      ctx.strokeStyle = '#6aa84f'; ctx.lineWidth = 2.4 * s;
      for (let k = 0; k < 5; k++) {
        const a = (k % 2 ? 1 : -1) * (0.5 + k * 0.17) + Math.sin(t * 1.1 + k) * 0.06 + fx.wind * 0.003;
        ctx.beginPath(); ctx.moveTo(0, -L); ctx.quadraticCurveTo(Math.sin(a) * 26 * s, -L - 30 * s, Math.sin(a) * 52 * s, -L - 8 * s + k * 7 * s); ctx.stroke();
      }
      ctx.restore();
    },
    _pot(st, ctx, g, t) {
      const { ps, px: x, cy, rx, ry } = g;
      const gr = ctx.createRadialGradient(x - rx * 0.4, cy - ry * 0.4, rx * 0.1, x, cy, rx * 1.15);
      gr.addColorStop(0, '#d9773f'); gr.addColorStop(0.6, '#a9471d'); gr.addColorStop(1, '#6e2b10');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(x, cy, rx, ry, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#8c3a17'; ctx.beginPath(); ctx.moveTo(x - 17 * ps, cy - ry * 0.85); ctx.lineTo(x + 17 * ps, cy - ry * 0.85); ctx.lineTo(x + 20 * ps, cy - ry - 10 * ps); ctx.lineTo(x - 20 * ps, cy - ry - 10 * ps); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c4622e'; ctx.beginPath(); ctx.ellipse(x, cy - ry - 10 * ps, 22 * ps, 5 * ps, 0, 0, TAU); ctx.fill();
      // kolam band, turmeric and kumkum dots
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.4 * ps;
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI, xx = x + Math.cos(a) * rx * 0.97, yy = cy - 2 * ps + (i % 2 ? 4 : -4) * ps; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.stroke();
      for (let i = 1; i < 6; i++) {
        const a = Math.PI + (i / 6) * Math.PI, xx = x + Math.cos(a) * rx * 0.9;
        ctx.fillStyle = i % 2 ? '#ffd600' : '#d50000'; ctx.beginPath(); ctx.arc(xx, cy + 9 * ps, 2 * ps, 0, TAU); ctx.fill();
      }
      // turmeric plant tied round the neck
      ctx.fillStyle = '#4d8b31';
      for (const d of [-1, 1]) {
        ctx.save(); ctx.translate(x + d * 16 * ps, cy - ry - 2 * ps); ctx.rotate(d * (0.55 + Math.sin(t * 1.2 + d) * 0.04));
        ctx.beginPath(); ctx.ellipse(0, -14 * ps, 5 * ps, 16 * ps, 0, 0, TAU); ctx.fill(); ctx.restore();
      }
      // froth boiling over
      ctx.fillStyle = 'rgba(255,252,240,0.97)';
      for (let i = 0; i < 9; i++) {
        const fx2 = x - 19 * ps + i * 4.8 * ps, fr = 4.4 * ps + 1.6 * ps * Math.sin(t * 3 + i * 1.3);
        ctx.beginPath(); ctx.arc(fx2, cy - ry - 13 * ps - Math.abs(Math.sin(t * 2 + i)) * 2.5 * ps, fr, 0, TAU); ctx.fill();
      }
      for (const f of st.froth) { if (f.x == null) continue; ctx.globalAlpha = clamp(1 - f.life / 5, 0, 1); ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
      for (const p2 of st.steam) { ctx.fillStyle = 'rgba(255,255,255,' + p2.a + ')'; ctx.beginPath(); ctx.arc(p2.x, p2.y, p2.r, 0, TAU); ctx.fill(); }
    },
    _kolam(fx, st, ctx, t) {
      const s = fx.s, cx = fx.W - 96 * s, cy = fx.H - 84 * s, g = 17 * s;
      const cyc = 18, ph = ((t - st.k0) % cyc) / cyc, variant = Math.floor((t - st.k0) / cyc) % 3;
      const alpha = ph > 0.88 ? (1 - ph) / 0.12 : 1;
      ctx.save(); ctx.globalAlpha = 0.62 * alpha;
      ctx.fillStyle = '#ffffff';
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { if (Math.abs(i) + Math.abs(j) > 3) continue; ctx.beginPath(); ctx.arc(cx + i * g, cy + j * g, 1.7 * s, 0, TAU); ctx.fill(); }
      const prog = clamp(ph / 0.6, 0, 1), N = 360, m = Math.floor(N * prog);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5 * s; ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let k = 0; k <= m; k++) {
        const u = (TAU * k) / N;
        let x, y;
        if (variant === 0) { x = cx + 2.6 * g * Math.sin(3 * u + Math.PI / 2); y = cy + 2.6 * g * Math.sin(2 * u); }
        else if (variant === 1) { const rr = 2.7 * g * Math.cos(4 * u); x = cx + rr * Math.cos(u); y = cy + rr * Math.sin(u); }
        else { const rr = 1.5 * g + 1.15 * g * Math.cos(6 * u); x = cx + rr * Math.cos(u); y = cy + rr * Math.sin(u); }
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    },
  },

  republic: {
    init(fx, st) { st.pet = new Faller(fx, { count: clamp(40 * fx.k, 10, 100), colors: PAL.tricolour, size: [4, 7], speed: [26, 46], spin: 3, flutter: 18, settle: 0.6, rest: [8, 24], draw: DRAW.petal }); },
    update(fx, st, dt, t) { st.pet.update(dt, t); },
    draw(fx, st, ctx, t) {
      const s = fx.s;
      pennantBunting(ctx, fx, t, PAL.tricolour);
      chakra(ctx, fx.W / 2, 34 * s, 11 * s, t);
      const T = ensureTall(fx, st, 'flag', 66, 48, 'right');
      if (T) { const x = T.cs.r.left + T.ox + 20 * s * T.scale; wavingFlag(ctx, x, fx.cardTopY(T.cs, x), 40 * s * T.scale, 26 * s * T.scale, t, s * T.scale); }
      st.pet.draw(ctx);
    },
  },

  valentine: {
    init(fx, st) {
      st.hearts = new Riser(fx, { rate: 0.9 * fx.k, size: [12, 28], speed: [22, 44], colors: ['#ff4d6d', '#ff758f', '#c9184a', '#ff8fa3', '#ffb3c1'], draw: (ctx, p) => { ctx.fillStyle = p.col; drawHeart(ctx, p.x, p.y - p.sz * 0.5, p.sz); } });
      st.pet = new Faller(fx, { count: clamp(16 * fx.k, 4, 45), colors: ['#9d0208', '#c1121f', '#d00000', '#e5383b', '#a4133c'], size: [5.5, 9], speed: [22, 40], spin: 2.5, flutter: 18, settle: 0.65, rest: [10, 28], draw: DRAW.rose });
    },
    update(fx, st, dt, t) { st.hearts.update(dt, t); st.pet.update(dt, t); },
    draw(fx, st, ctx, t) {
      const s = fx.s;
      st.hearts.draw(ctx);
      const T = ensureTall(fx, st, 'hb', 96, 50, 'left');
      if (T) {
        const k = T.scale, ax = T.cs.r.left + T.ox - 14 * s * k, ay = fx.cardTopY(T.cs, ax);
        [['#e5383b', -0.22, 76], ['#ff758f', 0.24, 62]].forEach(([c, a, L], i) => {
          const ang = -Math.PI / 2 + a + Math.sin(t * 0.9 + i) * 0.06 + fx.wind * 0.0015;
          const bx = ax + Math.cos(ang) * L * s * k, by = ay + Math.sin(ang) * L * s * k;
          ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.9 * s;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(ax + 5 * s, (ay + by) / 2, bx, by + 6 * s * k); ctx.stroke();
          ctx.fillStyle = c; drawHeart(ctx, bx, by - 15 * s * k, 30 * s * k);
          ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(bx - 7 * s * k, by - 8 * s * k, 2.6 * s * k, 4.4 * s * k, -0.5, 0, TAU); ctx.fill();
        });
      }
      st.pet.draw(ctx);
    },
  },

  goodfriday: {
    init(fx, st) { st.pet = new Faller(fx, { count: clamp(10 * fx.k, 3, 26), colors: ['#f7f5f0', '#ece8df', '#fffdf7'], size: [5, 8], speed: [11, 20], spin: 1.2, flutter: 12, settle: 0.6, rest: [16, 40], draw: DRAW.petal }); },
    update(fx, st, dt, t) { st.pet.update(dt, t); },
    draw(fx, st, ctx, t) {
      const T = ensureTall(fx, st, 'cd', 72, 34, 'left');
      if (T) { const x = T.cs.r.left + T.ox; candle(ctx, x, fx.cardTopY(T.cs, x), fx.s * T.scale, t); }
      st.pet.draw(ctx);
    },
  },

  easter: {
    init(fx, st) {
      st.pet = new Faller(fx, { count: clamp(12 * fx.k, 3, 34), colors: ['#fbcfe8', '#fde68a', '#bbf7d0', '#ddd6fe', '#bfdbfe'], size: [4, 6.5], speed: [18, 32], spin: 2.5, flutter: 16, settle: 0.6, rest: [8, 24], draw: DRAW.petal });
      st.bf = [];
      const n = Math.round(clamp(2 + fx.k, 2, 5));
      for (let i = 0; i < n; i++) st.bf.push(new Butterfly(fx, BUTTERFLY_KINDS[i % BUTTERFLY_KINDS.length]));
    },
    decorate(fx, st, cs, i) {
      if (i > 1) return;
      const s = fx.s, rng = mulberry32(cs.seed ^ 0xeaa5);
      const len = cs.r.width * (0.3 + rng() * 0.22), m = Math.max(cs.rad, 10 * s) + 6 * s;
      const ox = m + rng() * Math.max(1, cs.r.width - len - 2 * m);
      const blades = [];
      for (let x = 0; x < len; x += 3.2 * s) blades.push({ x, h: (6 + rng() * 9) * s, c: rng() < 0.5 ? '#4f8a2b' : '#6aa84f', ph: rng() * TAU });
      const eggs = [], cols = ['#f9a8d4', '#93c5fd', '#fde047', '#86efac', '#c4b5fd', '#fdba74'];
      const ne = clamp(Math.round(len / (42 * s)), 2, 5);
      for (let k = 0; k < ne; k++) eggs.push({ x: (len * (k + 0.5)) / ne + (rng() - 0.5) * 10 * s, r: (7 + rng() * 2.5) * s, col: cols[(k + i * 2) % cols.length], pat: k % 3, wob: k === 1 });
      cs.d.grass = { ox, len, blades, eggs };
      fx.occupy(cs, ox, ox + len, 'grass');
    },
    update(fx, st, dt, t) { st.pet.update(dt, t); st.bf.forEach((b) => b.update(dt, t)); },
    draw(fx, st, ctx, t) {
      const s = fx.s;
      for (const cs of fx.decorated) {
        const g = cs.d.grass;
        if (!g) continue;
        const x0 = cs.r.left + g.ox, y = cs.r.top + 0.5;
        ctx.lineCap = 'round'; ctx.lineWidth = 1.7 * s;
        for (let k = 0; k < g.blades.length; k += 2) { const b = g.blades[k]; ctx.strokeStyle = b.c; ctx.beginPath(); ctx.moveTo(x0 + b.x, y); ctx.quadraticCurveTo(x0 + b.x + 1 * s, y - b.h * 0.6, x0 + b.x + 2.5 * s + Math.sin(t * 1.6 + b.ph) * 1.6 * s + fx.wind * 0.02, y - b.h); ctx.stroke(); }
        for (const e of g.eggs) egg(ctx, x0 + e.x, y + 1 * s, e.r, e.col, e.pat, e.wob ? Math.sin(t * 6) * Math.max(0, Math.sin(t * 0.6)) * 0.22 : 0, s);
        for (let k = 1; k < g.blades.length; k += 2) { const b = g.blades[k]; ctx.strokeStyle = b.c; ctx.beginPath(); ctx.moveTo(x0 + b.x, y); ctx.quadraticCurveTo(x0 + b.x + 1 * s, y - b.h * 0.5, x0 + b.x + 2 * s + Math.sin(t * 1.6 + b.ph) * 1.6 * s + fx.wind * 0.02, y - b.h * 0.8); ctx.stroke(); }
      }
      st.pet.draw(ctx);
      st.bf.forEach((b) => b.draw(ctx));
    },
  },

  independence: {
    init(fx, st) {
      const n = Math.round(clamp(2 + fx.k * 1.3, 2, 6));
      const others = [['#e63946', '#ffd166'], ['#3a86ff', '#ffffff'], ['#ff006e', '#ffbe0b'], ['#8338ec', '#ffffff'], ['#fb5607', '#2ec4b6']];
      st.kites = [];
      for (let i = 0; i < n; i++) st.kites.push({ ax: (i + 0.5) / n + rand(-0.06, 0.06), ay: rand(0.12, 0.34), z: rand(18, 26), ph: rand(0, TAU), sd: Math.random() < 0.5 ? -1 : 1, tri: i === 0, c1: others[i % others.length][0], c2: others[i % others.length][1], dip: 0, dipT: rand(8, 25) });
      st.bal = new Riser(fx, { rate: 0.45 * fx.k, size: [11, 15], speed: [26, 42], colors: PAL.tricolour, draw: (ctx, p, f) => { ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 0.8 * f.s; ctx.beginPath(); ctx.moveTo(p.x, p.y + p.sz * 1.1); ctx.quadraticCurveTo(p.x + 4 * f.s, p.y + p.sz * 2, p.x, p.y + p.sz * 3); ctx.stroke(); drawBalloon(ctx, p.x, p.y, p.sz, p.col, f.s); } });
      st.pet = new Faller(fx, { count: clamp(18 * fx.k, 5, 50), colors: PAL.tricolour, size: [4, 7], speed: [24, 44], spin: 3, flutter: 18, settle: 0.6, rest: [8, 22], draw: DRAW.petal });
    },
    update(fx, st, dt, t) {
      for (const k of st.kites) {
        k.dipT -= dt;
        if (k.dipT <= 0) { k.dipT = rand(10, 30); k.dipV = 1; }
        if (k.dipV) { k.dip += dt * 2.2; if (k.dip > 1) k.dipV = 0; } else k.dip = Math.max(0, k.dip - dt * 0.6);
      }
      st.bal.update(dt, t); st.pet.update(dt, t);
    },
    draw(fx, st, ctx, t) {
      const s = fx.s;
      for (const k of st.kites) {
        const x = k.ax * fx.W + Math.sin(t * 0.21 + k.ph) * 40 * s + fx.wind * 0.6;
        const y = k.ay * fx.H + Math.sin(t * 0.33 + k.ph) * 14 * s + Math.sin(k.dip * Math.PI) * 60 * s;
        drawKite(ctx, k, x, y, t, s, fx.H);
      }
      st.bal.draw(ctx);
      const T = ensureTall(fx, st, 'bunch', 100, 70, 'right');
      if (T) { const ax = T.cs.r.left + T.ox + 18 * s * T.scale; balloonBunch(ctx, fx, ax, fx.cardTopY(T.cs, ax), t, PAL.tricolour, 3, T.cs.seed % 7, T.scale); }
      st.pet.draw(ctx);
    },
  },

  dussehra: {
    init(fx, st) { st.pet = new Faller(fx, { count: clamp(28 * fx.k, 8, 80), colors: PAL.marigold, size: [4, 6.5], speed: [24, 42], spin: 3, flutter: 18, settle: 0.65, rest: [8, 24], draw: DRAW.marigold }); st.emb = []; },
    decorate(fx, st, cs, i) { if (i < 2) cs.d.garland = { sag: clamp(cs.r.height * 0.12, 8 * fx.s, 18 * fx.s) }; },
    update(fx, st, dt, t) {
      st.pet.update(dt, t);
      const s = fx.s;
      if (fx.evening && Math.random() < dt * 22 * fx.k) st.emb.push({ x: fx.W * 0.5 + rand(-0.3, 0.3) * fx.W, y: fx.H + 4, vy: rand(40, 95) * s, vx: rand(-10, 10) * s, l: rand(1.6, 3.4), ph: rand(0, TAU) });
      for (let i = st.emb.length - 1; i >= 0; i--) { const e = st.emb[i]; e.y -= e.vy * dt; e.x += (e.vx + Math.sin(t * 4 + e.ph) * 9 * s + fx.wind * 0.3) * dt; e.l -= dt; if (e.l <= 0) st.emb.splice(i, 1); }
    },
    draw(fx, st, ctx, t) {
      const s = fx.s;
      marigoldToran(ctx, fx, t);
      for (const cs of fx.decorated) {
        const g = cs.d.garland;
        if (!g) continue;
        const m = Math.max(cs.rad, 8 * s) + 2 * s, ax = cs.r.left + m, bx = cs.r.right - m, sw = Math.sin(t * 0.8 + cs.seed) * 1.5 * s;
        drapeBetween(ax, cs.r.top + 1, bx, cs.r.top + 1, g.sag + sw, 8.5 * s, (x, y, j, n) => {
          ctx.fillStyle = j % 2 ? '#ffb300' : '#f57c00'; ctx.beginPath(); ctx.arc(x, y, 4.4 * s, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(150,55,0,0.28)'; ctx.beginPath(); ctx.arc(x + 1.1 * s, y + 1.2 * s, 2.2 * s, 0, TAU); ctx.fill();
          if (j > 0 && j < n && j % 7 === 0) { ctx.fillStyle = '#2e7d32'; ctx.beginPath(); ctx.ellipse(x, y + 8 * s, 2.8 * s, 6 * s, 0, 0, TAU); ctx.fill(); }
        });
        for (const ex of [ax, bx]) { ctx.fillStyle = '#d50000'; ctx.beginPath(); ctx.arc(ex, cs.r.top + 2 * s, 4.6 * s, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffb300'; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.moveTo(ex, cs.r.top + 6 * s); ctx.lineTo(ex, cs.r.top + 16 * s); ctx.stroke(); }
      }
      st.pet.draw(ctx);
      if (st.emb.length) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < st.emb.length; i++) { const e = st.emb[i], a = clamp(e.l / 1.6, 0, 1) * (0.6 + 0.4 * Math.sin(t * 20 + i)); ctx.fillStyle = 'rgba(255,' + (120 + ((i * 37) % 90)) + ',40,' + a + ')'; ctx.beginPath(); ctx.arc(e.x, e.y, 1.6 * s, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
    },
  },

  diwali: {
    init(fx, st) { st.fw = new Fireworks(fx); st.sp = []; st.r0 = fx.t; },
    decorate(fx, st, cs) {
      const s = fx.s, n = clamp(Math.floor(cs.r.width / (130 * s)), 1, 6), m = Math.max(cs.rad, 10 * s) + 22 * s;
      cs.d.diyas = [];
      for (let i = 0; i < n; i++) {
        const ox = n === 1 ? cs.r.width * 0.5 : m + ((cs.r.width - 2 * m) * i) / (n - 1);
        cs.d.diyas.push({ ox, ph: rand(0, TAU) });
        fx.occupy(cs, ox - 16 * s, ox + 18 * s, 'diya');
      }
    },
    update(fx, st, dt, t) {
      st.fw.update(dt, fx.evening ? 3.2 / Math.max(0.3, fx.k) : 0, PAL.diwali);
      if (Math.random() < dt * 5 * fx.k) st.sp.push({ x: rand(0, fx.W), y: rand(0, fx.H * 0.75), l: 1.2 });
      for (let i = st.sp.length - 1; i >= 0; i--) { st.sp[i].l -= dt; if (st.sp[i].l <= 0) st.sp.splice(i, 1); }
    },
    draw(fx, st, ctx, t) {
      const s = fx.s, W = fx.W;
      const lx = W > 1300 * s ? [0.05, 0.5, 0.95] : [0.06, 0.94];
      lx.forEach((p, i) => lantern(ctx, p * W, (30 + (i % 2) * 18) * s, t, ['#d62828', '#f77f00', '#c9184a'][i % 3], s, i * 1.7));
      this._rangoli(fx, st, ctx, t);
      for (const cs of fx.decorated) if (cs.d.diyas) for (const d of cs.d.diyas) { const x = cs.r.left + d.ox; diya(ctx, x, fx.cardTopY(cs, x) + 0.5, s, t, d.ph); }
      for (const p of st.sp) {
        const k = Math.sin((Math.PI * p.l) / 1.2), r = 4.5 * k * s;
        ctx.strokeStyle = 'rgba(255,223,140,' + k + ')'; ctx.lineWidth = 1 * s;
        ctx.beginPath(); ctx.moveTo(p.x - r, p.y); ctx.lineTo(p.x + r, p.y); ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x, p.y + r); ctx.stroke();
      }
      st.fw.draw(ctx);
    },
    _rangoli(fx, st, ctx, t) {
      const s = fx.s, cx = 92 * s, cy = fx.H - 92 * s;
      const prog = clamp((t - st.r0) / 10, 0, 1);
      const rings = [[8, 16, '#e91e63'], [16, 30, '#ff9800'], [24, 46, '#ffeb3b'], [32, 62, '#4caf50'], [12, 74, '#2196f3']];
      ctx.save(); ctx.globalAlpha = 0.6;
      rings.forEach(([n, rr, col], ri) => {
        const pr = clamp(prog * rings.length - ri, 0, 1);
        if (pr <= 0) return;
        ctx.fillStyle = col;
        const m = Math.ceil(n * pr);
        for (let i = 0; i < m; i++) {
          const a = (TAU * i) / n + ri * 0.2;
          ctx.save(); ctx.translate(cx + Math.cos(a) * rr * s, cy + Math.sin(a) * rr * s); ctx.rotate(a);
          ctx.beginPath(); ctx.ellipse(0, 0, 7 * s, 3.4 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
      });
      ctx.globalAlpha = 0.7; ctx.fillStyle = '#fff59d'; ctx.beginPath(); ctx.arc(cx, cy, 6 * s * prog, 0, TAU); ctx.fill();
      ctx.restore();
    },
    fireworksNow(fx) { return fx.evening; },
  },

  birthday: {
    init(fx, st) {
      st.conf = new Faller(fx, { count: clamp(32 * fx.k, 8, 90), colors: PAL.party, size: [4.5, 8.5], speed: [28, 50], spin: 5, flutter: 22, settle: 0.7, rest: [8, 26], draw: DRAW.confetti });
      st.pop = rand(4, 10);
    },
    decorate(fx, st, cs, i) {
      if (i > 2) return;
      const s = fx.s, m = Math.max(cs.rad, 10 * s), rng = mulberry32(cs.seed ^ 0xb1d);
      cs.d.streamers = [0, 1, 2].map((k) => ({ ox: m + 8 * s + rng() * Math.max(10, cs.r.width - 2 * m - 16 * s), len: (22 + rng() * 26) * s, col: PAL.party[(k + i * 2) % PAL.party.length], ph: rng() * TAU }));
    },
    update(fx, st, dt, t) {
      st.conf.update(dt, t);
      st.pop -= dt;
      if (st.pop <= 0 && fx.decorated.length) {
        const cs = pick(fx.decorated), left = Math.random() < 0.5;
        const x = left ? cs.r.left + cs.rad * 0.4 : cs.r.right - cs.rad * 0.4;
        st.conf.burst(x, cs.r.top, Math.round(30 + 15 * fx.k), left ? 1 : -1);
        st.flash = { x, y: cs.r.top, a: 1 };
        st.pop = rand(16, 38) / Math.max(0.4, fx.k);
      }
      if (st.flash) { st.flash.a -= dt * 3; if (st.flash.a <= 0) st.flash = null; }
    },
    draw(fx, st, ctx, t) {
      const s = fx.s;
      pennantBunting(ctx, fx, t, PAL.party);
      for (const cs of fx.decorated) {
        if (!cs.d.streamers) continue;
        ctx.lineCap = 'round'; ctx.lineWidth = 2.6 * s;
        for (const sm of cs.d.streamers) {
          const x0 = cs.r.left + sm.ox;
          ctx.strokeStyle = sm.col; ctx.beginPath(); ctx.moveTo(x0, cs.r.top);
          for (let y = 0; y <= sm.len; y += 2 * s) ctx.lineTo(x0 + Math.sin(y * 0.28 / s + t * 2 + sm.ph) * 3.2 * s * (y / sm.len) + fx.wind * 0.02 * (y / sm.len), cs.r.top + y);
          ctx.stroke();
        }
      }
      const A = ensureTall(fx, st, 'b1', 104, 92, 'right');
      if (A) { const ax = A.cs.r.left + A.ox + 26 * s * A.scale; balloonBunch(ctx, fx, ax, fx.cardTopY(A.cs, ax), t, PAL.party, 5, 1, A.scale); }
      const B = ensureTall(fx, st, 'b2', 92, 62, 'left', ['b1']);
      if (B) { const ax = B.cs.r.left + B.ox - 14 * s * B.scale; balloonBunch(ctx, fx, ax, fx.cardTopY(B.cs, ax), t, PAL.party.slice(2), 3, 3, B.scale); }
      if (st.flash) drawGlow(ctx, st.flash.x, st.flash.y, 40 * s, '255,230,160', st.flash.a * 0.6);
      st.conf.draw(ctx);
      this._banner(fx, ctx, t);
    },
    _banner(fx, ctx, t) {
      const s = fx.s, list = fx.birthdays;
      if (!list.length) return;
      const e = fx.eff, base = (e.birthday_text || DEFAULTS.birthday_text).trim();
      const names = list.map((b) => b.name).join(' & ');
      let text;
      if (list.length === 1 && list[0].age && /^happy birthday$/i.test(base)) text = 'Happy ' + ordinal(list[0].age) + ' Birthday, ' + names + '!';
      else text = base + ', ' + names + '!';
      const fs = Math.round(22 * s);
      const family = (getComputedStyle(document.body).fontFamily || 'Roboto, sans-serif');
      ctx.save();
      ctx.font = '600 ' + fs + 'px ' + family;
      const tw = ctx.measureText(text).width;
      const av = 32 * s, gap = 8 * s, nAv = Math.min(list.length, 3);
      const pad = 18 * s, w = tw + pad * 2 + nAv * (av + gap), h = 44 * s;
      const cx = fx.W / 2, y = 44 * s + Math.sin(t * 1.1) * 1.5 * s;
      ctx.translate(cx, y); ctx.rotate(Math.sin(t * 0.7) * 0.008);
      ctx.fillStyle = '#9d174d';
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * (w / 2 - 6 * s), 6 * s); ctx.lineTo(d * (w / 2 + 18 * s), 10 * s); ctx.lineTo(d * (w / 2 + 10 * s), h / 2 + 2 * s); ctx.lineTo(d * (w / 2 + 18 * s), h - 2 * s); ctx.lineTo(d * (w / 2 - 6 * s), h - 6 * s); ctx.closePath(); ctx.fill(); }
      const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
      g.addColorStop(0, '#ec4899'); g.addColorStop(1, '#8b5cf6');
      ctx.fillStyle = g;
      const r = h / 2;
      ctx.beginPath(); ctx.moveTo(-w / 2 + r, 0); ctx.lineTo(w / 2 - r, 0); ctx.arc(w / 2 - r, r, r, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-w / 2 + r, h); ctx.arc(-w / 2 + r, r, r, Math.PI / 2, -Math.PI / 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-w / 2 + r, 3 * s, w - 2 * r, 3 * s);
      let x = -w / 2 + pad;
      for (let i = 0; i < nAv; i++) {
        const b = list[i], img = avatarFor(fx.hass, b.entity), ay = h / 2;
        ctx.save(); ctx.beginPath(); ctx.arc(x + av / 2, ay, av / 2, 0, TAU); ctx.closePath();
        if (img) { ctx.clip(); ctx.drawImage(img, x, ay - av / 2, av, av); }
        else { ctx.fillStyle = PAL.party[i % PAL.party.length]; ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(av * 0.45) + 'px ' + family; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((b.name || '?').slice(0, 1).toUpperCase(), x + av / 2, ay + 1); }
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.arc(x + av / 2, ay, av / 2, 0, TAU); ctx.stroke();
        x += av + gap;
      }
      ctx.font = '600 ' + fs + 'px ' + family;
      ctx.fillStyle = '#ffffff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 4 * s;
      ctx.fillText(text, x, h / 2 + 1 * s);
      ctx.restore();
    },
  },
};
