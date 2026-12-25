/* ──────────────────────────────────────────────────────────────────────────
   Bird stories (optional): every so often one short scene plays out with the
   birds on the cards: a squabble, a nest that hatches, a cat on the prowl…
   A scene is a generator script that steers real birds plus a few props.
   Nothing runs between scenes; the next one is woken by the same idle timer
   as the birds.
   ────────────────────────────────────────────────────────────────────────── */

function* sWait(sec) { let t = 0; while (t < sec) t += (yield) || 0; }
function* sUntil(cond, max) { let t = 0; while (!cond()) { if (t >= max) return false; t += (yield) || 0; } return true; }
function* sTween(sec, f) { let t = 0; f(0); while (t < sec) { t += (yield) || 0; f(clamp(t / sec, 0, 1)); } }
function* sFor(sec, f) { let t = 0; while (t < sec) { const dt = (yield) || 0; t += dt; f(t, dt); } }
const near = (b, x, y, d) => Math.hypot(b.x - x, b.y - y) < d;

/* ── props ── */

class Feather {
  constructor(fx, x, y, col) {
    const s = fx.s;
    this.fx = fx; this.x = x; this.y = y; this.col = col;
    this.vx = rand(-45, 45) * s; this.vy = rand(-55, -15) * s;
    this.rot = rand(0, TAU); this.spin = rand(-3, 3); this.ph = rand(0, TAU); this.t = 0; this.z = rand(6, 9) * s; this.dead = false;
  }
  update(dt) {
    const s = this.fx.s;
    this.t += dt;
    this.vy = Math.min(this.vy + 60 * s * dt, 22 * s); this.vx *= 1 - dt * 1.5;
    this.x += (this.vx + Math.sin(this.t * 2.6 + this.ph) * 28 * s + this.fx.wind * 0.3) * dt; this.y += this.vy * dt;
    this.rot += (this.spin + Math.sin(this.t * 2.6 + this.ph) * 1.5) * dt;
    if (this.t > 6 || this.y > this.fx.H + 20) this.dead = true;
  }
  draw(ctx) {
    const z = this.z;
    ctx.save(); ctx.globalAlpha = clamp(6 - this.t, 0, 1);
    ctx.translate(this.x, this.y); ctx.rotate(this.rot);
    ctx.fillStyle = this.col;
    ctx.beginPath(); ctx.moveTo(-z, 0); ctx.quadraticCurveTo(-z * 0.2, -z * 0.42, z, -z * 0.05); ctx.quadraticCurveTo(-z * 0.1, z * 0.35, -z, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(0.6, z * 0.08);
    ctx.beginPath(); ctx.moveTo(-z * 1.15, 0.02 * z); ctx.lineTo(z * 0.9, -z * 0.04); ctx.stroke();
    ctx.restore();
  }
}

// little alarm-call marks in front of a bird's head
class Chip {
  constructor(fx, b) { this.fx = fx; this.b = b; this.t = 0; this.dead = false; }
  update(dt) { this.t += dt; if (this.t > 0.55 || this.b.state === 'gone') this.dead = true; }
  draw(ctx) {
    const b = this.b, H = b.sp.head, L = b.L, s = this.fx.s;
    const hx = b.front ? b.x : b.x + b.dir * L * ((H.x != null ? H.x : 0.26) + 0.2);
    const hy = b.front ? b.y - L * 0.85 : b.y + L * (H.y != null ? H.y : -0.13) - L * 0.04;
    const u = this.t / 0.55, a0 = b.dir > 0 ? 0 : Math.PI;
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,' + (Math.sin(Math.PI * u) * 0.8).toFixed(3) + ')'; ctx.lineWidth = 1.4 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(hx, hy, (5 + i * 5 + u * 6) * s, a0 - 0.55, a0 + 0.55); ctx.stroke(); }
    ctx.restore();
  }
}

class Moth {
  constructor(fx, cx, cy) { this.fx = fx; this.cx = cx; this.cy = cy; this.t = rand(0, 10); this.x = cx; this.y = cy; this.caught = false; this.esc = false; this.gone = 0; this.dead = false; }
  update(dt) {
    const s = this.fx.s, R = 55 * s;
    this.t += dt;
    if (this.caught) { this.gone += dt; if (this.gone > 0.6) this.dead = true; return; }
    if (this.esc) { this.cy -= 90 * s * dt; this.cx += 40 * s * dt; this.gone += dt * 0.45; if (this.gone > 1) this.dead = true; }
    this.x = this.cx + Math.sin(this.t * 1.7) * R + Math.sin(this.t * 5.3) * R * 0.22;
    this.y = this.cy + Math.sin(this.t * 2.3 + 1) * R * 0.6 + Math.sin(this.t * 7.1) * R * 0.15;
  }
  draw(ctx) {
    const s = this.fx.s, a = this.caught ? 1 - this.gone / 0.6 : this.esc ? 1 - this.gone : 1;
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    drawGlow(ctx, this.x, this.y, 16 * s, '255,240,200', 0.22);
    ctx.translate(this.x, this.y);
    if (this.caught) {
      ctx.fillStyle = '#f3ead2';
      for (let i = 0; i < 6; i++) { const r = this.gone * 30 * s, q = (i / 6) * TAU; ctx.beginPath(); ctx.arc(Math.cos(q) * r, Math.sin(q) * r, 1.1 * s, 0, TAU); ctx.fill(); }
    } else {
      const f = Math.abs(Math.sin(this.t * 38)), w = 5.5 * s;
      ctx.fillStyle = '#ece3c8';
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(d * w, -w * (0.3 + 0.9 * f)); ctx.lineTo(d * w * 0.8, w * 0.5); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = '#b8ab8a'; ctx.beginPath(); ctx.ellipse(0, 0, 1.2 * s, 3 * s, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
}

// a cup nest on a card's top edge: built twig by twig, then eggs, chicks and fledglings
class Nest {
  constructor(fx, cs, ox, L) {
    this.fx = fx; this.cs = cs; this.ox = ox; this.L = L;
    this.prog = 0; this.eggs = 0; this.hatchT = -1; this.chicks = []; this.beg = 0; this.alpha = 1; this.fade = false; this.dead = false; this.t = 0;
    this.twigs = Array.from({ length: 14 }, (_, i) => ({ a: rand(-0.4, 0.4), y: rand(0.05, 0.9), l: rand(0.5, 0.95), k: i }));
  }
  get x() { return this.cs.r.left + this.ox; }
  get y() { return this.fx.surfaceY(this.cs, this.x); }
  hatch() { this.hatchT = 0; }
  update(dt) {
    this.t += dt;
    if (this.hatchT >= 0) {
      this.hatchT += dt;
      for (let i = 0; i < this.eggs; i++) if (!this.chicks[i] && this.hatchT > 1.6 + i * 0.8) this.chicks[i] = { t: 0, fed: 0, gone: false };
    }
    for (const c of this.chicks) if (c) c.t += dt;
    if (this.fade) { this.alpha -= dt * 0.6; if (this.alpha <= 0) this.dead = true; }
    if (!this.cs.alive || !this.fx.cards.includes(this.cs)) this.dead = true;
  }
  _cup(ctx, w, h) {
    ctx.beginPath(); ctx.moveTo(-w, -h); ctx.quadraticCurveTo(-w * 0.95, 0, 0, 0.02 * this.L); ctx.quadraticCurveTo(w * 0.95, 0, w, -h);
    ctx.quadraticCurveTo(0, -h * 0.55, -w, -h); ctx.closePath();
  }
  drawBack(ctx) {
    if (this.prog <= 0) return;
    const L = this.L, w = L * 0.44 * (0.55 + 0.45 * this.prog), h = L * 0.24 * (0.5 + 0.5 * this.prog);
    ctx.save(); ctx.globalAlpha = this.alpha; ctx.translate(this.x, this.y);
    // far rim
    ctx.fillStyle = '#5c432b'; ctx.beginPath(); ctx.ellipse(0, -h, w, h * 0.32, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#3d2c1c'; ctx.beginPath(); ctx.ellipse(0, -h, w * 0.86, h * 0.22, 0, 0, TAU); ctx.fill();
    // eggs and chicks sit in the cup
    for (let i = 0; i < this.eggs; i++) {
      const ex = (i - (this.eggs - 1) / 2) * L * 0.14, c = this.chicks[i];
      if (c && c.gone) continue;
      if (c) this._chick(ctx, ex, -h, c, i);
      else {
        const wob = this.hatchT > 0.3 ? Math.sin(this.t * 22 + i * 2) * 0.25 * clamp((this.hatchT - 0.3 - i * 0.5) * 2, 0, 1) : 0;
        ctx.save(); ctx.translate(ex, -h - L * 0.02); ctx.rotate(wob);
        ctx.fillStyle = '#f3e4dc'; ctx.beginPath(); ctx.ellipse(0, -L * 0.03, L * 0.062, L * 0.08, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(140,60,52,0.75)';
        for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(Math.sin(k * 2.3 + i) * L * 0.035, -L * 0.07 + k * L * 0.016, L * 0.009, 0, TAU); ctx.fill(); }
        if (this.hatchT > 1.0 + i * 0.8) { ctx.strokeStyle = '#6b4d40'; ctx.lineWidth = L * 0.01; ctx.beginPath(); ctx.moveTo(-L * 0.055, -L * 0.05); for (let k = 0; k < 5; k++) ctx.lineTo(-L * 0.055 + k * L * 0.028, -L * 0.05 + (k % 2 ? -L * 0.018 : L * 0.012)); ctx.stroke(); }
        ctx.restore();
      }
    }
    ctx.restore();
  }
  _chick(ctx, ex, y0, c, i) {
    const L = this.L, pop = clamp(c.t / 0.35, 0, 1), beg = this.beg * (c.fed > 0 ? 0.3 : 1);
    const z = L * 0.085 * (0.7 + 0.3 * pop) * (this.grow || 1);
    const bob = Math.sin(this.t * 14 + i * 1.7) * L * 0.01 * (beg > 0.2 ? 1 : 0.3);
    const hy = y0 - L * 0.06 - beg * L * 0.08 + bob;
    ctx.save(); ctx.translate(ex, hy);
    // shell halves on the rim for a moment
    if (c.t < 1.5) { ctx.globalAlpha *= clamp(1.5 - c.t, 0, 1); ctx.fillStyle = '#f3e4dc'; ctx.beginPath(); ctx.ellipse(-L * 0.09, L * 0.06, L * 0.04, L * 0.025, -0.6, 0, Math.PI); ctx.fill(); ctx.globalAlpha = this.alpha; }
    // fluffy head
    ctx.fillStyle = '#8d8070'; ctx.beginPath(); ctx.arc(0, 0, z, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#a99c8a'; ctx.lineWidth = L * 0.008;
    for (let k = 0; k < 5; k++) { const q = -Math.PI * 0.85 + k * 0.4; ctx.beginPath(); ctx.moveTo(Math.cos(q) * z * 0.8, Math.sin(q) * z * 0.8); ctx.lineTo(Math.cos(q) * z * 1.25, Math.sin(q) * z * 1.25); ctx.stroke(); }
    // gape: wide yellow beak, open when begging
    const open = beg > 0.2 ? 0.35 + Math.abs(Math.sin(this.t * 16 + i)) * 0.4 : 0.05;
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath(); ctx.moveTo(-z * 0.5, -z * 0.15); ctx.lineTo(0, -z * (1.05 + open)); ctx.lineTo(z * 0.5, -z * 0.15); ctx.closePath(); ctx.fill();
    if (open > 0.1) { ctx.fillStyle = '#e8743b'; ctx.beginPath(); ctx.moveTo(-z * 0.3, -z * 0.25); ctx.lineTo(0, -z * (0.95 + open * 0.6)); ctx.lineTo(z * 0.3, -z * 0.25); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#1b1612'; ctx.beginPath(); ctx.arc(-z * 0.42, -z * 0.1, z * 0.13, 0, TAU); ctx.arc(z * 0.42, -z * 0.1, z * 0.13, 0, TAU); ctx.fill();
    ctx.restore();
  }
  drawFront(ctx) {
    if (this.prog <= 0) return;
    const L = this.L, w = L * 0.44 * (0.55 + 0.45 * this.prog), h = L * 0.24 * (0.5 + 0.5 * this.prog);
    ctx.save(); ctx.globalAlpha = this.alpha; ctx.translate(this.x, this.y);
    const g = ctx.createLinearGradient(0, -h, 0, L * 0.02); g.addColorStop(0, '#8a6844'); g.addColorStop(1, '#4f3a25');
    this._cup(ctx, w, h); ctx.fillStyle = g; ctx.fill();
    ctx.save(); this._cup(ctx, w, h); ctx.clip();
    ctx.strokeStyle = 'rgba(205,170,120,0.55)'; ctx.lineWidth = L * 0.014;
    const n = Math.round(this.twigs.length * this.prog);
    for (let i = 0; i < n; i++) { const tw = this.twigs[i], y = -h + tw.y * h; ctx.beginPath(); ctx.moveTo(-w * tw.l, y); ctx.quadraticCurveTo(0, y + h * 0.18 + tw.a * h * 0.3, w * tw.l, y + tw.a * h * 0.4); ctx.stroke(); }
    ctx.restore();
    // a few loose twigs
    ctx.strokeStyle = '#6e5233'; ctx.lineWidth = L * 0.012;
    for (let i = 0; i < Math.min(4, n); i++) { const tw = this.twigs[i]; const sx = (i % 2 ? 1 : -1) * w * 0.9; ctx.beginPath(); ctx.moveTo(sx, -h * (0.6 + tw.y * 0.3)); ctx.lineTo(sx + (i % 2 ? 1 : -1) * L * 0.12, -h * (0.75 + tw.a)); ctx.stroke(); }
    ctx.restore();
  }
}

// a ginger tabby, side view; walks along a card's top edge and can rise from behind it
class Cat {
  constructor(fx, cs, x, dir) {
    this.fx = fx; this.cs = cs; this.x = x; this.dir = dir;
    this.C = 96 * fx.s * clamp(fx.eff.bird_size, 0.7, 1.4);
    this.ph = 0; this.move = 0; this.crouch = 0; this.stretch = 0; this.emerge = 1; this.air = 0; this.tilt = 0;
    this.headUp = 0; this.tailA = 1.1; this.tailT = 1.1; this.twitch = 0.3; this.wiggle = 0; this.t = 0;
    this.blink = 0; this.blinkT = 2.5; this.earsBack = 0; this.dead = false;
  }
  get ground() { return this.fx.surfaceY(this.cs, clamp(this.x, this.cs.r.left + 2, this.cs.r.right - 2)); }
  update(dt) {
    this.t += dt; this.ph += dt * this.move * 7.5;
    this.tailA += (this.tailT - this.tailA) * Math.min(1, dt * 3);
    this.blinkT -= dt; if (this.blinkT <= 0) { this.blink = 0.18; this.blinkT = rand(2, 5); }
    if (this.blink > 0) this.blink -= dt;
    if (!this.cs.alive || !this.fx.cards.includes(this.cs)) this.dead = true;
  }
  draw(ctx) {
    const C = this.C, gy = this.ground, cr = this.crouch, st = this.stretch;
    const base = '#d88a43', dark = '#a8602a', belly = '#f2d3a8', paw = '#f3dcc0';
    ctx.save();
    if (this.emerge > 0.001) { ctx.beginPath(); ctx.rect(-50, -50, this.fx.W + 100, gy + 50); ctx.clip(); }  // still behind the card
    ctx.translate(this.x, gy + this.emerge * C * 0.8 - this.air);
    ctx.scale(this.dir * C, C);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // soft shadow on the card edge
    if (this.emerge < 0.3) { ctx.save(); ctx.globalAlpha = 0.35 * (1 - this.air / (C * 0.5)); ctx.drawImage(glowSprite('0,0,0'), -0.36, -0.03, 0.72, 0.06); ctx.restore(); }
    ctx.translate(0, -0.3); ctx.rotate(this.tilt); ctx.translate(0, 0.3);
    const hipH = 0.29 * (1 - 0.48 * cr), shH = 0.3 * (1 - 0.4 * cr);
    const wig = Math.sin(this.t * 17) * 0.014 * this.wiggle;
    const hipX = -0.21, shX = 0.19, hy = -hipH + wig, sy = -shH;
    // tail (behind everything)
    const tb = [hipX - 0.09, hy - 0.03], a = this.tailA, tw = Math.sin(this.t * 5.5) * this.twitch;
    const tip = [tb[0] - Math.cos(a) * 0.5, tb[1] - Math.sin(a) * 0.5];
    ctx.strokeStyle = base; ctx.lineWidth = 0.056;
    ctx.beginPath(); ctx.moveTo(tb[0], tb[1]); ctx.bezierCurveTo(tb[0] - 0.16, tb[1] + 0.02, tip[0] + 0.08 * Math.sin(a), tip[1] + 0.12 * Math.cos(a), tip[0] + tw * 0.09, tip[1] - tw * 0.05); ctx.stroke();
    ctx.strokeStyle = dark; ctx.lineWidth = 0.05;
    for (let k = 1; k < 4; k++) { const u = k / 4; const px = lerp(tb[0] - 0.08, tip[0], u), py = lerp(tb[1], tip[1], u); ctx.beginPath(); ctx.moveTo(px - 0.012, py); ctx.lineTo(px + 0.012, py); ctx.stroke(); }
    // legs: near/far front and hind, trotting in diagonal pairs
    const leg = (x0, y0, ph, front, far) => {
      const mv = this.move, sw = Math.sin(ph) * 0.085 * mv, up = Math.max(0, Math.cos(ph)) * 0.045 * mv;
      let px = x0 + sw + (front ? 0.03 : -0.03) * cr, py = -up;
      if (st > 0) { px = lerp(px, x0 + (front ? 0.3 : -0.3), st); py = lerp(py, front ? -0.13 : -0.05, st); }
      ctx.strokeStyle = far ? dark : base; ctx.lineWidth = 0.06;
      if (front) {
        ctx.beginPath(); ctx.moveTo(x0, y0 + 0.04); ctx.quadraticCurveTo(x0 + 0.015 + sw * 0.3, (y0 + py) / 2, px, py - 0.014); ctx.stroke();
      } else {
        const k = (hipH / 0.29);
        ctx.beginPath(); ctx.moveTo(x0, y0 + 0.04); ctx.lineTo(x0 + 0.05 * k + sw * 0.4, -0.17 * k + up * 0.4); ctx.lineTo(x0 - 0.04 + sw * 0.7, -0.07 * k); ctx.lineTo(px, py - 0.014); ctx.stroke();
        ctx.fillStyle = far ? dark : base; ctx.beginPath(); ctx.ellipse(x0 + 0.025, y0 + 0.05, 0.09, 0.115 * k, 0.35, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = far ? '#c7a98a' : paw; ctx.beginPath(); ctx.ellipse(px + 0.015, py - 0.012, 0.04, 0.019, 0, 0, TAU); ctx.fill();
    };
    leg(shX - 0.05, sy, this.ph + Math.PI, true, true);
    leg(hipX - 0.04, hy, this.ph, false, true);
    // body
    ctx.beginPath();
    ctx.moveTo(hipX - 0.1, hy + 0.02);
    ctx.bezierCurveTo(hipX - 0.1, hy - 0.12, hipX + 0.1, Math.min(hy, sy) - 0.15, shX - 0.02, sy - 0.11);
    ctx.quadraticCurveTo(shX + 0.1, sy - 0.1, shX + 0.12, sy - 0.02);
    ctx.quadraticCurveTo(shX + 0.1, sy + 0.08, shX - 0.02, sy + 0.07);
    ctx.bezierCurveTo(shX - 0.15, sy + 0.1, hipX + 0.1, hy + 0.1, hipX - 0.04, hy + 0.08);
    ctx.quadraticCurveTo(hipX - 0.11, hy + 0.07, hipX - 0.1, hy + 0.02);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, sy - 0.15, 0, sy + 0.1);
    g.addColorStop(0, '#c47a37'); g.addColorStop(0.55, base); g.addColorStop(1, belly);
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(150,80,30,0.55)'; ctx.lineWidth = 0.028;
    for (let i = 0; i < 5; i++) { const x = hipX + 0.02 + i * 0.075; ctx.beginPath(); ctx.moveTo(x - 0.01, Math.min(hy, sy) - 0.16); ctx.quadraticCurveTo(x + 0.03, Math.min(hy, sy) - 0.06, x + 0.005, Math.min(hy, sy) + 0.01); ctx.stroke(); }
    const lg = ctx.createLinearGradient(0, sy - 0.15, 0, sy + 0.1);
    lg.addColorStop(0, 'rgba(255,255,255,0.12)'); lg.addColorStop(0.4, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = lg; ctx.fillRect(-0.5, -0.6, 1, 0.7);
    ctx.restore();
    leg(shX, sy, this.ph, true, false);
    leg(hipX, hy, this.ph + Math.PI, false, false);
    // head
    ctx.save();
    ctx.translate(shX + 0.14 + 0.03 * cr + 0.05 * st, sy - 0.11 + 0.08 * cr + 0.03 * st);
    ctx.rotate(-0.55 * this.headUp + 0.15 * cr);
    const ear = (ex, col, inner) => {
      const fl = this.earsBack * 0.04;
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ex - 0.035, -0.05); ctx.lineTo(ex + 0.008 - fl, -0.14 + fl); ctx.lineTo(ex + 0.04, -0.055); ctx.closePath(); ctx.fill();
      if (inner) { ctx.fillStyle = '#e2a19a'; ctx.beginPath(); ctx.moveTo(ex - 0.018, -0.06); ctx.lineTo(ex + 0.006 - fl, -0.118 + fl); ctx.lineTo(ex + 0.025, -0.062); ctx.closePath(); ctx.fill(); }
    };
    ear(-0.04, dark, false);
    const hg = ctx.createRadialGradient(-0.02, -0.03, 0.01, 0, 0, 0.11);
    hg.addColorStop(0, '#e49a52'); hg.addColorStop(1, '#c47a37');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(0, 0, 0.095, 0.082, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(0.058, 0.034, 0.052, 0.034, 0.2, 0, TAU); ctx.fill();
    ear(0.02, base, true);
    ctx.strokeStyle = 'rgba(150,80,30,0.6)'; ctx.lineWidth = 0.012;
    for (const dx of [-0.02, 0, 0.02]) { ctx.beginPath(); ctx.moveTo(dx - 0.01, -0.075); ctx.lineTo(dx, -0.045); ctx.stroke(); }
    // eye: green-gold almond, slit pupil (wider at night)
    const tod = this.fx.birds ? this.fx.birds.timeOfDay() : 'day';
    const open = 1 - (this.blink > 0 ? Math.sin(Math.PI * this.blink / 0.18) : 0);
    ctx.save(); ctx.translate(0.045, -0.014);
    ctx.fillStyle = '#c9d35a'; ctx.beginPath(); ctx.ellipse(0, 0, 0.021, 0.015 * open + 0.001, 0.12, 0, TAU); ctx.fill();
    ctx.fillStyle = '#14110c'; ctx.beginPath(); ctx.ellipse(0.004, 0, tod === 'night' || tod === 'evening' ? 0.009 : 0.0045, 0.013 * open + 0.001, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-0.006, -0.006 * open, 0.004, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#d9817c'; ctx.beginPath(); ctx.moveTo(0.094, 0.006); ctx.lineTo(0.11, 0.012); ctx.lineTo(0.098, 0.024); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.004;
    for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(0.085, 0.034); ctx.lineTo(0.2, 0.024 + k * 0.022); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
  }
}

/* ── the scenes ── */

function* storySquabble(S, ep) {
  const fx = S.fx, L = S.len('myna');
  const at = S.spot(L * 4.5);
  if (!at) return;
  const { cs, ox } = at, x1 = ox - L * 0.95, x2 = ox + L * 0.95;
  const a = S.bird('myna', { fromLeft: true }); a.perchAt(cs, x1);
  yield* sWait(2.2);
  const b = S.bird('myna', { fromLeft: false }); b.perchAt(cs, x2);
  if (!(yield* sUntil(() => a.state === 'perched' && b.state === 'perched', 22))) return;
  a.lookAt = b; b.lookAt = a;
  // sizing each other up: puff up, bob heads
  for (let k = 0; k < 3; k++) {
    yield* sTween(0.4, (u) => { a.puff = u; b.puff = clamp(u * 1.2 - 0.2, 0, 1); });
    yield* sFor(1.2, (t) => { a.bowA = Math.max(0, Math.sin(t * 9)) * 0.38; b.bowA = Math.max(0, Math.sin(t * 9 + 1.7)) * 0.38; });
    a.bowA = b.bowA = 0;
    if (k === 0) S.chip(a); else S.chip(b);
    yield* sWait(0.5);
  }
  a.storyHop(L * 0.4); b.storyHop(-L * 0.4);
  yield* sWait(0.6);
  // a flapping scuffle in the air above the card
  const cx = (a.x + b.x) / 2, cy = cs.r.top - L * 1.3;
  for (const z of [a, b]) { z.lift(0.5); z.spdK = 0.55; z.forceFlap = true; }
  yield* sFor(2.6, (t, dt) => {
    const q = t * 7;
    a.goal = { type: 'point', x: cx + Math.cos(q) * L * 0.55, y: cy + Math.sin(q * 1.3) * L * 0.35 };
    b.goal = { type: 'point', x: cx - Math.cos(q) * L * 0.55, y: cy - Math.sin(q * 1.3) * L * 0.35 };
    if (Math.random() < dt * 2.2) S.feathers(cx, cy, 1, pick(['#4a3426', '#3a2a20', '#e8e2d8']));
  });
  const [win, lose] = Math.random() < 0.5 ? [a, b] : [b, a];
  lose.flee(cx);
  win.spdK = 1; win.forceFlap = false; win.puff = 0.5;
  win.perchAt(cs, win === a ? x1 + L * 0.3 : x2 - L * 0.3);
  yield* sUntil(() => win.state === 'perched', 12);
  win.lookAt = null; win.ruffle = 0.35;
  yield* sTween(1.6, (u) => { win.puff = 0.5 * (1 - u); });
  yield* sWait(1.2); win.preen = 1.3;
  yield* sWait(4);
}

function* storyNest(S, ep) {
  const fx = S.fx, s = fx.s, L = S.len('bulbul');
  const at = S.spot(L * 4, { minTop: 90, room: L * 1.6 }) || S.spot(L * 4, { minTop: 90 });
  if (!at) return;
  const { cs, ox } = at;
  const nest = S.prop(new Nest(fx, cs, ox, L), 'nest');
  fx.occupy(cs, ox - L * 1.6, ox + L * 1.6, nest);
  const p = S.bird('bulbul');
  // building: three trips with a twig
  for (let k = 0; k < 3; k++) {
    p.carry = 'twig'; p.perchAt(cs, ox);
    if (!(yield* sUntil(() => p.state === 'perched', 25))) return;
    yield* sWait(0.4); p.carry = null;
    yield* sFor(1.3, (t) => { p.bowA = Math.max(0, Math.sin(t * 10)) * 0.4; nest.prog = Math.min((k + 1) / 3, nest.prog + 0.012); });
    p.bowA = 0; nest.prog = (k + 1) / 3;
    if (k < 2) {
      const side = p.x < fx.W / 2 ? 1 : -1, tx = clamp(p.x + side * fx.W * 0.17, 40 * s, fx.W - 40 * s), ty = Math.max(40 * s, cs.r.top - rand(90, 150) * s);
      p.flyTo(tx, ty);
      yield* sUntil(() => near(p, tx, ty, 50 * s), 5);
    }
  }
  // sitting: eggs appear when she stands up
  const sit = (u) => { p.sink = -u * L * 0.1; p.bowA = u * 0.38; };
  yield* sTween(0.5, sit);
  yield* sFor(3, (t) => { p.bowA = 0.38 + Math.sin(t * 2) * 0.04; });
  nest.eggs = 3;
  yield* sTween(0.4, (u) => sit(1 - u));
  p.storyHop(L * 0.95, 0.3);
  yield* sWait(0.5); p.lookAt = nest;
  yield* sWait(2);
  // incubating, then the eggs crack
  p.lookAt = null; p.storyHop(-L * 0.95, 0.3);
  yield* sWait(0.4);
  yield* sTween(0.5, sit);
  yield* sWait(2.5);
  yield* sTween(0.4, (u) => sit(1 - u));
  p.storyHop(-L * 0.95, 0.3);
  yield* sWait(0.4); p.lookAt = nest;
  nest.hatch();
  yield* sWait(4.2);
  // feeding the chicks
  for (let k = 0; k < 2; k++) {
    p.lookAt = null;
    const side = p.x < fx.W / 2 ? 1 : -1, tx = clamp(p.x + side * fx.W * 0.17, 40 * s, fx.W - 40 * s), ty = Math.max(40 * s, cs.r.top - rand(90, 150) * s);
    p.flyTo(tx, ty);
    yield* sUntil(() => near(p, tx, ty, 50 * s), 5);
    yield* sWait(0.3);
    p.carry = 'worm'; p.perchAt(cs, ox + (k ? -1 : 1) * L * 0.95);
    if (!(yield* sUntil(() => p.state === 'perched', 20))) return;
    p.lookAt = nest; nest.beg = 1;
    yield* sWait(0.9);
    yield* sTween(0.35, (u) => { p.bowA = u * 0.3; p.nuzzle = u * 0.7; });
    p.carry = null; const c = nest.chicks[k ? 0 : 2] || nest.chicks[1]; if (c) c.fed = 1;
    yield* sTween(0.35, (u) => { p.bowA = (1 - u) * 0.3; p.nuzzle = (1 - u) * 0.7; });
    yield* sWait(0.8); nest.beg = 0;
    yield* sWait(0.6);
  }
  // the chicks grow and fledge
  yield* sTween(1.2, (u) => { nest.grow = 1 + u * 0.35; });
  nest.beg = 0.4;
  yield* sWait(0.6);
  p.lookAt = null; p.storyDone(true);
  for (let i = 0; i < nest.chicks.length; i++) {
    const c = nest.chicks[i]; if (!c) continue;
    yield* sWait(0.7);
    c.gone = true;
    const ex = nest.x + (i - 1) * L * 0.14, ey = nest.y - L * 0.3;
    const f = S.bird('bulbul', { x: ex, y: ey, fromLeft: p.dir > 0, leader: p, off: [rand(40, 70) * (i + 1), rand(-20, 20)] });
    f.L *= 0.6; f.vx = p.dir * 40 * s; f.vy = -120 * s; f.speedMul = 1.1;
    f.story = null;
  }
  yield* sWait(2.5);
  nest.fade = true;
  yield* sWait(1.5);
}

function* storyCat(S, ep) {
  const fx = S.fx, s = fx.s, C = 96 * s * clamp(fx.eff.bird_size, 0.7, 1.4);
  const kinds = ['myna', 'bulbul', 'robin'], L = S.len('myna');
  const at = S.spot(C * 2.1, { minTop: 70, wide: true, room: C * 0.6 }) || S.spot(C * 2.1, { minTop: 70, wide: true });
  if (!at) return;
  const { cs } = at, W = cs.r.width, m = Math.max(cs.rad, 10 * s) + C * 0.45;
  const side = Math.random() < 0.5 ? 1 : -1;              // the cat enters from this end
  const catX0 = side > 0 ? m : W - m;
  const n = W > C * 4.2 ? 3 : 2, birds = [];
  for (let i = 0; i < n; i++) {
    const ox = side > 0 ? W - m - i * L * 1.4 : m + i * L * 1.4;
    const b = S.bird(pick(kinds)); b.perchAt(cs, ox); birds.push(b);
    yield* sWait(rand(0.8, 1.6));
  }
  if (!(yield* sUntil(() => birds.every((b) => b.state === 'perched'), 24))) return;
  yield* sWait(2.5);
  const cat = S.prop(new Cat(fx, cs, cs.r.left + catX0, side), 'front');
  fx.occupy(cs, catX0 - C * 0.5, catX0 + C * 0.5, cat);
  // peek over the top edge, then climb up
  cat.tailT = 0.2; cat.crouch = 0.3;
  yield* sTween(1.2, (u) => { cat.emerge = 1 - u * 0.48; });
  yield* sWait(1.0);
  birds[0].lookAt = cat; S.chip(birds[0]); birds[0].flick = 1;
  yield* sTween(0.35, (u) => { cat.emerge = 0.52 * (1 - u); });
  cat.emerge = 0;
  for (const b of birds) { b.lookAt = cat; }
  // stalk: crouched, slow, with freezes
  cat.crouch = 0.65; cat.tailT = 0.15; cat.twitch = 0.5; cat.earsBack = 0.3;
  const target = () => birds.reduce((best, b) => (b.state === 'perched' && (!best || Math.abs(b.x - cat.x) < Math.abs(best.x - cat.x)) ? b : best), null);
  let moved = 0;
  yield* sFor(9, (t, dt) => {
    const tg = target();
    if (!tg || Math.abs(tg.x - cat.x) < C * (W > C * 3.5 ? 1.5 : 1.05)) { cat.move = 0; return; }
    const walking = Math.sin(t * 2.1) > -0.35;
    cat.move = walking ? 0.55 : 0;
    if (walking) { cat.x += side * C * 0.28 * dt; moved += dt; }
    if (Math.random() < dt * 1.2) { const b = pick(birds); if (b.state === 'perched') { S.chip(b); b.flick = 1; } }
  });
  cat.move = 0;
  // the wiggle before the leap
  yield* sTween(0.3, (u) => { cat.crouch = 0.65 + u * 0.2; });
  yield* sFor(1.1, () => { cat.wiggle = 1; cat.twitch = 0.9; });
  cat.wiggle = 0;
  const tg = target();
  const x0 = cat.x, x1 = tg ? tg.x - side * C * 0.15 : cat.x + side * C;
  for (const b of birds) if (b.state !== 'gone') b.flee(x0);
  S.feathers(x1, cs.r.top - L * 0.6, 3, '#4a3426');
  yield* sTween(0.5, (u) => { cat.x = lerp(x0, x1, u); cat.air = Math.sin(u * Math.PI) * C * 0.38; cat.stretch = Math.sin(u * Math.PI); cat.crouch = 0.85 * (1 - u); });
  cat.air = 0; cat.stretch = 0;
  if (fx.ts && fx.ts.snow && cs.snow) { fx.ts.snow.take(cs, cat.x, 3 * s, C * 0.4); fx.ts.snow.puff(cat.x, cat.ground, 8); }
  // missed: looks up at them, tail lashing
  cat.crouch = 0.15; cat.earsBack = 0; cat.twitch = 1.2; cat.tailT = 0.7;
  // one bird lands on another card and keeps scolding
  const far = S.spot(L * 1.5, { not: [cs], awayFrom: cat.x });
  let scold = null;
  if (far) { scold = birds.find((b) => b.state === 'fly'); if (scold) { scold.story = ep; scold.perchAt(far.cs, far.ox); } }
  yield* sTween(0.6, (u) => { cat.headUp = u * 0.8; });
  yield* sFor(2.4, (t, dt) => { if (scold && scold.state === 'perched') { scold.lookAt = cat; if (Math.random() < dt * 1.6) { S.chip(scold); scold.flick = 1; } } });
  yield* sTween(0.6, (u) => { cat.headUp = 0.8 * (1 - u); });
  // gives up, walks back and drops down behind the card
  cat.dir = -side; cat.tailT = 1.15; cat.twitch = 0.25;
  const home = cs.r.left + catX0;
  yield* sFor(12, (t, dt) => { if (Math.abs(cat.x - home) < 4 * s) { cat.move = 0; return; } cat.move = 1; cat.x += -side * C * 0.6 * dt; if (scold && scold.state === 'perched' && Math.random() < dt) S.chip(scold); });
  cat.move = 0;
  yield* sTween(1.0, (u) => { cat.emerge = u; });
  cat.dead = true;
  if (scold) { yield* sWait(1.5); scold.storyDone(false); }
}

function* storyDrongo(S, ep) {
  const fx = S.fx, s = fx.s, L = S.len('koel');
  const at = S.spot(L * 2.5);
  if (!at) return;
  const koel = S.bird('koel'); koel.perchAt(at.cs, at.ox);
  if (!(yield* sUntil(() => koel.state === 'perched', 22))) return;
  yield* sWait(2.5);
  const dr = S.bird('drongo', { fromLeft: koel.x > fx.W / 2 });
  let side = dr.x < koel.x ? -1 : 1;
  for (let k = 0; k < 3; k++) {
    const ky = koel.y;
    const hx = clamp(koel.x + side * L * 3.2, 20 * s, fx.W - 20 * s), hy = Math.max(30 * s, ky - L * 3);
    dr.spdK = 1; dr.forceFlap = false; dr.flyTo(hx, hy);
    yield* sUntil(() => near(dr, hx, hy, 45 * s), 7);
    // dive past the koel's head
    dr.spdK = 1.5; dr.forceFlap = true; dr.flyTo(koel.x - side * L * 3, ky - L * 0.5);
    koel.lookAt = dr;
    yield* sUntil(() => (dr.x - koel.x) * side < L * 0.6, 4);
    S.chip(koel);
    yield* sTween(0.25, (u) => { koel.bowA = u * 0.5; koel.sink = u * L * 0.06; });
    if (k === 2) S.feathers(koel.x, koel.y - L * 0.2, 2, '#1f1d24');
    yield* sUntil(() => (dr.x - koel.x) * side < -L * 1.2, 3);
    yield* sTween(0.3, (u) => { koel.bowA = (1 - u) * 0.5; koel.sink = (1 - u) * L * 0.06; });
    side = -side;
  }
  // the koel has had enough; the drongo sees it off
  koel.flee(dr.x);
  dr.spdK = 1.25;
  yield* sFor(3, () => { dr.goal = { type: 'point', x: koel.x - koel.dir * L * 0.8, y: koel.y - L * 0.2 }; });
  dr.storyDone(true);
}

function* storyParakeets(S, ep) {
  const fx = S.fx, L = S.len('parakeet');
  const at = S.spot(L * 3);
  if (!at) return;
  const { cs, ox } = at;
  const fromLeft = Math.random() < 0.5;
  const a = S.bird('parakeet', { fromLeft }); a.perchAt(cs, ox - L * 0.4);
  yield* sWait(0.6);
  const b = S.bird('parakeet', { fromLeft }); b.perchAt(cs, ox + L * 0.4);
  if (!(yield* sUntil(() => a.state === 'perched' && b.state === 'perched', 22))) return;
  a.lookAt = b; b.lookAt = a;
  yield* sWait(1.5);
  for (const [p, q] of [[a, b], [b, a], [a, b]]) {
    yield* sTween(0.45, (u) => { p.nuzzle = u * 0.9; q.puff = u * 0.5; });
    yield* sFor(1.6, (t) => { p.nuzzle = 0.8 + Math.sin(t * 15) * 0.12; });
    yield* sTween(0.45, (u) => { p.nuzzle = (1 - u) * 0.9; q.puff = 0.5 * (1 - u); });
    yield* sWait(0.7);
  }
  // beaks touch
  yield* sTween(0.4, (u) => { a.nuzzle = b.nuzzle = u * 0.6; });
  yield* sWait(1.1);
  yield* sTween(0.4, (u) => { a.nuzzle = b.nuzzle = (1 - u) * 0.6; });
  a.ruffle = b.ruffle = 0.35;
  yield* sWait(2.5);
  a.storyDone(true);
  yield* sWait(0.4);
  b.storyDone(false); b.lookAt = null; b.takeoff(false); b.leader = a; b.goal = null; b.off = [60, 10];
}

function* storyMoth(S, ep) {
  const fx = S.fx, s = fx.s;
  const kind = pick(['owlet', 'owlet', 'barnowl', 'scops']), L = S.len(kind);
  const at = S.spot(L * 2.5);
  if (!at) return;
  const owl = S.bird(kind); owl.perchAt(at.cs, at.ox);
  if (!(yield* sUntil(() => owl.state === 'perched', 25))) return;
  yield* sWait(2);
  const side = owl.x < fx.W / 2 ? 1 : -1;
  const moth = S.prop(new Moth(fx, owl.x + side * L * 2.6, owl.y - L * 2.6), 'front');
  yield* sWait(0.8);
  owl.lookAt = moth;
  yield* sFor(6, (t) => { if (t > 2 && t < 2.2) owl.bobA = 1; if (t > 4.2 && t < 4.4) owl.bobA = 1; });
  // strike
  owl.lift(0.25); owl.spdK = 1.25; owl.forceFlap = true;
  let caught = false;
  yield* sFor(4.5, () => { if (caught) return; owl.goal = { type: 'point', x: moth.x, y: moth.y }; if (near(owl, moth.x, moth.y, owl.L * 0.5)) { caught = true; moth.caught = true; } });
  if (!caught) moth.esc = true;
  owl.lookAt = null; owl.spdK = 1; owl.forceFlap = false;
  owl.perchAt(at.cs, at.ox);
  if (!(yield* sUntil(() => owl.state === 'perched', 14))) return;
  owl.blink = 0.4;
  yield* sWait(1.2); owl.blink = 0.4;
  yield* sWait(4);
}

const STORIES = {
  squabble: { label: 'Myna squabble', tod: ['dawn', 'day', 'dusk'], run: storySquabble },
  nest: { label: 'Bulbul nest', tod: ['dawn', 'day'], run: storyNest },
  cat: { label: 'Cat on the prowl', tod: ['dawn', 'day', 'dusk'], run: storyCat },
  drongo: { label: 'Drongo chases a koel', tod: ['day', 'dusk'], run: storyDrongo },
  parakeets: { label: 'Parakeet pair', tod: ['dawn', 'day', 'dusk'], run: storyParakeets },
  moth: { label: 'Owl and the moth', tod: ['evening', 'night'], night: true, run: storyMoth },
};

/* ── director ── */

class StorySystem {
  constructor(fx) { this.fx = fx; this.ep = null; this.back = []; this.front = []; this.at = 0; this.last = null; this.lastKey = null; }
  reset() { if (this.ep) this._finish(true); this.back = []; this.front = []; this.at = 0; }
  on() { const e = this.fx.eff; return !!e && e.stories === true && this.fx.birdsOn; }
  busy() { return !!this.ep || this.back.length > 0 || this.front.length > 0; }
  dueMs() { if (!this.on()) return Infinity; if (!this.at) this._schedule(true); return Math.max(0, this.at - Date.now()); }
  _schedule(first) {
    const m = clamp(+this.fx.eff.story_every || DEFAULTS.story_every, 2, 240);
    this.at = Date.now() + m * 60000 * (first ? rand(0.2, 0.5) : rand(0.8, 1.2));
  }
  len(name) { return SPECIES[name].L * 1.15 * this.fx.s * this.fx.eff.bird_size; }
  bird(name, o) { const b = this.fx.birds.make(name, o); if (b) { b.story = this.ep; b.preenT = 30; this.ep.cast.push(b); } return b; }
  prop(p, layer) {
    this.ep.props.push(p);
    if (layer === 'nest') { this.back.push(p); this.front.push({ get dead() { return p.dead; }, update() {}, draw: (ctx) => p.drawFront(ctx) }); }
    else (layer === 'back' ? this.back : this.front).push(p);
    return p;
  }
  feathers(x, y, n, col) { for (let i = 0; i < n; i++) this.front.push(new Feather(this.fx, x + rand(-6, 6) * this.fx.s, y, col)); }
  chip(b) { if (b && b.state !== 'gone') this.front.push(new Chip(this.fx, b)); }
  // a free stretch of card top, at least `span` wide
  spot(span, o) {
    const fx = this.fx, s = fx.s;
    o = o || {};
    // open space above a card, up to the next card or the top of the screen
    const sky = (cs) => { let r = cs.r.top; for (const c of fx.cards) { if (c === cs || c.r.bottom > cs.r.top + 2 || c.r.right < cs.r.left || c.r.left > cs.r.right) continue; r = Math.min(r, cs.r.top - c.r.bottom); } return r; };
    let cands = fx.cards.filter((cs) => cs.alive && cs.exposedTop && cs.r.top > (o.minTop || 80) * s && cs.r.top < fx.H * 0.92 && cs.r.width > span + 30 * s && !(o.not && o.not.includes(cs)) && (!o.room || sky(cs) >= o.room));
    if (o.wide) cands.sort((a, b) => b.r.width - a.r.width);
    else cands = cands.map((c) => [Math.random(), c]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    if (o.awayFrom != null) cands.sort((a, b) => Math.abs(b.r.left + b.r.width / 2 - o.awayFrom) - Math.abs(a.r.left + a.r.width / 2 - o.awayFrom));
    for (const cs of cands) {
      const m = Math.max(cs.rad, 10 * s) + 12 * s + span / 2;
      if (cs.r.width < m * 2) continue;
      for (let k = 0; k < 8; k++) {
        const ox = o.wide ? cs.r.width / 2 + rand(-0.15, 0.15) * (cs.r.width - 2 * m) : rand(m, cs.r.width - m);
        if (fx.isFree(cs, ox, span / 2)) return { cs, ox };
      }
    }
    return null;
  }
  // pick and start a scene; key forces one (demo / editor button)
  play(key, manual) {
    const fx = this.fx;
    if (this.ep || !fx.canvas || !fx.birdsOn) return null;
    const tod = fx.birds.timeOfDay();
    let keys = key ? [key] : [];
    if (!key) {
      const shuffle = (a) => a.map((k) => [Math.random(), k]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
      let ok = Object.keys(STORIES).filter((k) => STORIES[k].tod.includes(tod) && (!STORIES[k].night || fx.eff.owls_at_night !== false));
      if (!ok.length && manual) ok = Object.keys(STORIES);
      keys = shuffle(ok.filter((k) => k !== this.lastKey)).concat(ok.filter((k) => k === this.lastKey));
    }
    // a scene that finds no room on the cards ends at once; then try the next one
    for (const k of keys) {
      if (!STORIES[k]) continue;
      this.ep = { key: k, t: 0, cast: [], props: [], gen: null };
      this.ep.gen = STORIES[k].run(this, this.ep);
      if (!this.ep.gen.next(0).done) { this.lastKey = k; if (fx._wake) fx._wake(); return k; }
      this.ep = null;
    }
    this._schedule(false);
    return null;
  }
  update(dt, t, allowed) {
    if (!this.ep && allowed && this.on()) {
      if (!this.at) this._schedule(true);
      if (Date.now() >= this.at) { if (!this.play()) this.at = Date.now() + 90000; }
    }
    if (this.ep) {
      if (!allowed) this._finish(true);
      else {
        this.ep.t += dt;
        let r;
        try { r = this.ep.gen.next(dt); } catch (e) { console.warn('[seasonal-fx] story', this.ep.key, e); r = { done: true }; }
        if (r.done || this.ep.t > 150) this._finish(false);
      }
    }
    for (const list of [this.back, this.front]) for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; p.update(dt, t); if (p.dead) { this.fx.release(p); list.splice(i, 1); } }
  }
  _finish(abort) {
    const ep = this.ep;
    this.ep = null;
    this._schedule(false);
    if (!ep) return;
    for (const b of ep.cast) if (b.state !== 'gone' && b.story === ep) b.storyDone(abort);
    for (const p of ep.props) { if (p instanceof Nest) p.fade = true; else if (p instanceof Cat) p.dead = true; else if (p instanceof Moth && !p.caught) p.esc = true; }
  }
  drawBack(ctx) { for (const p of this.back) { if (p.drawBack) p.drawBack(ctx); else p.draw(ctx); } }
  drawFront(ctx) { for (const p of this.front) p.draw(ctx); }
  label() { return this.ep ? STORIES[this.ep.key].label : null; }
}
