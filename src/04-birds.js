
/* ───────────────────────────── Birds ───────────────────────────── */
// Sizes are body length in px at 1080p (tail excluded). Geometry below is in units of that length.

const SPECIES = {
  myna: {
    name: 'Common myna', L: 34, flock: [1, 2],
    body: { back: '#6b4630', belly: '#80604a', h: 1 },
    head: { color: '#1a1714', r: 0.13, marks: ['eyeskin'] },
    beak: { type: 'cone', len: 0.13, color: '#f2c12e' },
    eye: { iris: '#6b3e1a', size: 0.026, skin: '#f2c12e' },
    wing: { color: '#5c3d2a', dark: '#1d1815', span: 0.78, chord: 1, shape: 'round', patch: '#f6f2ea', tipExt: 0.04 },
    tail: { type: 'short', len: 0.27, color: '#1d1915', tip: '#f4f0ea', angle: 0.22 },
    legs: { color: '#e9b62c', len: 0.17, crouch: 0.75 },
    fl: { style: 'bound', hz: 7, speed: 150, amp: 0.95, upFold: 0.6, agility: 2.4 },
    perch: { pitch: -0.42, t: [8, 22], chance: 0.7, hop: true, flick: false },
  },
  bulbul: {
    name: 'Red-vented bulbul', L: 30, flock: [1, 2],
    body: { back: '#4b3c31', belly: '#8f7f6d', h: 1, vent: '#c62828', scaly: true },
    head: { color: '#161311', r: 0.13, crest: 'bulbul' },
    beak: { type: 'thin', len: 0.09, color: '#151515' },
    eye: { iris: '#1b1310', size: 0.026 },
    wing: { color: '#47392e', dark: '#2a211b', span: 0.7, chord: 1, shape: 'round', tipExt: 0.02 },
    tail: { type: 'medium', len: 0.4, color: '#2e241d', tip: '#efe9dc', angle: 0.3 },
    legs: { color: '#2a2522', len: 0.15, crouch: 0.6 },
    fl: { style: 'bound', hz: 9, speed: 130, amp: 1, upFold: 0.55, agility: 2.6 },
    perch: { pitch: -0.55, t: [6, 18], chance: 0.7, hop: true, flick: true },
  },
  sunbird: {
    name: 'Purple sunbird', L: 21, flock: [1, 1],
    body: { back: '#2a1b49', belly: '#1b1231', h: 0.95, sheen: '#8a6cff' },
    head: { color: '#30205a', r: 0.12 },
    beak: { type: 'curved', len: 0.26, color: '#111' },
    eye: { size: 0.024 },
    wing: { color: '#2b2142', dark: '#17111f', span: 0.62, chord: 0.9, shape: 'round', tipExt: 0.02 },
    tail: { type: 'short', len: 0.28, color: '#1c1430', angle: 0.15 },
    legs: { color: '#222', len: 0.12, crouch: 0.65 },
    fl: { style: 'hover', hz: 26, speed: 165, amp: 1.05, upFold: 0.7, agility: 3.2 },
    perch: { pitch: -0.45, t: [4, 10], chance: 0.55, hop: true, flick: true },
  },
  parakeet: {
    name: 'Rose-ringed parakeet', L: 34, flock: [1, 3],
    body: { back: '#46a84b', belly: '#9ccc65', h: 1 },
    head: { color: '#58bb4d', r: 0.135, marks: ['ring', 'nape'] },
    beak: { type: 'hook', len: 0.12, color: '#d32f2f' },
    eye: { iris: '#f2eccf', size: 0.026 },
    wing: { color: '#3f9d46', dark: '#1f6b2a', span: 0.86, chord: 0.85, shape: 'point', tipExt: 0.08 },
    tail: { type: 'long', len: 1.0, color: '#5cb04f', tip: '#a9d78a', angle: 0.45 },
    legs: { color: '#8a8a8a', len: 0.08, zygo: true, crouch: 0.85 },
    fl: { style: 'steady', hz: 10, speed: 210, amp: 0.85, upFold: 0.7, agility: 2.2 },
    perch: { pitch: -0.75, t: [8, 20], chance: 0.5, hop: false, flick: false },
  },
  hoopoe: {
    name: 'Eurasian hoopoe', L: 34, flock: [1, 1],
    body: { back: '#c98b55', belly: '#e3b585', h: 1 },
    head: { color: '#d59c64', r: 0.125, crest: 'hoopoe' },
    beak: { type: 'curved', len: 0.28, color: '#2b2620' },
    eye: { size: 0.024 },
    wing: { color: '#1c1a18', dark: '#121110', span: 0.82, chord: 1.15, shape: 'round', bars: true, tipExt: 0.04 },
    tail: { type: 'medium', len: 0.32, color: '#1a1816', band: '#f4efe6', angle: 0.15 },
    legs: { color: '#3a3a3a', len: 0.13, crouch: 0.7 },
    fl: { style: 'undulate', hz: 5, speed: 110, amp: 1.1, upFold: 0.55, agility: 2 },
    perch: { pitch: -0.3, t: [8, 20], chance: 0.6, hop: true, flick: false, crest: true },
  },
  beeeater: {
    name: 'Green bee-eater', L: 26, flock: [1, 3],
    body: { back: '#4fae4c', belly: '#a5d66a', h: 0.95 },
    head: { color: '#79b544', r: 0.125, marks: ['crown', 'stripe', 'throat'], crown: '#c9a43c', throat: '#38c3f0' },
    beak: { type: 'pointed', len: 0.24, color: '#141414' },
    eye: { iris: '#c62828', size: 0.024 },
    wing: { color: '#55b04f', dark: '#2f6a22', span: 0.88, chord: 0.8, shape: 'point', tipExt: 0.1 },
    tail: { type: 'pins', len: 0.33, pins: 0.26, color: '#4e9a3d', angle: 0.35 },
    legs: { color: '#333', len: 0.07, crouch: 0.85 },
    fl: { style: 'glide', hz: 9, speed: 150, amp: 0.85, upFold: 0.7, agility: 3 },
    perch: { pitch: -0.55, t: [6, 16], chance: 0.65, hop: false, flick: true },
  },
  kingfisher: {
    name: 'White-throated kingfisher', L: 32, flock: [1, 1],
    body: { back: '#1d9ad6', belly: '#7a3b1e', h: 1.05, bib: '#ffffff' },
    head: { color: '#6b331a', r: 0.15 },
    beak: { type: 'dagger', len: 0.3, color: '#e53935' },
    eye: { size: 0.026 },
    wing: { color: '#1789cc', dark: '#0d4a9a', span: 0.66, chord: 0.95, shape: 'round', patch: '#ffffff', coverts: '#4a2412', tipExt: 0.02 },
    tail: { type: 'short', len: 0.27, color: '#1a8fd0', angle: 0.2 },
    legs: { color: '#e53935', len: 0.06, crouch: 0.95 },
    fl: { style: 'steady', hz: 13, speed: 240, amp: 0.8, upFold: 0.7, agility: 2.6 },
    perch: { pitch: -0.6, t: [8, 20], chance: 0.6, hop: false, flick: true },
  },
  drongo: {
    name: 'Black drongo', L: 32, flock: [1, 1],
    body: { back: '#131519', belly: '#16181c', h: 0.95, sheen: '#4766b8' },
    head: { color: '#121418', r: 0.12 },
    beak: { type: 'small', len: 0.1, color: '#111' },
    eye: { iris: '#b71c1c', size: 0.024 },
    wing: { color: '#15171b', dark: '#0b0c0e', span: 0.84, chord: 0.9, shape: 'point', tipExt: 0.06 },
    tail: { type: 'fork', len: 0.66, color: '#121418', angle: 0.35 },
    legs: { color: '#111', len: 0.1, crouch: 0.7 },
    fl: { style: 'glide', hz: 8, speed: 185, amp: 0.9, upFold: 0.65, agility: 3.2 },
    perch: { pitch: -0.75, t: [6, 16], chance: 0.65, hop: false, flick: true },
  },
  swallow: {
    name: 'Barn swallow', L: 26, flock: [2, 4],
    body: { back: '#1c2a6e', belly: '#f2e6d8', h: 0.9, sheen: '#3a56c8' },
    head: { color: '#1c2a6e', r: 0.12, marks: ['throat', 'forehead'], throat: '#a8452b' },
    beak: { type: 'small', len: 0.06, color: '#111' },
    eye: { size: 0.024 },
    wing: { color: '#1b2563', dark: '#0f1640', span: 1.15, chord: 0.66, shape: 'point', tipExt: 0.22 },
    tail: { type: 'swallow', len: 0.42, color: '#1a2461', angle: 0.08 },
    legs: { color: '#333', len: 0.05, crouch: 0.9 },
    fl: { style: 'swoop', hz: 6, speed: 230, amp: 0.8, upFold: 0.75, agility: 3.4 },
    perch: { pitch: -0.25, t: [5, 12], chance: 0.35, hop: false, flick: false },
  },
  koel: {
    name: 'Asian koel', L: 40, flock: [1, 1],
    body: { back: '#0f1012', belly: '#131417', h: 1, sheen: '#33507f' },
    head: { color: '#0f1012', r: 0.12 },
    beak: { type: 'cone', len: 0.14, color: '#a8c97a' },
    eye: { iris: '#d32f2f', size: 0.025 },
    wing: { color: '#121316', dark: '#09090b', span: 0.86, chord: 1, shape: 'round', tipExt: 0.04 },
    tail: { type: 'long', len: 0.7, color: '#111214', angle: 0.4 },
    legs: { color: '#5a6b7a', len: 0.12, crouch: 0.6 },
    fl: { style: 'steady', hz: 6, speed: 170, amp: 0.85, upFold: 0.6, agility: 2 },
    perch: { pitch: -0.5, t: [8, 20], chance: 0.55, hop: false, flick: false },
  },
  robin: {
    name: 'Indian robin', L: 24, flock: [1, 1],
    body: { back: '#1e1c1b', belly: '#1a1817', h: 1, vent: '#8b3a1e' },
    head: { color: '#1d1b1a', r: 0.13 },
    beak: { type: 'small', len: 0.09, color: '#111' },
    eye: { size: 0.026 },
    wing: { color: '#24221f', dark: '#141312', span: 0.66, chord: 1, shape: 'round', shoulder: '#f3f3f1', tipExt: 0.02 },
    tail: { type: 'cocked', len: 0.37, color: '#1b1a19', angle: -0.85 },
    legs: { color: '#2b2b2b', len: 0.17, crouch: 0.75 },
    fl: { style: 'bound', hz: 12, speed: 120, amp: 1, upFold: 0.55, agility: 2.8 },
    perch: { pitch: -0.35, t: [6, 16], chance: 0.7, hop: true, flick: true },
  },
  owlet: {
    name: 'Spotted owlet', L: 28, flock: [1, 1],
    body: { back: '#7d6a56', belly: '#efe6d6', h: 1.35, bars: true },
    head: { color: '#7d6a56', r: 0.2, x: 0.17, y: -0.19, marks: ['disc', 'spots'] },
    beak: { type: 'owl', len: 0.06, color: '#d8c58c' },
    eye: { iris: '#f7d23b', size: 0.05 },
    wing: { color: '#76624e', dark: '#5a4938', span: 0.84, chord: 1.3, shape: 'round', spots: true, tipExt: 0 },
    tail: { type: 'short', len: 0.15, color: '#6e5c49', angle: 0.3 },
    legs: { color: '#dccfb6', len: 0.08, crouch: 0.6 },
    fl: { style: 'owl', hz: 5, speed: 105, amp: 0.9, upFold: 0.7, agility: 1.8 },
    perch: { pitch: -1.0, t: [40, 120], chance: 0.92, hop: false, flick: false, owl: true },
  },
};

const POOLS = {
  dawn: ['koel', 'bulbul', 'myna', 'robin', 'sunbird', 'parakeet', 'bulbul', 'myna'],
  day: ['myna', 'bulbul', 'sunbird', 'parakeet', 'hoopoe', 'beeeater', 'kingfisher', 'drongo', 'robin', 'koel', 'myna', 'bulbul'],
  dusk: ['swallow', 'drongo', 'beeeater', 'parakeet', 'myna', 'swallow'],
  night: ['owlet'],
};

const WING_ROUND = [[0, 0.07], [0.25, 0.09], [0.5, 0.07], [0.72, 0.02], [0.9, -0.05], [1.0, -0.13], [0.97, -0.19], [0.9, -0.16], [0.86, -0.23], [0.78, -0.19], [0.72, -0.25], [0.6, -0.22], [0.4, -0.23], [0.18, -0.2], [0, -0.13]];
const WING_POINT = [[0, 0.07], [0.3, 0.09], [0.55, 0.06], [0.8, -0.02], [1.0, -0.17], [0.86, -0.19], [0.62, -0.17], [0.38, -0.17], [0.15, -0.15], [0, -0.11]];

class Bird {
  constructor(sys, sp, o) {
    const fx = sys.fx, s = fx.s;
    this.sys = sys; this.fx = fx; this.sp = sp; this.isBird = true;
    this.L = sp.L * 1.15 * s * fx.eff.bird_size;
    this.dir = o.fromLeft ? 1 : -1;
    this.x = o.x != null ? o.x : o.fromLeft ? -this.L * 1.6 : fx.W + this.L * 1.6;
    this.y = o.y != null ? o.y : rand(0.12, 0.45) * fx.H;
    const v = sp.fl.speed * s;
    this.vx = this.dir * v; this.vy = rand(-0.12, 0.12) * v;
    this.state = 'fly'; this.goal = null; this.way = [];
    this.ph = rand(0, TAU); this.flapping = true; this.gliding = false; this.cyc = rand(0.3, 1);
    this.fold = 0; this.wa = 0.2; this.wf = 1; this.pitch = 0; this.legs = 0;
    this.look = 1; this.lookT = rand(1, 4); this.blink = 0; this.blinkT = rand(1.5, 5);
    this.flick = 0; this.flickT = rand(1.5, 4); this.preen = 0; this.preenA = 0; this.preenT = rand(6, 14);
    this.hopT = rand(2, 6); this.hop = null; this.crest = 0; this.crestT = rand(2, 8);
    this.leader = o.leader || null; this.off = o.off || [0, 0];
    this.speedMul = rand(0.92, 1.08);
    this.breathPh = rand(0, TAU); this.ruffle = 0; this.ruffleT = rand(6, 16);
    this.front = false; this.frontK = 0; this.turn = 0; this.turnTarget = 0; this.turnT = rand(1, 3);
    this.tilt = 0; this.tiltTarget = 0; this.tiltT = rand(2, 5); this.bobT = rand(4, 10); this.bobA = 0; this.blinkA = 0;
    this.footX = null; this.footY = null; this.hopLift = 0;
  }

  plan(allowPerch) {
    const fx = this.fx, s = fx.s, sp = this.sp;
    this.way = [];
    const perchOk = allowPerch !== false && fx.eff.bird_perch !== false && Math.random() < sp.perch.chance;
    const spot = perchOk ? fx.findPerch(this.L * 1.3) : null;
    if (spot) {
      this.goal = { type: 'perch', cs: spot.cs, ox: spot.ox };
      fx.occupy(spot.cs, spot.ox - this.L * 0.5, spot.ox + this.L * 0.5, this);
      const tx = spot.cs.r.left + spot.ox, ty = spot.cs.r.top;
      if (Math.abs(tx - this.x) > 260 * s) this.way.push([lerp(this.x, tx, rand(0.35, 0.6)), Math.min(this.y, ty) - rand(30, 110) * s]);
      this.way.push([tx - this.dir * rand(40, 80) * s, ty - rand(30, 60) * s]);
    } else {
      const ex = this.vx >= 0 ? fx.W + this.L * 4 : -this.L * 4;
      this.goal = { type: 'exit', x: ex, y: rand(0.06, 0.45) * fx.H };
      const n = Math.random() < 0.5 ? 1 : 2;
      for (let i = 1; i <= n; i++) this.way.push([lerp(this.x, ex, i / (n + 1)) + rand(-80, 80) * s, rand(0.1, 0.6) * fx.H]);
    }
  }

  _footRoot() { return [0.03, 0.11 * (this.sp.body.h || 1)]; }
  _originForFoot(fx2, fy2, pitch) {
    const L = this.L, [rx, ry] = this._footRoot();
    const wx = this.dir * L * (Math.cos(pitch) * rx - Math.sin(pitch) * ry);
    const wy = L * (Math.sin(pitch) * rx + Math.cos(pitch) * ry);
    return { x: fx2 - wx, y: fy2 - wy - L * this.sp.legs.len * (this.sp.legs.crouch || 0.7) };
  }
  _perchFoot() {
    const g = this.goal;
    if (!g || g.type !== 'perch' || !g.cs.alive) return null;
    const x = g.cs.r.left + g.ox;
    return { x, y: this.fx.surfaceY(g.cs, x) };
  }
  _perchPoint() {
    const g = this.goal;
    if (!g || g.type !== 'perch' || !g.cs.alive || !this.fx.cards.includes(g.cs)) return null;
    const fx2 = g.cs.r.left + g.ox, fy2 = this.fx.surfaceY(g.cs, fx2);
    return this._originForFoot(fx2, fy2, this.sp.perch.pitch);
  }

  leave() {
    if (this.state === 'perched' || this.state === 'land') this.takeoff(false);
    else if (!this.goal || this.goal.type !== 'exit') { this.fx.release(this); this.goal = null; this.plan(false); }
  }

  takeoff(maybePerch) {
    const fx = this.fx, s = fx.s, sp = this.sp;
    this._snowPuff(5);
    if (this.front) { const p = this._perchPoint(); if (p) { this.x = p.x; this.y = p.y; } this.front = false; this.frontK = 0; }
    this.footX = null;
    fx.release(this);
    this.state = 'fly';
    if (Math.random() < 0.6) this.dir = this.dir; else this.dir = -this.dir;
    this.vx = this.dir * sp.fl.speed * s * 0.5; this.vy = -sp.fl.speed * s * 0.55;
    this.flapping = true; this.gliding = false; this.cyc = rand(4, 7) / sp.fl.hz; this.fold = 0;
    this.leader = null;
    this.plan(maybePerch !== false && Math.random() < 0.3);
  }

  _snowPuff(n) {
    const g = this.goal, snow = this.fx.ts && this.fx.ts.snow;
    if (!snow || !g || g.type !== 'perch' || !g.cs.snow) return;
    const x = g.cs.r.left + g.ox;
    snow.take(g.cs, x, 1.5 * this.fx.s, this.L * 0.5);
    snow.puff(x, this.fx.surfaceY(g.cs, x), n);
  }

  update(dt, t) {
    if (this.state === 'fly') this._fly(dt, t);
    else if (this.state === 'land') this._land(dt);
    else if (this.state === 'perched') this._perched(dt, t);
    this._anim(dt, t);
  }

  _fly(dt, t) {
    const fx = this.fx, s = fx.s, sp = this.sp, fl = sp.fl;
    let tx, ty;
    const L0 = this.leader;
    if (L0 && L0.state !== 'gone' && !this.goal) {
      tx = L0.x - L0.dir * this.off[0] * s; ty = L0.y + this.off[1] * s;
      if (L0.state === 'land' || L0.state === 'perched') this._joinLeader();
      else if (L0.goal && L0.goal.type === 'exit' && (L0.x < -L0.L * 2 || L0.x > fx.W + L0.L * 2)) this.plan(false);
    } else if (L0 && L0.state === 'gone' && !this.goal) this.plan(false);
    if (this.goal) {
      if (this.way.length) { tx = this.way[0][0]; ty = this.way[0][1]; }
      else if (this.goal.type === 'perch') { const p = this._perchPoint(); if (!p) { this.fx.release(this); this.plan(false); return; } tx = p.x; ty = p.y; }
      else { tx = this.goal.x; ty = this.goal.y; }
    }
    if (tx == null) { tx = this.x + this.dir * 200 * s; ty = this.y; }
    const dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy) || 1;
    let spd = fl.speed * s * this.speedMul;
    const finalApproach = this.goal && this.goal.type === 'perch' && !this.way.length;
    if (finalApproach) spd *= clamp(d / (180 * s), 0.28, 1);
    if (fl.style === 'hover' && finalApproach && d < 90 * s) spd *= 0.6;
    const ag = fl.agility || 2.2;
    this.vx += ((dx / d) * spd - this.vx) * Math.min(1, dt * ag);
    this.vy += ((dy / d) * spd - this.vy) * Math.min(1, dt * ag);
    // flight styles
    this.cyc -= dt;
    switch (fl.style) {
      case 'bound':
        if (this.flapping && this.cyc <= 0) { this.flapping = false; this.cyc = rand(0.2, 0.45); }
        else if (!this.flapping && this.cyc <= 0) { this.flapping = true; this.cyc = rand(3, 6) / fl.hz; }
        if (!this.flapping && !finalApproach) this.vy += 170 * s * dt; else if (this.flapping) this.vy -= 50 * s * dt;
        break;
      case 'glide': case 'swoop':
        if (this.flapping && this.cyc <= 0) { this.flapping = false; this.gliding = true; this.cyc = fl.style === 'swoop' ? rand(0.6, 1.5) : rand(0.9, 2.2); }
        else if (!this.flapping && this.cyc <= 0) { this.flapping = true; this.gliding = false; this.cyc = rand(2.5, 5) / fl.hz; }
        if (this.gliding) this.vy += 22 * s * dt;
        if (fl.style === 'swoop') { const k = Math.sin(t * 1.25 + this.ph) * 150 * s * dt; this.vx += (-this.vy / d) * k * 0.4; this.vy += k; }
        break;
      case 'undulate':
        if (this.flapping && this.cyc <= 0) { this.flapping = false; this.cyc = rand(0.25, 0.6); }
        else if (!this.flapping && this.cyc <= 0) { this.flapping = true; this.cyc = rand(1.5, 3.5) / fl.hz; }
        this.vy += (this.flapping ? -70 : 110) * s * dt;
        break;
      case 'hover':
        this.flapping = true;
        if (finalApproach && d < 90 * s) this.vy += Math.sin(t * 9 + this.ph) * 60 * s * dt;
        break;
      default: this.flapping = true;
    }
    if (finalApproach) this.flapping = true;
    if (this.goal && this.goal.type !== 'exit' && this.y < 26 * s) this.vy += (26 * s - this.y) * 5 * dt;
    if (this.y > fx.H * 0.88) this.vy -= (this.y - fx.H * 0.88) * 5 * dt;
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (Math.abs(this.vx) > 14 * s) this.dir = this.vx > 0 ? 1 : -1;
    if (this.way.length && Math.hypot(this.way[0][0] - this.x, this.way[0][1] - this.y) < 55 * s) this.way.shift();
    if (finalApproach) {
      const p = this._perchPoint();
      if (p && Math.hypot(p.x - this.x, p.y - this.y) < Math.max(20 * s, this.L * 0.85)) {
        this.state = 'land'; this.landT = 0; this.landFrom = [this.x, this.y]; this.landDur = rand(0.38, 0.6);
        this.dir = p.x >= this.x ? 1 : -1;
      }
    }
    if (this.goal && this.goal.type === 'exit' && (this.x < -this.L * 3.5 || this.x > fx.W + this.L * 3.5 || this.y < -this.L * 3)) this.state = 'gone';
    if (this.x < -fx.W || this.x > fx.W * 2 || this.y > fx.H * 1.5 || this.y < -fx.H) this.state = 'gone';
  }

  _joinLeader() {
    const fx = this.fx, L0 = this.leader, g = L0.goal;
    if (!g || g.type !== 'perch') { this.plan(false); return; }
    for (let k = 0; k < 6; k++) {
      const ox = g.ox + (Math.random() < 0.5 ? -1 : 1) * rand(1.1, 2.4) * this.L;
      const m = Math.max(g.cs.rad, 10 * fx.s) + 10 * fx.s;
      if (ox < m || ox > g.cs.r.width - m || !fx.isFree(g.cs, ox, this.L * 0.45)) continue;
      this.goal = { type: 'perch', cs: g.cs, ox };
      fx.occupy(g.cs, ox - this.L * 0.5, ox + this.L * 0.5, this);
      this.way = [];
      return;
    }
    this.plan(false);
  }

  _land(dt) {
    const s = this.fx.s;
    this.landT += dt;
    const u = clamp(this.landT / this.landDur, 0, 1), e = 1 - Math.pow(1 - u, 3);
    const p = this._perchPoint();
    if (!p) { this.state = 'fly'; this.fx.release(this); this.plan(false); return; }
    this.x = lerp(this.landFrom[0], p.x, e);
    this.y = lerp(this.landFrom[1], p.y, e) - Math.sin(u * Math.PI) * 6 * s;
    if (u >= 1) {
      this.state = 'perched';
      this.perchT = rand(this.sp.perch.t[0], this.sp.perch.t[1]);
      this.vx = 0; this.vy = 0;
      this._snowPuff(4);
    }
  }

  _perched(dt, t) {
    const fx = this.fx, s = fx.s, sp = this.sp, g = this.goal;
    const p = this._perchPoint();
    if (!p) { this.takeoff(false); return; }
    let hy = 0;
    if (this.hop) {
      const h = this.hop;
      h.t += dt;
      const u = clamp(h.t / h.d, 0, 1);
      g.ox = lerp(h.from, h.to, u);
      hy = -Math.sin(u * Math.PI) * 6 * s * (this.L / (30 * s));
      if (u >= 1) { this.hop = null; fx.release(this); fx.occupy(g.cs, g.ox - this.L * 0.5, g.ox + this.L * 0.5, this); }
    }
    const pp = this._perchPoint(), ft = this._perchFoot();
    this.footX = ft.x; this.footY = ft.y; this.hopLift = clamp(-hy / (6 * s), 0, 1);
    if (sp.perch.owl) { this.front = true; this.frontK = Math.min(1, this.frontK + dt * 4); this.x = ft.x; this.y = ft.y; }
    else { this.x = pp.x; this.y = pp.y + hy; }
    this.breathPh += dt * (sp.perch.owl ? 1.6 : 2.6);
    this.ruffleT -= dt;
    if (this.ruffleT <= 0) { this.ruffle = 0.35; this.ruffleT = rand(8, 22); }
    if (this.ruffle > 0) this.ruffle -= dt;
    if (sp.perch.owl) {
      this.turnT -= dt;
      if (this.turnT <= 0) { this.turnTarget = pick([-1, -0.6, 0, 0, 0, 0.55, 1]); this.turnT = rand(1.2, 4.5); }
      this.turn += (this.turnTarget - this.turn) * Math.min(1, dt * 7);
      this.tiltT -= dt;
      if (this.tiltT <= 0) { this.tiltTarget = Math.random() < 0.45 ? rand(-0.38, 0.38) : 0; this.tiltT = rand(1.5, 4.5); }
      this.tilt += (this.tiltTarget - this.tilt) * Math.min(1, dt * 4);
      this.bobT -= dt;
      if (this.bobT <= 0) { this.bobA = 1; this.bobT = rand(6, 16); }
      this.bobA = Math.max(0, this.bobA - dt * 1.4);
      if (this.blink > 0) this.blinkA = Math.sin(Math.PI * clamp(1 - this.blink / 0.4, 0, 1)); else this.blinkA = 0;
    }
    // behaviours
    this.blinkT -= dt;
    if (this.blinkT <= 0) { this.blink = sp.perch.owl ? 0.4 : 0.12; this.blinkT = rand(2, 6); }
    if (this.blink > 0) this.blink -= dt;
    this.lookT -= dt;
    if (this.lookT <= 0 && !sp.perch.owl) {
      if (this.look === 1 && !this.preen) { this.look = -1; this.lookT = sp.perch.owl ? rand(1.5, 4) : rand(0.35, 1.3); }
      else { this.look = 1; this.lookT = sp.perch.owl ? rand(3, 8) : rand(1.5, 5); }
    }
    if (sp.perch.flick) {
      this.flickT -= dt;
      if (this.flickT <= 0) { this.flick = 1; this.flickT = rand(1.2, 4.5); }
    }
    this.flick = Math.max(0, this.flick - dt * 4);
    this.preenT -= dt;
    if (this.preenT <= 0 && !this.hop && !sp.perch.owl) { this.preen = 1.3; this.preenT = rand(9, 20); this.look = 1; }
    if (this.preen > 0) this.preen -= dt;
    this.preenA = this.preen > 0 ? Math.min(1, Math.min(this.preen, 1.3 - this.preen) * 5) : 0;
    if (sp.perch.crest) { this.crestT -= dt; if (this.crestT <= 0) { this.crestUp = 1.6; this.crestT = rand(4, 10); } if (this.crestUp > 0) this.crestUp -= dt; this.crest += ((this.crestUp > 0 ? 1 : 0) - this.crest) * Math.min(1, dt * 6); }
    if (sp.perch.hop && !this.hop && this.preen <= 0) {
      this.hopT -= dt;
      if (this.hopT <= 0) {
        this.hopT = rand(2, 7);
        const dirH = Math.random() < 0.65 ? this.dir : -this.dir;
        const to = g.ox + dirH * rand(0.4, 1.0) * this.L;
        const m = Math.max(g.cs.rad, 10 * s) + this.L * 0.6;
        const free = !g.cs.occ.some((o) => o.owner !== this && to > o.x0 - this.L * 0.4 && to < o.x1 + this.L * 0.4);
        if (to > m && to < g.cs.r.width - m && free) { this.dir = dirH; this.hop = { from: g.ox, to, t: 0, d: 0.22 }; }
      }
    }
    if (!this.hop && !sp.perch.owl && Math.random() < dt * 0.05) this.dir = -this.dir;
    this.perchT -= dt;
    if (this.perchT <= 0) this.takeoff(true);
  }

  _anim(dt, t) {
    const fl = this.sp.fl;
    let target = 0;
    if (this.state === 'perched') {
      this.wa = 0; this.fold = 1; this.legs = 1;
      target = this.sp.perch.pitch;
    } else if (this.state === 'land') {
      this.ph += TAU * fl.hz * 1.3 * dt;
      this.wa = 0.95 + 0.38 * Math.sin(this.ph); this.wf = 1; this.fold = 0;
      this.legs = Math.min(1, this.legs + dt * 4);
      target = -0.55;
    } else {
      if (this.flapping) {
        this.ph += TAU * fl.hz * dt;
        this.wa = 0.18 + fl.amp * Math.sin(this.ph);
        this.wf = 1 - (1 - fl.upFold) * Math.max(0, Math.cos(this.ph));
        this.fold = Math.max(0, this.fold - dt * 9);
      } else if (this.gliding) {
        this.wa = 0.12 + Math.sin(t * 1.3 + this.ph) * 0.03; this.wf = 1; this.fold = Math.max(0, this.fold - dt * 9);
      } else {
        this.fold = Math.min(1, this.fold + dt * 12); this.wa = 0.1;
      }
      this.legs = Math.max(0, this.legs - dt * 3);
      target = clamp(Math.atan2(this.vy, Math.abs(this.vx) + 1) * 0.75, -0.5, 0.55);
    }
    this.pitch += (target - this.pitch) * Math.min(1, dt * 6);
  }
}

/* ── drawing ── */

function birdBody(ctx, b) {
  const sp = b.sp, B = sp.body, h = B.h || 1;
  ctx.beginPath();
  ctx.moveTo(-0.33, -0.03 * h);
  ctx.bezierCurveTo(-0.18, -0.17 * h, 0.06, -0.19 * h, 0.2, -0.12 * h);
  ctx.bezierCurveTo(0.29, -0.07 * h, 0.31, 0.04 * h, 0.22, 0.1 * h);
  ctx.bezierCurveTo(0.1, 0.18 * h, -0.12, 0.17 * h, -0.24, 0.09 * h);
  ctx.bezierCurveTo(-0.29, 0.06 * h, -0.33, 0.02 * h, -0.33, -0.03 * h);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -0.18 * h, 0, 0.16 * h);
  g.addColorStop(0, B.back); g.addColorStop(0.45, B.back); g.addColorStop(1, B.belly);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  const lit = ctx.createLinearGradient(0, -0.2 * h, 0, 0.18 * h);
  lit.addColorStop(0, 'rgba(255,255,255,0.2)'); lit.addColorStop(0.4, 'rgba(255,255,255,0)');
  lit.addColorStop(0.75, 'rgba(0,0,0,0)'); lit.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = lit; ctx.fillRect(-0.45, -0.3 * h, 0.9, 0.55 * h);
  if (B.sheen) { ctx.fillStyle = B.sheen; ctx.globalAlpha = 0.32; ctx.beginPath(); ctx.ellipse(-0.02, -0.12 * h, 0.2, 0.05 * h, -0.08, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  if (B.scaly) { ctx.strokeStyle = 'rgba(230,220,200,0.22)'; ctx.lineWidth = 0.012; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(0.12 - i * 0.07, 0.02 + (i % 2) * 0.03, 0.04, 0.2, Math.PI - 0.2); ctx.stroke(); } }
  if (B.bars) { ctx.strokeStyle = 'rgba(110,85,60,0.55)'; ctx.lineWidth = 0.018; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0.16 - i * 0.07, 0.02 + i * 0.012); ctx.lineTo(0.11 - i * 0.07, 0.06 + i * 0.012); ctx.stroke(); } }
  if (B.bib) { ctx.fillStyle = B.bib; ctx.beginPath(); ctx.ellipse(0.2, -0.01, 0.1, 0.13, 0.3, 0, TAU); ctx.fill(); }
  if (B.vent) { ctx.fillStyle = B.vent; ctx.beginPath(); ctx.ellipse(-0.24, 0.07 * h, 0.08, 0.045, 0.3, 0, TAU); ctx.fill(); }
  ctx.restore();
}

function birdTail(ctx, b) {
  const sp = b.sp, T = sp.tail, perched = b.state === 'perched';
  // positive = tail lower than the body line; flicks lift it
  let ang = perched ? T.angle : 0.06 + (b.state === 'land' ? 0.3 : 0);
  ang -= b.flick * (T.type === 'cocked' ? 0.35 : 0.5);
  const spread = b.state === 'land' ? 1.7 : perched ? 0.85 : 1.15;
  const len = T.len;
  ctx.save();
  ctx.translate(-0.31, 0);
  ctx.rotate(-ang);
  ctx.fillStyle = T.color;
  ctx.beginPath();
  switch (T.type) {
    case 'long':
      ctx.moveTo(0, -0.04); ctx.quadraticCurveTo(-len * 0.5, -0.05 * spread, -len, -0.01); ctx.lineTo(-len, 0.01); ctx.quadraticCurveTo(-len * 0.5, 0.05 * spread, 0, 0.045);
      break;
    case 'fork':
      ctx.moveTo(0, -0.035); ctx.quadraticCurveTo(-len * 0.6, -0.05 * spread, -len, -0.09 * spread); ctx.lineTo(-len * 0.88, -0.055 * spread); ctx.lineTo(-len * 0.7, -0.005);
      ctx.lineTo(-len * 0.88, 0.06 * spread); ctx.lineTo(-len, 0.1 * spread); ctx.quadraticCurveTo(-len * 0.6, 0.06 * spread, 0, 0.04);
      break;
    case 'swallow':
      ctx.moveTo(0, -0.035); ctx.lineTo(-len, -0.07 * spread); ctx.lineTo(-len * 0.6, 0); ctx.lineTo(-len, 0.075 * spread); ctx.lineTo(0, 0.04);
      break;
    default: {
      const w = T.type === 'short' ? 0.045 : 0.05;
      ctx.moveTo(0, -0.04); ctx.lineTo(-len, -w * spread); ctx.quadraticCurveTo(-len - 0.03, 0.005, -len, (w + 0.005) * spread); ctx.lineTo(0, 0.045);
    }
  }
  ctx.closePath();
  ctx.fill();
  if (T.tip) { ctx.save(); ctx.clip(); ctx.fillStyle = T.tip; ctx.fillRect(-len - 0.05, -0.2, 0.06, 0.4); ctx.restore(); }
  if (T.band) { ctx.save(); ctx.clip(); ctx.fillStyle = T.band; ctx.fillRect(-len * 0.62, -0.2, len * 0.14, 0.4); ctx.restore(); }
  if (T.type === 'swallow') {
    ctx.strokeStyle = T.color; ctx.lineWidth = 0.012;
    ctx.beginPath(); ctx.moveTo(-len, -0.07 * spread); ctx.lineTo(-len - 0.32, -0.1 * spread); ctx.moveTo(-len, 0.075 * spread); ctx.lineTo(-len - 0.32, 0.11 * spread); ctx.stroke();
  }
  if (T.type === 'pins') {
    ctx.strokeStyle = T.color; ctx.lineWidth = 0.014;
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(-len - T.pins, 0.005); ctx.stroke();
  }
  if (T.type === 'fork') {
    ctx.strokeStyle = T.color; ctx.lineWidth = 0.016;
    ctx.beginPath(); ctx.moveTo(-len, -0.09 * spread); ctx.quadraticCurveTo(-len - 0.05, -0.12 * spread, -len - 0.03, -0.15 * spread);
    ctx.moveTo(-len, 0.1 * spread); ctx.quadraticCurveTo(-len - 0.05, 0.13 * spread, -len - 0.03, 0.16 * spread); ctx.stroke();
  }
  ctx.restore();
}

function birdLegs(ctx, b) {
  const sp = b.sp, Lg = sp.legs, [rx, ry] = [0.03, 0.11 * (sp.body.h || 1)];
  const perched = b.state === 'perched';
  const k = perched ? 1 : b.legs;
  if (k <= 0.02) return;
  const len = Lg.len * k * (perched ? (Lg.crouch || 0.7) : 1);
  const lean = perched ? 0.12 : 0.45;
  ctx.strokeStyle = Lg.color;
  for (const dx of [-0.035, 0.03]) {
    ctx.save();
    ctx.translate(rx + dx, ry);
    ctx.rotate(-b.pitch + lean);
    ctx.lineWidth = 0.026;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke();
    ctx.translate(0, len);
    ctx.rotate(-lean);                       // toes lie along the edge
    ctx.lineWidth = 0.019;
    ctx.beginPath();
    if (Lg.zygo) {
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.04, 0, 0.055, 0.02);
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.03, 0.005, 0.04, 0.026);
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.035, 0, -0.05, 0.02);
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.025, 0.005, -0.035, 0.026);
    } else {
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.05, -0.002, 0.07, 0.02);     // front toes curl over the edge
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.035, 0.002, 0.05, 0.026);
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.035, -0.002, -0.05, 0.016); // hind toe
    }
    ctx.stroke();
    ctx.restore();
  }
  if (perched) {
    // belly feathers fluffed over the top of the legs
    ctx.fillStyle = sp.body.belly;
    ctx.beginPath(); ctx.ellipse(rx, ry + 0.05, 0.09, 0.045, 0, 0, TAU); ctx.fill();
  }
}

function birdFoldedWing(ctx, b) {
  const W = b.sp.wing, ext = W.tipExt || 0;
  ctx.beginPath();
  ctx.moveTo(0.15, -0.1);
  ctx.bezierCurveTo(0.03, -0.165, -0.18, -0.145, -0.33 - ext, -0.05);
  ctx.bezierCurveTo(-0.22, 0.02, -0.04, 0.065, 0.11, 0.035);
  ctx.closePath();
  const g = ctx.createLinearGradient(0.12, 0, -0.34 - ext, 0);
  g.addColorStop(0, W.coverts || W.color); g.addColorStop(0.35, W.color); g.addColorStop(1, W.dark);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 0.01;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-0.04 - i * 0.03, -0.07 + i * 0.022); ctx.quadraticCurveTo(-0.16 - i * 0.03, -0.07 + i * 0.022, -0.3 - ext, -0.04 + i * 0.012); ctx.stroke(); }
  if (W.patch) { ctx.fillStyle = W.patch; ctx.beginPath(); ctx.ellipse(-0.13, -0.035, 0.035, 0.018, -0.15, 0, TAU); ctx.fill(); }
  if (W.shoulder) { ctx.fillStyle = W.shoulder; ctx.beginPath(); ctx.ellipse(0.05, -0.085, 0.075, 0.03, -0.25, 0, TAU); ctx.fill(); }
  if (W.bars) { ctx.fillStyle = '#f4efe6'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(0.06 - i * 0.075, -0.05, 0.016, 0.16, 0.15, 0, TAU); ctx.fill(); } }
  if (W.spots) { ctx.fillStyle = 'rgba(245,238,225,0.85)'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(0.08 - i * 0.055, -0.08 + (i % 3) * 0.04, 0.012, 0, TAU); ctx.fill(); } }
  ctx.restore();
}

function birdWing(ctx, b, near, phaseOffset) {
  const W = b.sp.wing;
  let th = b.wa, f = b.wf;
  if (phaseOffset) { th = 0.18 + b.sp.fl.amp * Math.sin(b.ph + phaseOffset); f = 1 - (1 - b.sp.fl.upFold) * Math.max(0, Math.cos(b.ph + phaseOffset)); }
  const span = W.span, chord = W.chord;
  const SX = near ? 0.06 : 0.08, SY = near ? -0.09 : -0.11;
  const persp = near ? 0.2 : -0.15;
  const ct = Math.cos(th), st = Math.sin(th);
  const P = (s0, c0) => {
    const se = s0 <= 0.45 ? s0 : 0.45 + (s0 - 0.45) * f;
    const ce = c0 * chord - (1 - f) * 0.25 * Math.max(0, s0 - 0.45);
    return [SX + ce + se * span * ct * 0.05, SY - se * span * st + se * span * ct * persp];
  };
  const pts = W.shape === 'point' ? WING_POINT : WING_ROUND;
  ctx.beginPath();
  pts.forEach(([a, c], i) => { const [x, y] = P(a, c); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  ctx.closePath();
  const [tx, ty] = P(1, -0.1);
  const g = ctx.createLinearGradient(SX, SY, tx, ty);
  if (near) { g.addColorStop(0, W.coverts || W.color); g.addColorStop(0.4, W.color); g.addColorStop(1, W.dark); }
  else { g.addColorStop(0, shade(W.color.length === 7 ? W.color : '#333333', -0.3)); g.addColorStop(1, W.dark); }
  ctx.fillStyle = g;
  ctx.fill();
  if (!near) return;
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 0.009;
  for (let i = 0; i < 5; i++) { const s1 = 0.55 + i * 0.09; const [x0, y0] = P(s1, 0.02); const [x1, y1] = P(s1 - 0.04, -0.24); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  if (W.patch) {
    ctx.fillStyle = W.patch; ctx.beginPath();
    [[0.55, -0.03], [0.74, -0.05], [0.74, -0.16], [0.55, -0.18]].forEach(([a, c], i) => { const [x, y] = P(a, c); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.fill();
  }
  if (W.bars) {
    ctx.fillStyle = '#f4efe6';
    for (const s1 of [0.22, 0.4, 0.58, 0.76]) { ctx.beginPath(); [[s1, 0.1], [s1 + 0.07, 0.1], [s1 + 0.07, -0.3], [s1, -0.3]].forEach(([a, c], i) => { const [x, y] = P(a, c); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.fill(); }
  }
  if (W.spots) { ctx.fillStyle = 'rgba(245,238,225,0.8)'; for (let i = 0; i < 6; i++) { const [x, y] = P(0.2 + i * 0.12, -0.05 - (i % 2) * 0.07); ctx.beginPath(); ctx.arc(x, y, 0.013, 0, TAU); ctx.fill(); } }
  ctx.restore();
}

function birdHead(ctx, b) {
  const sp = b.sp, H = sp.head, E = sp.eye, K = sp.beak;
  const hr = H.r, hx = H.x != null ? H.x : 0.26, hy = H.y != null ? H.y : -0.13;
  ctx.save();
  const pa = b.preenA || 0;
  ctx.translate(hx - 0.12 * pa, hy + 0.1 * pa);
  ctx.rotate(1.1 * pa);
  if (b.look < 0) ctx.scale(-1, 1);
  const marks = H.marks || [];
  // crest behind the head
  if (H.crest === 'bulbul') {
    ctx.fillStyle = H.color;
    ctx.beginPath(); ctx.moveTo(hr * 0.35, -hr * 0.85); ctx.quadraticCurveTo(-hr * 0.1, -hr * 1.9, -hr * 0.65, -hr * 1.7); ctx.quadraticCurveTo(-hr * 0.6, -hr * 1.0, -hr * 0.75, -hr * 0.45); ctx.closePath(); ctx.fill();
  } else if (H.crest === 'hoopoe') {
    const up = b.crest || 0;
    for (let i = 0; i < 7; i++) {
      const a = lerp(-2.95 + i * 0.07, -2.7 + i * 0.27, up), len = hr * lerp(1.15, 1.55, up) * (1 - Math.abs(i - 3) * 0.04);
      ctx.save(); ctx.translate(-hr * 0.05, -hr * 0.65); ctx.rotate(a);
      ctx.fillStyle = '#e0a060'; ctx.beginPath(); ctx.ellipse(len * 0.5, 0, len * 0.5, hr * 0.12, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f5efe3'; ctx.beginPath(); ctx.ellipse(len * 0.86, 0, len * 0.06, hr * 0.1, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.ellipse(len * 0.96, 0, len * 0.07, hr * 0.1, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
  // head
  const g = ctx.createRadialGradient(-hr * 0.2, -hr * 0.35, hr * 0.1, 0, 0, hr * 1.15);
  g.addColorStop(0, shade(H.color, 0.18)); g.addColorStop(1, H.color);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, hr, 0, TAU); ctx.fill();
  if (sp.body.sheen) { ctx.fillStyle = sp.body.sheen; ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.ellipse(-hr * 0.1, -hr * 0.45, hr * 0.6, hr * 0.28, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, hr, 0, TAU); ctx.clip();
  if (marks.includes('crown')) { ctx.fillStyle = H.crown; ctx.beginPath(); ctx.ellipse(-hr * 0.15, -hr * 0.75, hr * 0.95, hr * 0.55, 0, 0, TAU); ctx.fill(); }
  if (marks.includes('nape')) { ctx.fillStyle = 'rgba(120,200,230,0.45)'; ctx.beginPath(); ctx.ellipse(-hr * 0.75, -hr * 0.1, hr * 0.5, hr * 0.8, 0, 0, TAU); ctx.fill(); }
  if (marks.includes('throat')) { ctx.fillStyle = H.throat; ctx.beginPath(); ctx.ellipse(hr * 0.35, hr * 0.75, hr * 0.7, hr * 0.5, 0, 0, TAU); ctx.fill(); }
  if (marks.includes('forehead')) { ctx.fillStyle = H.throat; ctx.beginPath(); ctx.ellipse(hr * 0.85, -hr * 0.2, hr * 0.28, hr * 0.22, 0, 0, TAU); ctx.fill(); }
  if (marks.includes('stripe')) { ctx.strokeStyle = '#111'; ctx.lineWidth = hr * 0.32; ctx.beginPath(); ctx.moveTo(hr * 1.0, hr * 0.02); ctx.lineTo(-hr * 0.8, -hr * 0.12); ctx.stroke(); }
  if (marks.includes('disc')) { ctx.fillStyle = '#e8ddca'; ctx.beginPath(); ctx.ellipse(hr * 0.45, hr * 0.08, hr * 0.55, hr * 0.6, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = hr * 0.12; ctx.beginPath(); ctx.arc(hr * 0.42, -hr * 0.05, hr * 0.38, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke(); }
  if (marks.includes('spots')) { ctx.fillStyle = 'rgba(250,245,235,0.9)'; [[-0.55, -0.45], [-0.2, -0.75], [-0.75, 0.05], [-0.45, 0.35], [0.05, -0.85]].forEach(([a, c]) => { ctx.beginPath(); ctx.arc(a * hr, c * hr, hr * 0.07, 0, TAU); ctx.fill(); }); }
  ctx.restore();
  if (marks.includes('ring')) {
    ctx.lineWidth = hr * 0.14;
    ctx.strokeStyle = '#141414'; ctx.beginPath(); ctx.arc(0.0, 0.0, hr * 1.0, Math.PI * 0.22, Math.PI * 0.95); ctx.stroke();
    ctx.strokeStyle = '#f48fb1'; ctx.beginPath(); ctx.arc(0.0, 0.0, hr * 1.12, Math.PI * 0.55, Math.PI * 1.15); ctx.stroke();
  }
  // beak
  const bx = hr * 0.82, by = hr * 0.12, len = K.len;
  ctx.fillStyle = K.color;
  ctx.beginPath();
  switch (K.type) {
    case 'curved':
      ctx.moveTo(bx - 0.005, by - 0.024); ctx.quadraticCurveTo(bx + len * 0.6, by - 0.03, bx + len * 0.95, by + len * 0.34);
      ctx.quadraticCurveTo(bx + len * 0.5, by + 0.012, bx - 0.005, by + 0.024); break;
    case 'pointed':
      ctx.moveTo(bx - 0.005, by - 0.028); ctx.quadraticCurveTo(bx + len * 0.6, by - 0.02, bx + len, by + len * 0.16);
      ctx.quadraticCurveTo(bx + len * 0.5, by + 0.018, bx - 0.005, by + 0.026); break;
    case 'dagger':
      ctx.moveTo(bx - 0.01, by - 0.05); ctx.lineTo(bx + len, by + 0.012); ctx.lineTo(bx - 0.01, by + 0.052); break;
    case 'hook':
      ctx.moveTo(bx - 0.02, by - 0.055); ctx.quadraticCurveTo(bx + 0.11, by - 0.07, bx + 0.085, by + 0.075); ctx.quadraticCurveTo(bx + 0.05, by + 0.02, bx - 0.01, by + 0.03); ctx.closePath();
      ctx.moveTo(bx - 0.005, by + 0.03); ctx.quadraticCurveTo(bx + 0.05, by + 0.035, bx + 0.045, by + 0.07); ctx.quadraticCurveTo(bx + 0.01, by + 0.075, bx - 0.005, by + 0.055); break;
    case 'owl':
      ctx.moveTo(bx - 0.03, by - 0.02); ctx.quadraticCurveTo(bx + 0.03, by - 0.01, bx + 0.01, by + 0.05); ctx.lineTo(bx - 0.03, by + 0.02); break;
    default: {
      const th = K.type === 'cone' ? 0.036 : K.type === 'thin' ? 0.024 : 0.026;
      ctx.moveTo(bx - 0.005, by - th); ctx.quadraticCurveTo(bx + len * 0.6, by - th * 0.75, bx + len, by + 0.004); ctx.quadraticCurveTo(bx + len * 0.6, by + th * 0.8, bx - 0.005, by + th);
    }
  }
  ctx.closePath();
  ctx.fill();
  if (K.type !== 'owl' && K.type !== 'hook') { ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.moveTo(bx, by + 0.002); ctx.lineTo(bx + len * 0.7, by + (K.type === 'curved' ? len * 0.12 : 0.003)); ctx.stroke(); }
  // eye
  const ex = hr * (sp.perch.owl ? 0.42 : 0.36), ey = -hr * (sp.perch.owl ? 0.02 : 0.12), er = E.size;
  if (E.skin) { ctx.fillStyle = E.skin; ctx.beginPath(); ctx.ellipse(ex - er * 0.6, ey + er * 0.2, er * 2.1, er * 1.6, -0.2, 0, TAU); ctx.fill(); }
  if (b.blink > 0) {
    ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = er * 0.5;
    ctx.beginPath(); ctx.moveTo(ex - er, ey); ctx.quadraticCurveTo(ex, ey + er * 0.6, ex + er, ey); ctx.stroke();
  } else {
    if (E.iris) { ctx.fillStyle = E.iris; ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.fill(); ctx.fillStyle = '#0b0b0b'; ctx.beginPath(); ctx.arc(ex + er * 0.12, ey, er * 0.55, 0, TAU); ctx.fill(); }
    else { ctx.fillStyle = '#0b0b0b'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(ex + er * 0.3, ey - er * 0.35, er * 0.3, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawPerchShadow(ctx, b) {
  if (b.state !== 'perched' || b.footX == null) return;
  const L = b.L, w = L * (b.front ? 0.42 : 0.36), a = 1 - b.hopLift * 0.7;
  const sh = glowSprite('0,0,0');
  ctx.save();
  ctx.globalAlpha = 0.5 * a;                                   // contact shadow on the edge
  ctx.drawImage(sh, b.footX - w, b.footY - L * 0.05, w * 2, L * 0.1);
  ctx.globalAlpha = 0.22 * a;                                  // soft shade on the card face below
  ctx.drawImage(sh, b.footX - w * 1.2, b.footY - L * 0.02, w * 2.4, L * 0.32);
  ctx.restore();
}

function drawOwletFront(ctx, b) {
  const L = b.L, tr = b.turn || 0;
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(L * (0.35 + 0.65 * b.frontK), L);
  const br = Math.sin(b.breathPh || 0), sh = b.ruffle > 0 ? Math.sin(b.ruffle * 45) * 0.04 * (b.ruffle / 0.35) : 0;
  ctx.scale(1 + br * 0.008 + sh, 1 + br * 0.014 - sh);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // tail tip behind the feet
  ctx.fillStyle = '#5c4b3a';
  ctx.beginPath(); ctx.moveTo(-0.07, -0.08); ctx.lineTo(0.07, -0.08); ctx.lineTo(0.045, 0.06); ctx.lineTo(-0.045, 0.06); ctx.closePath(); ctx.fill();
  // body
  const g = ctx.createRadialGradient(-0.05, -0.45, 0.05, 0, -0.36, 0.42);
  g.addColorStop(0, '#8d7963'); g.addColorStop(1, '#5f4e3d');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -0.36, 0.31, 0.37, 0, 0, TAU); ctx.fill();
  const bg = ctx.createLinearGradient(0, -0.6, 0, -0.02);
  bg.addColorStop(0, '#f1e9db'); bg.addColorStop(1, '#d9ccb5');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, -0.31, 0.24, 0.29, 0, 0, TAU); ctx.fill();
  // mottled brown streaks on the breast
  ctx.fillStyle = 'rgba(122,96,70,0.7)';
  for (let row = 0; row < 6; row++) {
    const y = -0.52 + row * 0.072, half = 0.2 * Math.sqrt(Math.max(0, 1 - Math.pow((y + 0.31) / 0.3, 2)));
    for (let i = 0; i < 5; i++) {
      const x = -half + ((i + 0.5 + ((row % 2) ? 0.5 : 0)) / 5.5) * half * 2;
      if (Math.abs(x) > half) continue;
      ctx.beginPath(); ctx.ellipse(x, y + ((i * 7 + row * 3) % 5) * 0.004, 0.022, 0.012, (i - 2) * 0.15, 0, TAU); ctx.fill();
    }
  }
  // folded wings at the sides
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(d * 0.235, -0.35); ctx.rotate(d * 0.12);
    const wg = ctx.createLinearGradient(0, -0.3, 0, 0.3); wg.addColorStop(0, '#7b6751'); wg.addColorStop(1, '#55452f');
    ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(0, 0, 0.11, 0.3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(246,240,228,0.85)';
    [[0, -0.18], [-0.03, -0.07], [0.03, 0.02], [0, 0.11], [-0.03, 0.19]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 0.016, 0, TAU); ctx.fill(); });
    ctx.restore();
  }
  // feathered feet gripping the edge, talons over the front
  for (const d of [-1, 1]) {
    ctx.fillStyle = '#e4d7bf'; ctx.beginPath(); ctx.ellipse(d * 0.085, -0.035, 0.055, 0.042, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#34302b'; ctx.lineWidth = 0.02;
    for (const tx of [-0.035, 0, 0.035]) { const x0 = d * 0.085 + tx; ctx.beginPath(); ctx.moveTo(x0, -0.01); ctx.quadraticCurveTo(x0 + tx * 0.4, 0.008, x0 + tx * 0.5, 0.032); ctx.stroke(); }
  }
  // head: swivels (features slide and the far side narrows), tilts and bobs
  ctx.save();
  ctx.translate(0, -0.75 - Math.sin((1 - b.bobA) * Math.PI * 4) * 0.035 * b.bobA);
  ctx.rotate(b.tilt || 0);
  const hg = ctx.createRadialGradient(-0.07, -0.1, 0.03, 0, 0, 0.3);
  hg.addColorStop(0, '#907c65'); hg.addColorStop(1, '#675543');
  ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(0, 0, 0.28, 0.255, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.28, 0.255, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(248,243,232,0.9)';
  [[-0.16, -0.15], [-0.06, -0.2], [0.05, -0.21], [0.15, -0.15], [-0.22, -0.04], [0.22, -0.04], [0, -0.12], [-0.11, -0.08], [0.11, -0.08]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x + tr * 0.05, y, 0.016, 0, TAU); ctx.fill(); });
  const fx = tr * 0.075;
  ctx.strokeStyle = '#f6f1e6'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(fx, 0.09, 0.12, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();   // white throat band
  for (const d of [-1, 1]) {
    const sc = 1 - Math.max(0, d * tr) * 0.4;
    const ex = fx + d * 0.105 * (1 - 0.2 * Math.abs(tr)) * (d * tr > 0 ? 1.05 : 0.92), ey = 0.01;
    ctx.fillStyle = '#e8ddc9'; ctx.beginPath(); ctx.ellipse(ex, ey + 0.005, 0.115 * sc, 0.125, 0, 0, TAU); ctx.fill();   // facial disc
    ctx.strokeStyle = '#fbf8f1'; ctx.lineWidth = 0.036;                                                           // white brow
    ctx.beginPath(); ctx.moveTo(ex + d * 0.1 * sc, ey - 0.085); ctx.quadraticCurveTo(ex, ey - 0.135, fx + d * 0.012, ey - 0.03); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 0.068 * sc, 0.068, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = '#f5cf2f'; ctx.fillRect(ex - 0.08, ey - 0.08, 0.16, 0.16);
    ctx.fillStyle = '#0d0b08'; ctx.beginPath(); ctx.ellipse(ex + tr * 0.012, ey + 0.004, 0.04 * sc, 0.042, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(ex - 0.018 * sc, ey - 0.022, 0.013, 0, TAU); ctx.fill();
    if (b.blinkA > 0) { ctx.fillStyle = '#76634f'; ctx.fillRect(ex - 0.08, ey - 0.075, 0.16, 0.15 * b.blinkA); }   // eyelid
    ctx.restore();
    ctx.strokeStyle = 'rgba(80,60,20,0.5)'; ctx.lineWidth = 0.008; ctx.beginPath(); ctx.ellipse(ex, ey, 0.068 * sc, 0.068, 0, 0, TAU); ctx.stroke();
  }
  ctx.fillStyle = '#d9c58b';
  ctx.beginPath(); ctx.moveTo(fx - 0.026, 0.045); ctx.lineTo(fx + 0.026, 0.045); ctx.quadraticCurveTo(fx + 0.012, 0.1, fx, 0.118); ctx.quadraticCurveTo(fx - 0.012, 0.1, fx - 0.026, 0.045); ctx.fill();
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

function drawBird(ctx, b) {
  drawPerchShadow(ctx, b);
  if (b.front) { drawOwletFront(ctx, b); return; }
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(b.dir * b.L, b.L);
  ctx.rotate(b.pitch);
  if (b.state === 'perched') {
    const br = Math.sin(b.breathPh || 0), sh = b.ruffle > 0 ? Math.sin(b.ruffle * 45) * 0.05 * (b.ruffle / 0.35) : 0;
    ctx.scale(1 + br * 0.008 + sh, 1 + br * 0.014 - sh * 0.6);
  }
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const flying = b.state !== 'perched';
  const open = flying && b.fold < 0.5;
  const hover = b.sp.fl.style === 'hover' && flying && b.flapping;
  if (open) { if (hover) { ctx.globalAlpha = 0.35; birdWing(ctx, b, false, Math.PI * 0.9); ctx.globalAlpha = 1; } birdWing(ctx, b, false); }
  birdTail(ctx, b);
  birdLegs(ctx, b);
  birdBody(ctx, b);
  if (!open) birdFoldedWing(ctx, b);
  birdHead(ctx, b);
  if (open) { birdWing(ctx, b, true); if (hover) { ctx.globalAlpha = 0.35; birdWing(ctx, b, true, Math.PI * 0.9); ctx.globalAlpha = 1; } }
  ctx.restore();
}

class BirdSystem {
  constructor(fx) { this.fx = fx; this.birds = []; this.next = 2; }
  reset() { this.birds.forEach((b) => this.fx.release(b)); this.birds = []; this.next = 2; }
  busy() { return this.birds.length > 0; }
  timeOfDay() {
    const sun = this.fx.hass && this.fx.hass.states['sun.sun'];
    if (sun && sun.attributes && sun.attributes.elevation != null) {
      const el = +sun.attributes.elevation, rising = !!sun.attributes.rising;
      if (el < -6) return 'night';
      if (el < 12) return rising ? 'dawn' : 'dusk';
      return 'day';
    }
    const h = new Date().getHours();
    if (h >= 19 || h < 5) return 'night';
    if (h < 8) return 'dawn';
    if (h >= 17) return 'dusk';
    return 'day';
  }
  _interval() { const bi = clamp(this.fx.eff.bird_intensity, 1, 10); return lerp(80, 10, (bi - 1) / 9) * rand(0.6, 1.4); }
  update(dt, t, allowed) {
    if (allowed) {
      this.next -= dt;
      if (this.next <= 0) { this.next = this._interval(); this._spawn(); }
    }
    for (let i = this.birds.length - 1; i >= 0; i--) {
      const b = this.birds[i];
      if (!allowed && !b._leaving) { b._leaving = true; b.leave(); }
      b.update(dt, t);
      if (b.state === 'gone') { this.fx.release(b); this.birds.splice(i, 1); }
    }
  }
  _spawn(name) {
    const fx = this.fx, e = fx.eff;
    const leaders = this.birds.filter((b) => !b.leader).length;
    const maxB = 1 + Math.floor(clamp(e.bird_intensity, 1, 10) / 3);
    if (!name && leaders >= maxB) return null;
    const tod = this.timeOfDay();
    if (!name && tod === 'night') { if (e.owls_at_night === false || Math.random() < 0.55 || this.birds.length) return null; }
    const key = name || pick(POOLS[tod]);
    const sp = SPECIES[key];
    if (!sp) return null;
    const n = Math.round(rand(sp.flock[0], sp.flock[1] + 0.49));
    const fromLeft = Math.random() < 0.5, y = rand(0.12, 0.42) * fx.H;
    const lead = new Bird(this, sp, { fromLeft, y });
    lead.plan();
    this.birds.push(lead);
    for (let i = 1; i < n; i++) {
      const f = new Bird(this, sp, { fromLeft, y: y + rand(-30, 30) * fx.s, leader: lead, off: [rand(45, 80) * i, rand(-28, 28)] });
      f.x -= (fromLeft ? 1 : -1) * rand(45, 80) * i * fx.s;
      this.birds.push(f);
    }
    return lead;
  }
  // For testing and screenshots: put a bird straight onto a perch.
  debugPerch(name, cs, ox) {
    const sp = SPECIES[name];
    if (!sp || !cs) return null;
    const b = new Bird(this, sp, { fromLeft: true, x: 0, y: 0 });
    b.goal = { type: 'perch', cs, ox };
    this.fx.occupy(cs, ox - b.L * 0.5, ox + b.L * 0.5, b);
    b.state = 'perched'; b.perchT = 1e9; b.pitch = sp.perch.pitch; b.fold = 1; b.legs = 1;
    const p = b._perchPoint(), f = b._perchFoot(); if (p) { b.x = p.x; b.y = p.y; }
    if (f) { b.footX = f.x; b.footY = f.y; }
    if (sp.perch.owl) { b.front = true; b.frontK = 1; b.x = f.x; b.y = f.y; }
    this.birds.push(b);
    return b;
  }
  draw(ctx) { for (const b of this.birds) drawBird(ctx, b); }
}
