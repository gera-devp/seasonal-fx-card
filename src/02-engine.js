
/* ───────────────────────────── Overlay engine ───────────────────────────── */

const SKIP_TAGS = new Set([
  'ha-sidebar', 'ha-more-info-dialog', 'ha-dialog', 'dialog', 'ha-toast', 'notification-manager', 'script', 'style',
  'svg', 'canvas', 'video', 'img', 'iframe', 'ha-icon', 'ha-svg-icon', 'ha-state-icon', 'ha-icon-button', 'ha-tooltip',
  'hui-dialog-edit-card', 'ha-dialog-header', 'mwc-button', 'ha-button', 'ha-list-item', 'ha-md-list-item', ELEMENT, EDITOR,
]);

class SeasonalOverlay {
  constructor() {
    this.instances = [];
    this.cfg = { ...DEFAULTS };
    this.hass = null;
    this.eff = { ...DEFAULTS };
    this.wrap = null; this.canvas = null; this.ctx = null;
    this.W = 0; this.H = 0; this.dpr = 1; this.s = 1; this.k = 1;
    this.t = 0; this.last = 0; this.raf = 0; this.idleTimer = 0; this.teardownTimer = 0;
    this.cards = []; this.decorated = []; this.byEl = new WeakMap();
    this.themeKey = null; this.theme = null; this.ts = null; this.birthdays = [];
    this.evening = false; this.birdsOn = false; this.forced = false;
    this.wind = 0; this.gust = 0; this.gustTarget = 0; this.gustLeft = 0; this.gustT = rand(10, 25);
    this._scanAt = -1e9; this._rectAt = -1e9; this._evalAt = -1e9; this._sig = '';
    this.settleCap = 12;
    this.birds = null;       // BirdSystem, created lazily (class defined later in the file)
    this._fb = (ts) => this._frame(ts);
    this._onResize = () => { this._resize(); this._scan(); };
    this._onVis = () => this._wake();
    this._fpsN = 0; this._fpsT = 0; this.fps = 0;
    this._scanPending = false; this._workMs = 0; this._renderer = null;
    // adaptive frame rate: level 0/1/2 = 60/30/20 fps, remembered across reloads
    this.perf = { level: 0, n: 0, late: 0, t0: 0, bad: 0, probe: 0, upAt: 0, backoff: 120000, warm: 0, lastRatio: 0 };
    try {
      const saved = JSON.parse(localStorage.getItem('seasonal-fx-perf-v2') || 'null');
      if (saved && Date.now() - saved.t < 86400000) { this.perf.level = clamp(saved.level | 0, 0, 2); this.perf.backoff = clamp(saved.backoff || 120000, 120000, 1800000); }
    } catch (e) { /* storage unavailable */ }
  }

  /* ── instances ── */
  attach(inst) {
    clearTimeout(this.teardownTimer);
    this.instances = this.instances.filter((i) => i !== inst);
    this.instances.push(inst);
    if (inst._config) this.cfg = inst._config;
    this._ensureCanvas();
    this._evaluate(true);
  }
  detach(inst) {
    this.instances = this.instances.filter((i) => i !== inst);
    const top = this.instances[this.instances.length - 1];
    if (top && top._config) { this.cfg = top._config; this._evaluate(true); }
    if (!this.instances.length) {
      clearTimeout(this.teardownTimer);
      this.teardownTimer = setTimeout(() => { if (!this.instances.length) this._teardown(); }, 1500);
    }
  }
  configure(inst, cfg) {
    if (this.instances[this.instances.length - 1] === inst || !this.instances.length) {
      this.cfg = cfg;
      if (this.canvas) this._evaluate(true);
    }
  }
  setHass(hass) {
    this.hass = hass;
    if (!this.canvas) return;
    const c = this.cfg, S = hass.states;
    const ids = [c.enabled_entity, c.intensity_entity, c.theme_entity, c.birds_entity, c.bird_intensity_entity, 'sun.sun']
      .concat((c.birthdays || []).map((b) => b && b.highlight_entity));
    let sig = '';
    ids.forEach((id) => { if (id && S[id]) sig += id + '=' + S[id].state + ';'; });
    if (sig !== this._sig) { this._sig = sig; this._evaluate(); }
  }

  /* ── canvas ── */
  _ensureCanvas() {
    if (this.canvas && this.wrap && this.wrap.isConnected) return;
    const ha = document.querySelector('home-assistant');
    const mount = (ha && ha.shadowRoot) || document.body;
    const wrap = document.createElement('div');
    wrap.className = 'seasonal-fx-layer';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:5;contain:strict;overflow:hidden';
    const cv = document.createElement('canvas');
    cv.style.cssText = 'width:100%;height:100%;display:block;pointer-events:none';
    wrap.appendChild(cv);
    mount.appendChild(wrap);
    this.wrap = wrap; this.canvas = cv; this.ctx = cv.getContext('2d');
    if (!this.birds) this.birds = new BirdSystem(this);
    if (!this.stories) this.stories = new StorySystem(this);
    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVis);
    // re-check the date once a minute even when nothing is animating (a festival can start at midnight)
    clearInterval(this.evalTimer);
    this.evalTimer = setInterval(() => { if (performance.now() - this._evalAt > 50000) this._evaluate(); }, 60000);
    this._resize();
  }
  _teardown() {
    cancelAnimationFrame(this.raf); this.raf = 0;
    clearTimeout(this.idleTimer);
    clearInterval(this.evalTimer);
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVis);
    if (this.wrap) this.wrap.remove();
    this.wrap = this.canvas = this.ctx = null;
    this.themeKey = null; this.theme = null; this.ts = null;
    this.cards = []; this.decorated = [];
    if (this.birds) this.birds.reset();
    if (this.stories) this.stories.reset();
  }
  _resize() {
    if (!this.canvas) return;
    this.W = window.innerWidth; this.H = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.W * this.dpr);
    this.canvas.height = Math.round(this.H * this.dpr);
    this.s = clamp(Math.min(this.H / 1080, this.W / 1600) * 1.0, 0.55, 1.6);
  }

  /* ── effective settings (config + optional entities) ── */
  _computeEff() {
    const c = this.cfg, S = (this.hass && this.hass.states) || {};
    const st = (id) => (id && S[id] && !['unavailable', 'unknown'].includes(S[id].state) ? S[id].state : null);
    const bool = (v, d) => (v == null ? d : TRUTHY.has(String(v).toLowerCase()));
    const num = (v, d) => {
      const n = parseFloat(v);
      if (!isFinite(n)) return d;
      return n > 10 ? n / 10 : n;               // accept 0–100 sliders too
    };
    const e = { ...DEFAULTS, ...c };
    e.enabled = bool(st(c.enabled_entity), c.enabled !== false);
    e.intensity = clamp(num(st(c.intensity_entity), +c.intensity || DEFAULTS.intensity), 0, 10);
    e.bird_intensity = clamp(num(st(c.bird_intensity_entity), +c.bird_intensity || DEFAULTS.bird_intensity), 0, 10);
    e.birds = bool(st(c.birds_entity), c.birds !== false);
    e.stories = bool(st(c.stories_entity), c.stories === true);
    e.story_every = clamp(+c.story_every || DEFAULTS.story_every, 2, 240);
    e.theme = normTheme(st(c.theme_entity)) || normTheme(c.theme) || 'auto';
    e.bird_size = clamp(+c.bird_size || 1, 0.4, 2.5);
    e.max_cards = clamp(Math.round(+c.max_cards || DEFAULTS.max_cards), 0, 20);
    e.evening_hour = clamp(+c.evening_hour || DEFAULTS.evening_hour, 0, 23);
    return e;
  }

  _evaluate(force) {
    this._evalAt = performance.now();
    if (!this.canvas) return;
    const e = this._computeEff();
    this.eff = e;
    this.k = clamp(e.intensity / 5, 0, 2);
    const now = new Date();
    const hr = now.getHours();
    this.evening = hr >= e.evening_hour || hr < 5;
    const narrow = e.min_width > 0 && this.W < e.min_width;
    const reduced = e.reduced_motion !== false && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let key = null;
    this.forced = false;
    this.birthdays = activeBirthdays(now, e, this.hass);
    if (e.enabled && !narrow && !reduced && e.intensity > 0) {
      if (e.theme === 'auto') {
        const fest = festivalFor(now, e);
        if (this.birthdays.length && (e.birthday_first !== false || !fest)) key = 'birthday';
        else key = fest;
      } else if (e.theme !== 'off') {
        key = e.theme; this.forced = true;
        if (key === 'birthday' && !this.birthdays.length) {
          const b = (e.birthdays || []).find((x) => x && (x.name || x.entity));
          this.birthdays = [{ name: (b && (b.name || entityName(this.hass, b.entity))) || 'Family', entity: (b && b.entity) || '', age: null }];
        }
      }
    }
    this.birdsOn = !!(e.enabled && !narrow && !reduced && e.birds && e.bird_intensity > 0 && (!key || e.birds_on_festivals !== false));
    this.settleCap = Math.round(6 + 4 * this.k);
    const sig = key + '|' + this.birthdays.map((b) => b.name + b.age).join(',') + '|' + e.intensity + '|' + e.card_effects + '|' + e.max_cards;
    if (force || sig !== this._themeSig) {
      this._themeSig = sig;
      this._setTheme(key);
    }
    this._wake();
  }

  _setTheme(key) {
    this.themeKey = key;
    this.theme = key ? THEMES[key] : null;
    // wipe card decorations from the previous theme
    this.cards.forEach((cs) => { cs.d = {}; cs.snow = null; cs.settled = 0; cs.occ = cs.occ.filter((o) => o.owner && o.owner.isBird); });
    this.decorated = [];
    this.ts = this.theme ? {} : null;
    if (this.theme) {
      this._scan(true);
      this.theme.init(this, this.ts);
      this._selectDecorated(true);
    }
    for (const inst of this.instances) if (inst._render) inst._render();
  }

  describe() {
    const e = this.eff || DEFAULTS;
    if (!e.enabled) return 'Off';
    let s = this.themeKey ? (THEME_LABEL[this.themeKey] + (this.forced ? ' (preview)' : ' today')) : 'No festival today';
    if (this.themeKey === 'birthday' && this.birthdays.length) s += ': ' + this.birthdays.map((b) => b.name).join(' & ');
    s += ' · birds ' + (this.birdsOn ? 'on' : 'off');
    if (this.birdsOn && e.stories) s += ' · stories every ' + e.story_every + ' min';
    const f = this._targetFps();
    if (f < 60) s += ' · ' + f + ' fps' + (this.eff.fps === 'auto' ? ' (auto)' : '');
    return s;
  }

  /* ── cards on screen ── */
  _scan(keep) {
    this._scanAt = performance.now();
    this._rectAt = this._scanAt;
    const ha = document.querySelector('home-assistant');
    const root = ha || document.body;
    const vw = this.W, vh = this.H, big = vw * vh * 0.5;
    const found = [];
    let budget = 15000;
    const self = this.wrap;
    const walk = (node) => {
      if (--budget <= 0 || node === self) return;
      const tag = node.localName;
      if (SKIP_TAGS.has(tag)) return;
      if (tag === 'ha-card') {
        const r = node.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.width * r.height < big) { found.push([node, r]); return; }
      }
      if (node.shadowRoot) for (const ch of node.shadowRoot.children) walk(ch);
      for (const ch of node.children) walk(ch);
    };
    walk(root);
    const s = this.s;
    const list = [];
    for (const [el, r] of found) {
      if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
      if (r.width < 70 * s || r.height < 30 * s) continue;
      let cs = this.byEl.get(el);
      if (!cs) {
        let rad = 12, glass = false;
        try { const st = getComputedStyle(el); rad = parseFloat(st.borderTopLeftRadius) || 0; const bf = st.backdropFilter || st.webkitBackdropFilter; glass = !!bf && bf !== 'none'; } catch (e) { /* ignore */ }
        cs = { el, r: null, rad: Math.min(rad, 40), glass, occ: [], d: {}, snow: null, settled: 0, alive: true, seed: hashStr(String(Math.round(r.left)) + ':' + Math.round(r.top)) };
        this.byEl.set(el, cs);
      }
      cs.r = { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      cs.alive = true;
      list.push(cs);
    }
    // an edge is "open" when nothing else sits just beyond it (it isn't inside another card)
    const inside = (x, y, me) => list.some((o) => o !== me && x > o.r.left && x < o.r.right && y > o.r.top && y < o.r.bottom);
    for (const cs of list) {
      const cx = (cs.r.left + cs.r.right) / 2;
      cs.exposedTop = cs.r.top > 4 && !inside(cx, cs.r.top - 3, cs) && !inside(cs.r.left + cs.r.width * 0.2, cs.r.top - 3, cs) && !inside(cs.r.right - cs.r.width * 0.2, cs.r.top - 3, cs);
      cs.exposedBottom = cs.r.bottom < vh - 4 && !inside(cx, cs.r.bottom + 3, cs);
    }
    const gone = this.cards.filter((c) => !list.includes(c));
    gone.forEach((c) => { c.alive = false; });
    this.cards = list;
    if (this.theme && !keep) this._selectDecorated(false);
  }

  _updateRects() {
    this._rectAt = performance.now();
    for (const cs of this.cards) {
      if (!cs.el.isConnected) { cs.alive = false; continue; }
      const r = cs.el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { cs.alive = false; continue; }
      cs.alive = true;
      cs.r = { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    }
    if (this.decorated.some((cs) => !cs.alive)) this._selectDecorated(false);
  }

  _selectDecorated(reset) {
    const e = this.eff;
    if (!this.theme || e.card_effects === false) { this.decorated = []; return; }
    const want = e.max_cards;
    const s = this.s;
    const cands = this.cards.filter((cs) => cs.alive && cs.exposedTop && cs.r.top > 24 * s && cs.r.top < this.H * 0.93 && cs.r.width >= 110 * s);
    const today = new Date();
    const rng = mulberry32(hashStr(this.themeKey + today.getFullYear() + '-' + today.getMonth() + '-' + today.getDate()));
    const scored = cands.map((cs) => ({ cs, sc: cs.r.width * (0.55 + rng() * 0.9) })).sort((a, b) => b.sc - a.sc).map((o) => o.cs);
    let keep = reset ? [] : this.decorated.filter((cs) => cs.alive && cands.includes(cs));
    for (const cs of scored) { if (keep.length >= want) break; if (!keep.includes(cs)) keep.push(cs); }
    keep = keep.slice(0, want);
    const added = keep.filter((cs) => !this.decorated.includes(cs));
    this.decorated.filter((cs) => !keep.includes(cs)).forEach((cs) => { cs.d = {}; cs.snow = null; cs.occ = cs.occ.filter((o) => o.owner && o.owner.isBird); });
    this.decorated = keep;
    if (this.theme.decorate) added.forEach((cs) => this.theme.decorate(this, this.ts, cs, this.decorated.indexOf(cs)));
  }

  isDecorated(cs) { return this.decorated.includes(cs); }

  // y of the card's top edge at x (follows the rounded corners)
  cardTopY(cs, x) {
    const r = cs.r, rad = cs.rad;
    const dl = x - r.left, dr = r.right - x;
    if (rad > 0 && dl < rad) { const q = rad - clamp(dl, 0, rad); return r.top + rad - Math.sqrt(Math.max(0, rad * rad - q * q)); }
    if (rad > 0 && dr < rad) { const q = rad - clamp(dr, 0, rad); return r.top + rad - Math.sqrt(Math.max(0, rad * rad - q * q)); }
    return r.top;
  }
  taper(cs, x) {
    const m = Math.min(x - cs.r.left, cs.r.right - x);
    const rad = Math.max(cs.rad, 6 * this.s);
    return m >= rad ? 1 : clamp(Math.pow((m + 1) / (rad + 1), 0.65), 0.12, 1);
  }
  snowAt(cs, x) {
    const sn = cs.snow;
    if (!sn) return 0;
    const i = clamp(Math.round((x - cs.r.left) / sn.bw), 0, sn.h.length - 1);
    return sn.h[i] * this.taper(cs, x);
  }
  surfaceY(cs, x) { return this.cardTopY(cs, x) - this.snowAt(cs, x); }

  // first decorated card whose top edge is crossed going down between y0 and y1 at x
  crossTop(x, y0, y1, except) {
    for (const cs of this.decorated) {
      if (cs === except || !cs.alive || x < cs.r.left + 1 || x > cs.r.right - 1) continue;
      const sy = this.surfaceY(cs, x);
      if (y0 < sy && y1 >= sy) return cs;
    }
    return null;
  }
  // decorated card whose bottom edge is crossed going up
  crossBottom(x, y0, y1) {
    for (const cs of this.decorated) {
      if (!cs.alive || !cs.exposedBottom || x < cs.r.left || x > cs.r.right) continue;
      const b = cs.r.bottom;
      if (y0 > b && y1 <= b) return cs;
    }
    return null;
  }

  occupy(cs, x0, x1, owner) { cs.occ.push({ x0, x1, owner }); }
  release(owner) { for (const cs of this.cards) cs.occ = cs.occ.filter((o) => o.owner !== owner); for (const cs of this.decorated) cs.occ = cs.occ.filter((o) => o.owner !== owner); }
  isFree(cs, ox, gap) { return !cs.occ.some((o) => ox > o.x0 - gap && ox < o.x1 + gap); }

  // Choose a card top for something tall (pot, flag, balloons): there must be room up to the
  // screen edge, and open space above it scores higher. Returns { cs, ox, scale } or null.
  placeTall(need, width, side, avoid, owner) {
    const s = this.s;
    let best = null;
    for (const cs of this.cards) {
      if (!cs.alive || !cs.exposedTop || (avoid && avoid.includes(cs))) continue;
      const m = Math.max(cs.rad, 10 * s) + 6 * s;
      if (cs.r.width < width + 2 * m) continue;
      const room = cs.r.top - 4;
      if (room < need * 0.5) continue;
      let ox = side === 'left' ? m + width / 2 : side === 'right' ? cs.r.width - m - width / 2 : cs.r.width * (typeof side === 'number' ? side : 0.5);
      ox = clamp(ox, m + width / 2, cs.r.width - m - width / 2);
      if (!this.isFree(cs, ox, width / 2)) continue;
      const scale = clamp(room / need, 0.5, 1);
      const x0 = cs.r.left + ox - width / 2, x1 = cs.r.left + ox + width / 2;
      let sky = cs.r.top;
      for (const o of this.cards) {
        if (o === cs || o.r.bottom > cs.r.top + 2 || o.r.right < x0 || o.r.left > x1) continue;
        sky = Math.min(sky, cs.r.top - o.r.bottom);
      }
      const score = scale * 2 + Math.min(1, sky / need) * 1.5 + (this.decorated.includes(cs) ? 0.5 : 0) + (cs.r.width / this.W) * 0.3 + (cs.r.top / this.H) * 0.3;
      if (!best || score > best.score) best = { cs, ox, scale, score, width };
    }
    if (best) this.occupy(best.cs, best.ox - width / 2, best.ox + width / 2, owner || 'tall');
    return best;
  }

  findPerch(gap) {
    const s = this.s;
    const cands = this.cards.filter((cs) => cs.alive && cs.exposedTop && cs.r.top > 70 * s && cs.r.top < this.H * 0.94 && cs.r.width > 120 * s);
    if (!cands.length) return null;
    const total = cands.reduce((a, cs) => a + cs.r.width, 0);
    for (let tries = 0; tries < 10; tries++) {
      let w = Math.random() * total, cs = cands[0];
      for (const c of cands) { w -= c.r.width; if (w <= 0) { cs = c; break; } }
      const m = Math.max(cs.rad, 10 * s) + 14 * s;
      if (cs.r.width < m * 2 + 10) continue;
      const ox = rand(m, cs.r.width - m);
      if (this.isFree(cs, ox, gap)) return { cs, ox };
    }
    return null;
  }

  /* ── wind ── */
  _updateWind(dt) {
    const s = this.s;
    this.gustT -= dt;
    if (this.gustT <= 0) { this.gustTarget = (Math.random() < 0.5 ? -1 : 1) * rand(25, 70) * s; this.gustLeft = rand(2.5, 5); this.gustT = rand(14, 38); }
    if (this.gustLeft > 0) { this.gustLeft -= dt; this.gust += (this.gustTarget - this.gust) * Math.min(1, dt * 1.4); }
    else this.gust += (0 - this.gust) * Math.min(1, dt * 0.7);
    this.wind = (Math.sin(this.t * 0.05) * 8 + Math.sin(this.t * 0.013 + 1) * 6) * s + this.gust;
  }

  /* ── loop ── */
  _wake() {
    clearTimeout(this.idleTimer); this.idleTimer = 0;
    if (!this.canvas || document.hidden) { cancelAnimationFrame(this.raf); this.raf = 0; return; }
    // the running frame schedules (or ends) the loop itself; waking from inside it would start a second loop
    if (this._inFrame) return;
    if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(this._fb); }
  }
  _frame(ts) {
    // one loop only: a second callback in the same display frame is a stray duplicate and ends here
    if (ts === this._frameTs) return;
    this._frameTs = ts;
    this.raf = 0;
    if (!this.canvas || document.hidden) return;
    this._inFrame = true;
    try { this._frameBody(ts); } finally { this._inFrame = false; }
  }
  _frameBody(ts) {
    const target = this._targetFps();
    if (target < 55 && this.last && ts - this.last < 1000 / target - 4) { this.raf = requestAnimationFrame(this._fb); return; }
    const iv = this.last ? ts - this.last : 0;
    if (!this.last) this.perf.warm = ts + 1500;      // ignore the first moments after waking up
    else if (ts > this.perf.warm) this._perfSample(iv, target, ts);
    const w0 = performance.now();
    let dt = this.last ? (ts - this.last) / 1000 : 1 / 60;
    this.last = ts;
    dt = Math.min(dt, 0.05);
    this.t += dt;
    const now = performance.now();
    if (now - this._scanAt > 3000) this._idleScan();
    if (now - this._rectAt > 250) this._updateRects();
    if (now - this._evalAt > 20000) { this._evaluate(); if (!this.canvas) return; }
    this._updateWind(dt);
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.W, this.H);
    if (this.theme) {
      this.theme.update(this, this.ts, dt, this.t);
      this.theme.draw(this, this.ts, ctx, this.t);
    }
    const quietSky = this.theme && this.theme.fireworksNow && this.theme.fireworksNow(this);
    const birdsOk = this.birdsOn && !quietSky;
    this.birds.update(dt, this.t, birdsOk);
    this.stories.update(dt, this.t, birdsOk);
    this.stories.drawBack(ctx);
    this.birds.draw(ctx);
    this.stories.drawFront(ctx);
    this._workMs += ((performance.now() - w0) - this._workMs) * 0.05;
    if (this.eff.debug) this._drawDebug(ctx, dt);
    // keep running while something is on screen; otherwise sleep until the next bird is due
    if (this.theme || this.birds.busy() || this.stories.busy()) { this.raf = requestAnimationFrame(this._fb); return; }
    ctx.clearRect(0, 0, this.W, this.H);
    if (this.birdsOn) {
      // sleep until the next bird or the next story, whichever is first
      const ms = Math.max(200, Math.min(this.birds.next * 1000, this.stories.dueMs(), 2e9));
      this.birds.next = Math.max(0, this.birds.next - ms / 1000);
      this.idleTimer = setTimeout(() => this._wake(), ms);
    }
  }

  _idleScan() {
    if (this._scanPending) return;
    this._scanPending = true;
    const run = () => { this._scanPending = false; if (this.canvas) this._scan(); };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 1000 }); else setTimeout(run, 0);
  }

  _targetFps() {
    const f = this.eff.fps;
    if (f === 'auto' || f == null || f === '') return [60, 30, 20][this.perf.level];
    const n = Number(f);
    return n > 0 ? clamp(n, 10, 60) : 60;
  }

  // Watch how often frames arrive late. If the browser keeps missing frames (a busy GPU redrawing
  // blurred glass cards under the overlay is the usual reason), drop to a lower frame rate; now and
  // then try one step up again, backing off longer each time that fails.
  _perfSample(iv, target, ts) {
    const P = this.perf;
    if (this.eff.fps !== 'auto' && this.eff.fps != null && this.eff.fps !== '') return;
    if (iv > 250) { P.n = 0; P.late = 0; P.t0 = ts; return; }   // a pause (tab switch, sleep) isn't a slow frame
    P.n++;
    if (iv > (1000 / target) * 1.4) P.late++;
    if (!P.t0) P.t0 = ts;
    if (ts - P.t0 < 2000 || P.n < 10) return;
    const ratio = P.late / P.n, now = Date.now(), was = P.level;
    P.lastRatio = ratio; P.n = 0; P.late = 0; P.t0 = ts;
    P.bad = ratio > 0.2 ? P.bad + 1 : 0;
    if (P.probe > 0) {
      P.probe--;
      if (P.bad) { P.level = Math.min(2, P.level + 1); P.backoff = Math.min(P.backoff * 2, 1800000); P.probe = 0; P.bad = 0; P.upAt = now + P.backoff; }
      else if (!P.probe) P.upAt = now + P.backoff;
    } else if (P.bad >= 2 && P.level < 2) { P.level++; P.bad = 0; P.upAt = now + P.backoff; }
    else if (P.level > 0 && ratio < 0.05 && now > P.upAt) { P.level--; P.probe = 2; P.bad = 0; }
    if (P.level !== was) {
      try { localStorage.setItem('seasonal-fx-perf-v2', JSON.stringify({ level: P.level, backoff: P.backoff, t: now })); } catch (e) { /* ignore */ }
      if (this.eff.debug) console.info('[seasonal-fx] frame rate ' + [60, 30, 20][was] + ' → ' + [60, 30, 20][P.level] + ' fps (late frames ' + Math.round(ratio * 100) + '%)');
    }
  }

  _rendererName() {
    if (this._renderer != null) return this._renderer;
    let r = 'unknown';
    try {
      const gl = document.createElement('canvas').getContext('webgl');
      const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) r = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
      else if (!gl) r = 'no WebGL';
      const lose = gl && gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    } catch (e) { /* ignore */ }
    const sw = r.match(/swiftshader|llvmpipe|softpipe|software/i);
    r = sw ? 'SOFTWARE (' + sw[0] + ') — no GPU acceleration' : r.replace(/^ANGLE \((.*)\)$/, '$1');
    return (this._renderer = r.slice(0, 64));
  }

  _drawDebug(ctx, dt) {
    this._fpsN++; this._fpsT += dt;
    if (this._fpsT >= 1) { this.fps = Math.round(this._fpsN / this._fpsT); this._fpsN = 0; this._fpsT = 0; }
    ctx.save();
    ctx.font = '12px monospace';
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    const P = this.perf, auto = this.eff.fps === 'auto' || this.eff.fps == null || this.eff.fps === '';
    const glass = this.cards.filter((c) => c.glass).length;
    ctx.fillRect(8, this.H - 94, 470, 86);
    ctx.fillStyle = '#9fe870';
    ctx.fillText('seasonal-fx ' + VERSION + ' · ' + (this.themeKey || 'none') + (this.evening ? ' · evening' : '') + ' · ' + this.fps + ' fps', 14, this.H - 76);
    ctx.fillText('target ' + this._targetFps() + ' fps (' + (auto ? 'auto' : 'fixed') + ') · late frames ' + Math.round(P.lastRatio * 100) + '% · draw ' + this._workMs.toFixed(1) + ' ms', 14, this.H - 58);
    ctx.fillText('cards ' + this.cards.length + ' (glass ' + glass + ') · decorated ' + this.decorated.length + ' · birds ' + this.birds.birds.length + ' · ' + this.W + '×' + this.H + ' @' + this.dpr, 14, this.H - 40);
    ctx.fillText('GPU ' + this._rendererName(), 14, this.H - 22);
    if (this.stories && this.stories.on()) ctx.fillText(this.stories.ep ? 'story: ' + this.stories.label() + ' ' + this.stories.ep.t.toFixed(0) + ' s' : 'next story in ' + Math.round(this.stories.dueMs() / 60000) + ' min', 14, this.H - 112);
    ctx.strokeStyle = 'rgba(159,232,112,0.6)';
    for (const cs of this.decorated) ctx.strokeRect(cs.r.left + 0.5, cs.r.top + 0.5, cs.r.width - 1, cs.r.height - 1);
    ctx.restore();
  }
}

/* ───────────── Falling things that can land on cards (petals, confetti) ───────────── */

class Faller {
  // o: { count, colors, size:[a,b], speed:[a,b], spin, flutter, settle (0..1), rest:[a,b], windK, draw(ctx,p) }
  constructor(fx, o) {
    this.fx = fx; this.o = o; this.p = [];
    const n = Math.round(o.count);
    for (let i = 0; i < n; i++) this.p.push(this._new(true));
  }
  _new(spread) {
    const o = this.o, s = this.fx.s, v = rand(o.speed[0], o.speed[1]) * s;
    return {
      x: rand(-20, this.fx.W + 20), y: spread ? rand(-this.fx.H * 0.3, this.fx.H) : -rand(10, 90),
      vx: 0, vy: v, vt: v, sz: rand(o.size[0], o.size[1]) * s, rot: rand(0, TAU), vr: rand(-1, 1) * (o.spin || 2),
      col: pick(o.colors), ph: rand(0, TAU), fs: rand(0.6, 1.6), fa: rand(5, o.flutter || 18) * s,
      st: 0, cs: null, ox: 0, rest: 0, sv: 0, flat: 0, a: rand(0.78, 1), temp: false, shape: Math.random(),
    };
  }
  burst(x, y, n, dirX, colors) {
    const s = this.fx.s;
    for (let i = 0; i < n; i++) {
      const p = this._new(false);
      const ang = -Math.PI / 2 + dirX * 0.45 + rand(-0.5, 0.5);
      const sp = rand(160, 330) * s;
      p.x = x; p.y = y; p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp; p.temp = true;
      if (colors) p.col = pick(colors);
      this.p.push(p);
    }
  }
  update(dt, t) {
    const fx = this.fx, o = this.o, s = fx.s;
    for (let i = this.p.length - 1; i >= 0; i--) {
      const p = this.p[i];
      if (p.st === 0) {
        p.vy += (p.vt - p.vy) * Math.min(1, dt * (p.temp ? 1.1 : 1.6));
        p.vx += (fx.wind * (o.windK || 0.8) - p.vx) * Math.min(1, dt * (p.temp ? 1.0 : 1.5));
        const y0 = p.y;
        p.x += (p.vx + Math.sin(t * p.fs + p.ph) * p.fa) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (o.settle && p.vy > 0) {
          const cs = fx.crossTop(p.x, y0, p.y);
          if (cs && cs.settled < fx.settleCap && Math.random() < o.settle) {
            p.st = 1; p.cs = cs; p.ox = p.x - cs.r.left; p.rest = rand(o.rest[0], o.rest[1]); p.flat = rand(-0.3, 0.3); cs.settled++;
          }
        }
        if (p.y > fx.H + 30 || p.x < -80 || p.x > fx.W + 80) {
          if (p.temp) { this.p.splice(i, 1); continue; }
          Object.assign(p, this._new(false));
        }
      } else {
        const cs = p.cs;
        if (!cs.alive || !fx.isDecorated(cs)) { this._drop(p); continue; }
        if (p.st === 1) {
          p.rest -= dt;
          if (p.rest <= 0 || (Math.abs(fx.wind) > 30 * s && Math.random() < dt * 0.45)) {
            p.st = 2; p.sv = (Math.sign(fx.wind) || (Math.random() < 0.5 ? -1 : 1)) * rand(14, 42) * s;
          }
        } else {
          p.ox += p.sv * dt; p.flat += p.sv * 0.04 * dt;
          if (p.ox < -2 || p.ox > cs.r.width + 2) { this._drop(p); continue; }
        }
        p.x = cs.r.left + p.ox;
        p.y = fx.surfaceY(cs, p.x) - p.sz * 0.28;
      }
    }
  }
  _drop(p) {
    if (p.cs) p.cs.settled = Math.max(0, p.cs.settled - 1);
    p.st = 0; p.cs = null; p.vy = 10 * this.fx.s; p.vx = p.sv || 0; p.sv = 0;
  }
  draw(ctx) {
    const o = this.o;
    for (const p of this.p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.st === 0) { ctx.rotate(p.rot); ctx.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(p.rot * 0.9 + p.ph))); }
      else { ctx.rotate(p.flat); ctx.scale(1, 0.55); }
      ctx.globalAlpha = p.a;
      o.draw(ctx, p);
      ctx.restore();
    }
  }
}

const DRAW = {
  petal(ctx, p) { ctx.fillStyle = p.col; ctx.beginPath(); ctx.ellipse(0, 0, p.sz, p.sz * 0.55, 0, 0, TAU); ctx.fill(); },
  rose(ctx, p) {
    ctx.fillStyle = p.col; ctx.beginPath();
    ctx.moveTo(-p.sz, 0); ctx.quadraticCurveTo(-p.sz * 0.6, -p.sz * 0.9, p.sz * 0.2, -p.sz * 0.6);
    ctx.quadraticCurveTo(p.sz * 1.1, -p.sz * 0.2, p.sz * 0.8, p.sz * 0.35); ctx.quadraticCurveTo(0, p.sz * 0.8, -p.sz, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(70,0,10,0.35)'; ctx.lineWidth = 0.8; ctx.stroke();
  },
  marigold(ctx, p) {
    ctx.fillStyle = p.col; ctx.beginPath(); ctx.ellipse(0, 0, p.sz, p.sz * 0.62, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(150,60,0,0.35)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-p.sz * 0.7, 0); ctx.lineTo(p.sz * 0.7, 0); ctx.stroke();
  },
  confetti(ctx, p) {
    ctx.fillStyle = p.col;
    if (p.shape < 0.7) ctx.fillRect(-p.sz * 0.5, -p.sz * 0.22, p.sz, p.sz * 0.44);
    else { ctx.beginPath(); ctx.arc(0, 0, p.sz * 0.32, 0, TAU); ctx.fill(); }
  },
  jasmine(ctx, p) {
    ctx.fillStyle = p.col;
    for (let i = 0; i < 5; i++) { ctx.rotate(TAU / 5); ctx.beginPath(); ctx.ellipse(p.sz * 0.45, 0, p.sz * 0.45, p.sz * 0.2, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(240,200,80,0.9)'; ctx.beginPath(); ctx.arc(0, 0, p.sz * 0.14, 0, TAU); ctx.fill();
  },
};

/* ───────────── Snow that builds up on cards ───────────── */

class Snow {
  constructor(fx) {
    this.fx = fx;
    this.flakes = [];
    const n = Math.round(clamp(75 * fx.k, 20, 200));
    for (let i = 0; i < n; i++) this.flakes.push(this._flake(true));
    this.chunks = []; this.drops = [];
  }
  _flake(spread) {
    const fx = this.fx, r = Math.pow(Math.random(), 1.8) * 2.6 + 0.7;
    return { x: rand(-20, fx.W + 20), y: spread ? rand(0, fx.H) : -rand(5, 50), r: r * fx.s, vy: (14 + r * 11) * fx.s * rand(0.85, 1.15), ph: rand(0, TAU), sp: rand(0.35, 1.1), a: clamp(0.4 + r * 0.17, 0, 0.95) };
  }
  hmax() { return (6 + 1.0 * this.fx.eff.intensity) * this.fx.s; }
  ensure(cs) {
    const fx = this.fx, bw = Math.max(2, 3 * fx.s);
    const n = Math.max(3, Math.ceil(cs.r.width / bw) + 1);
    if (!cs.snow || cs.snow.h.length !== n) {
      const old = cs.snow, h = new Float32Array(n), hm = this.hmax(), rng = mulberry32(cs.seed);
      const p1 = rng() * 6, p2 = rng() * 6;
      for (let i = 0; i < n; i++) {
        if (old) h[i] = old.h[Math.min(old.h.length - 1, Math.round((i * (old.h.length - 1)) / (n - 1)))];
        else h[i] = hm * clamp(0.52 + 0.16 * Math.sin(i * 0.08 + p1) + 0.09 * Math.sin(i * 0.29 + p2) + rng() * 0.05, 0.2, 0.92);
      }
      cs.snow = { h, bw, clumpT: old ? old.clumpT : rand(8, 25) };
    }
    return cs.snow;
  }
  add(cs, x, area) {
    const sn = cs.snow;
    if (!sn) return;
    const hm = this.hmax(), n = sn.h.length;
    const c = Math.round((x - cs.r.left) / sn.bw);
    const w = [0.12, 0.22, 0.32, 0.22, 0.12];
    for (let j = -2; j <= 2; j++) {
      let i = c + j;
      if (i < 0 || i >= n) continue;
      sn.h[i] += (area / sn.bw) * w[j + 2];
      if (sn.h[i] > hm) {
        const ex = sn.h[i] - hm; sn.h[i] = hm;
        const k = i + (Math.random() < 0.5 ? -1 : 1);
        if (k >= 0 && k < n) sn.h[k] = Math.min(hm, sn.h[k] + ex * 0.7);
        else this._spill(cs, i === 0 ? -1 : 1, ex);
      }
    }
  }
  take(cs, x, amount, spread) {
    const sn = cs.snow;
    if (!sn) return 0;
    const c = Math.round((x - cs.r.left) / sn.bw), half = Math.max(1, Math.round(spread / sn.bw));
    let got = 0;
    for (let i = Math.max(0, c - half); i <= Math.min(sn.h.length - 1, c + half); i++) {
      const q = Math.min(sn.h[i], amount * (1 - Math.abs(i - c) / (half + 1)));
      sn.h[i] -= q; got += q * sn.bw;
    }
    return got;
  }
  _spill(cs, side, amount) {
    if (amount < 0.3 || this.chunks.length > 140) return;
    const fx = this.fx, x = side < 0 ? cs.r.left - 1 : cs.r.right + 1;
    this.chunks.push({ x, y: fx.cardTopY(cs, x) - 2 * fx.s, vx: side * rand(3, 12) * fx.s, vy: rand(-2, 6) * fx.s, r: rand(0.8, 1.6) * fx.s, from: cs, age: 0, powder: false });
  }
  puff(x, y, n) {
    const s = this.fx.s;
    for (let i = 0; i < n; i++) this.chunks.push({ x: x + rand(-4, 4) * s, y, vx: rand(-25, 25) * s, vy: rand(-40, -10) * s, r: rand(0.6, 1.4) * s, from: null, age: 0, powder: true, life: rand(0.5, 0.9) });
  }
  _clump(cs) {
    const fx = this.fx, sn = cs.snow, hm = this.hmax(), n = sn.h.length;
    const m = Math.max(3, Math.round((rand(8, 22) * fx.s) / sn.bw));
    const avg = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += sn.h[i]; return s / (b - a); };
    const sides = [];
    if (avg(0, m) > hm * 0.4) sides.push(-1);
    if (avg(n - m, n) > hm * 0.4) sides.push(1);
    if (!sides.length) return;
    const side = pick(sides);
    let area = 0;
    for (let j = 0; j < m; j++) {
      const i = side < 0 ? j : n - 1 - j;
      const q = sn.h[i] * (0.8 - (j / m) * 0.45);
      sn.h[i] -= q; area += q * sn.bw;
    }
    const x = side < 0 ? cs.r.left + 2 : cs.r.right - 2;
    const y = fx.cardTopY(cs, x) - hm * 0.5;
    const pieces = clamp(Math.round(area / (14 * fx.s * fx.s)), 3, 14);
    for (let i = 0; i < pieces; i++) {
      this.chunks.push({ x: x + side * rand(0, 6) * fx.s, y: y + rand(-3, 3) * fx.s, vx: side * rand(6, 28) * fx.s, vy: rand(-12, 8) * fx.s, r: rand(1.3, 3.3) * fx.s, from: cs, age: 0, powder: false });
    }
    this.puff(x + side * 3 * fx.s, y, 6);
  }
  update(dt, t) {
    const fx = this.fx, s = fx.s, W = fx.W, H = fx.H;
    for (const cs of fx.decorated) {
      const sn = this.ensure(cs), h = sn.h, n = h.length, lim = 0.6 * sn.bw;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < n - 1; i++) {
          const d = h[i] - h[i + 1];
          if (d > lim) { const mv = (d - lim) * 0.3; h[i] -= mv; h[i + 1] += mv; }
          else if (d < -lim) { const mv = (-d - lim) * 0.3; h[i] += mv; h[i + 1] -= mv; }
        }
      }
      sn.clumpT -= dt * (0.5 + 0.5 * fx.k);
      if (sn.clumpT <= 0) { this._clump(cs); sn.clumpT = rand(12, 38); }
      if (cs.d.icicles) this._icicles(cs, dt);
    }
    for (const f of this.flakes) {
      const y0 = f.y;
      f.y += f.vy * dt;
      f.x += (fx.wind * 0.5 * (0.5 + f.r / (3 * s)) + Math.sin(t * f.sp + f.ph) * 9 * s) * dt;
      if (f.r > 1.1 * s) {
        const cs = fx.crossTop(f.x, y0, f.y);
        if (cs && Math.random() < 0.8) { this.add(cs, f.x, f.r * f.r * 2.2); Object.assign(f, this._flake(false)); continue; }
      }
      if (f.y > H + 6 || f.x < -30 || f.x > W + 30) Object.assign(f, this._flake(false));
    }
    for (let i = this.chunks.length - 1; i >= 0; i--) {
      const c = this.chunks[i];
      c.age += dt;
      c.vy += (c.powder ? 60 : 520) * s * dt;
      c.vx += (fx.wind * 0.3 - c.vx) * dt * (c.powder ? 2 : 0.3);
      const y0 = c.y;
      c.x += c.vx * dt; c.y += c.vy * dt;
      if (c.powder) { if (c.age > c.life) this.chunks.splice(i, 1); continue; }
      const cs = fx.crossTop(c.x, y0, c.y, c.age < 0.15 ? c.from : null);
      if (cs && cs !== c.from) { this.add(cs, c.x, c.r * c.r * 2.5); this.chunks.splice(i, 1); continue; }
      if (c.y > H + 10) this.chunks.splice(i, 1);
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.vy += 900 * s * dt;
      const y0 = d.y; d.y += d.vy * dt;
      const cs = fx.crossTop(d.x, y0, d.y);
      if (cs || d.y > H + 5) this.drops.splice(i, 1);
    }
  }
  makeIcicles(cs) {
    const fx = this.fx, s = fx.s, rng = mulberry32(cs.seed ^ 0x9e37);
    const n = clamp(Math.round(cs.r.width / (70 * s)), 3, 10), list = [];
    const m = Math.max(cs.rad, 8 * s) + 6 * s;
    for (let i = 0; i < n; i++) {
      list.push({ ox: m + (cs.r.width - 2 * m) * ((i + 0.2 + rng() * 0.6) / n), len: (4 + rng() * 12) * s, w: (2 + rng() * 2.2) * s, dt: rand(1, 7), g: 0 });
    }
    cs.d.icicles = list;
  }
  _icicles(cs, dt) {
    const s = this.fx.s;
    for (const ic of cs.d.icicles) {
      ic.dt -= dt;
      if (ic.dt <= 0) {
        ic.g = Math.min(1, ic.g + dt / 1.6);
        if (ic.g >= 1) {
          this.drops.push({ x: cs.r.left + ic.ox, y: cs.r.bottom + ic.len + 1.5 * s, vy: 20 * s });
          ic.g = 0; ic.dt = rand(3, 11) / Math.max(0.4, this.fx.k);
        }
      }
    }
  }
  drawCaps(ctx) {
    const fx = this.fx, s = fx.s, hm = this.hmax();
    for (const cs of fx.decorated) {
      const sn = cs.snow;
      if (!sn) continue;
      const r = cs.r, n = sn.h.length, bw = sn.bw;
      const ys = (i) => { const x = Math.min(r.right, r.left + i * bw); return fx.cardTopY(cs, x) - sn.h[i] * fx.taper(cs, x); };
      ctx.beginPath();
      ctx.moveTo(r.left - 1.2 * s, fx.cardTopY(cs, r.left) + 1);
      let px = r.left, py = ys(0);
      ctx.lineTo(px, py);
      for (let i = 1; i < n; i++) {
        const x = Math.min(r.right, r.left + i * bw), y = ys(i);
        ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        px = x; py = y;
      }
      ctx.lineTo(px, py);
      ctx.lineTo(r.right + 1.2 * s, fx.cardTopY(cs, r.right) + 1);
      const step = 3 * s;
      for (let x = r.right; x >= r.left; x -= step) ctx.lineTo(x, fx.cardTopY(cs, x) + 1.4 * s);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, r.top - hm, 0, r.top + 2 * s);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#f3f7fc'); g.addColorStop(1, '#cfdcec');
      ctx.fillStyle = g;
      ctx.fill();
      // icicles hanging from the bottom edge
      if (cs.d.icicles && cs.exposedBottom) {
        for (const ic of cs.d.icicles) {
          const x = r.left + ic.ox, y = r.bottom - 1;
          const ig = ctx.createLinearGradient(0, y, 0, y + ic.len);
          ig.addColorStop(0, 'rgba(235,244,255,0.95)'); ig.addColorStop(1, 'rgba(200,225,255,0.35)');
          ctx.fillStyle = ig;
          ctx.beginPath(); ctx.moveTo(x - ic.w / 2, y); ctx.lineTo(x + ic.w / 2, y); ctx.lineTo(x + ic.w * 0.08, y + ic.len); ctx.lineTo(x - ic.w * 0.08, y + ic.len); ctx.closePath(); ctx.fill();
          if (ic.g > 0) { ctx.fillStyle = 'rgba(210,232,255,0.85)'; ctx.beginPath(); ctx.arc(x, y + ic.len + ic.g * 1.2 * s, ic.g * 1.5 * s, 0, TAU); ctx.fill(); }
        }
      }
    }
  }
  drawFlakes(ctx) {
    const s = this.fx.s;
    for (const f of this.flakes) {
      if (f.r > 2.3 * s) { drawGlow(ctx, f.x, f.y, f.r * 2.6, '255,255,255', f.a * 0.55); continue; }   // near flakes: soft, out of focus
      ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    for (const c of this.chunks) {
      if (c.powder) { ctx.globalAlpha = clamp(1 - c.age / c.life, 0, 1) * 0.8; }
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = 'rgba(205,228,255,0.9)';
    for (const d of this.drops) { ctx.beginPath(); ctx.ellipse(d.x, d.y, 1.2 * s, 2.2 * s, 0, 0, TAU); ctx.fill(); }
  }
}

/* ───────────── Fireworks ───────────── */

class Fireworks {
  constructor(fx) { this.fx = fx; this.rk = []; this.sp = []; this.fl = []; this.nt = rand(0.3, 1.2); }
  busy() { return this.rk.length || this.sp.length; }
  update(dt, every, palettes) {
    const fx = this.fx, s = fx.s, g = 260 * s;
    if (every > 0) {
      this.nt -= dt;
      if (this.nt <= 0) { this.launch(palettes); this.nt = rand(every * 0.45, every * 1.55); }
    }
    for (let i = this.rk.length - 1; i >= 0; i--) {
      const r = this.rk[i];
      r.vy += g * dt; r.x += r.vx * dt; r.y += r.vy * dt;
      if (Math.random() < 0.8) this.sp.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: rand(-8, 8) * s, vy: rand(10, 30) * s, life: rand(0.25, 0.5), max: 0.5, col: '255,210,160', drag: 0.9, g: 20, w: 1 });
      if (r.vy >= -25 * s) { this._burst(r); this.rk.splice(i, 1); }
    }
    for (let i = this.sp.length - 1; i >= 0; i--) {
      const p = this.sp[i];
      p.life -= dt;
      if (p.life <= 0) { this.sp.splice(i, 1); continue; }
      p.px = p.x; p.py = p.y;
      const dr = Math.pow(p.drag, dt * 60);
      p.vx *= dr; p.vy = p.vy * dr + p.g * s * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (let i = this.fl.length - 1; i >= 0; i--) { this.fl[i].a -= dt * 2.2; if (this.fl[i].a <= 0) this.fl.splice(i, 1); }
  }
  launch(palettes) {
    const fx = this.fx, s = fx.s;
    const x = rand(0.1, 0.9) * fx.W, ty = rand(0.08, 0.4) * fx.H;
    const v = Math.sqrt(2 * 260 * s * (fx.H + 10 - ty));
    const pal = pick(palettes);
    this.rk.push({ x, y: fx.H + 10, vx: rand(-25, 25) * s, vy: -v, pal, type: pick(['peony', 'peony', 'ring', 'willow', 'crackle']) });
  }
  _burst(r) {
    const s = this.fx.s, sz = rand(0.75, 1.25) * Math.min(1.3, this.fx.H / 900);
    const n = r.type === 'ring' ? 46 : r.type === 'willow' ? 60 : 72;
    this.fl.push({ x: r.x, y: r.y, a: 1, col: r.pal[0], r: 90 * s * sz });
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n + rand(-0.06, 0.06);
      let sp = rand(70, 165) * s * sz;
      if (r.type === 'ring') sp = 140 * s * sz * rand(0.96, 1.04);
      const willow = r.type === 'willow';
      this.sp.push({
        x: r.x, y: r.y, px: r.x, py: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: willow ? rand(2.0, 2.8) : rand(1.1, 1.8), max: willow ? 2.8 : 1.8,
        col: willow ? '255,196,110' : pick(r.pal), drag: willow ? 0.955 : 0.972, g: willow ? 34 : 52,
        w: willow ? 1.4 : 1.8, tw: r.type === 'crackle',
      });
    }
  }
  draw(ctx) {
    const s = this.fx.s;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of this.fl) drawGlow(ctx, f.x, f.y, f.r, f.col, f.a * 0.35);
    ctx.lineCap = 'round';
    for (const r of this.rk) { ctx.fillStyle = 'rgba(255,230,190,0.95)'; ctx.beginPath(); ctx.arc(r.x, r.y, 1.8 * s, 0, TAU); ctx.fill(); }
    for (const p of this.sp) {
      let a = clamp(p.life / (p.max * 0.6), 0, 1);
      if (p.tw) a *= Math.random() < 0.5 ? 1 : 0.25;
      ctx.strokeStyle = 'rgba(' + p.col + ',' + a + ')';
      ctx.lineWidth = p.w * s;
      ctx.beginPath(); ctx.moveTo(p.px - (p.x - p.px) * 2, p.py - (p.y - p.py) * 2); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    ctx.restore();
  }
}

/* ───────────── shared decorations ───────────── */

function quadPt(x0, y0, cx, cy, x1, y1, u) {
  const v = 1 - u;
  return [v * v * x0 + 2 * v * u * cx + u * u * x1, v * v * y0 + 2 * v * u * cy + u * u * y1];
}

// Strings hung in scallops across the top of the screen; cb(x, y, index) draws what hangs on them.
function drapeTop(ctx, fx, sag, spacing, stroke, cb) {
  const s = fx.s, W = fx.W;
  const n = Math.max(2, Math.round(W / (420 * s)));
  const seg = W / n;
  let k = 0;
  for (let i = 0; i < n; i++) {
    const x0 = i * seg, x1 = x0 + seg, cx = (x0 + x1) / 2, y0 = 1.5 * s, cy = sag * 2;
    if (stroke) {
      ctx.strokeStyle = stroke; ctx.lineWidth = 1.2 * s;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y0); ctx.stroke();
    }
    const m = Math.max(3, Math.round(seg / spacing));
    for (let j = 1; j < m; j++) { const [x, y] = quadPt(x0, y0, cx, cy, x1, y0, j / m); cb(x, y, k++); }
  }
}

// A garland draped from one point to another (catenary-like curve).
function drapeBetween(ax, ay, bx, by, sag, spacing, cb) {
  const cx = (ax + bx) / 2, cy = Math.max(ay, by) + sag * 2;
  const len = Math.hypot(bx - ax, by - ay) + sag;
  const m = Math.max(3, Math.round(len / spacing));
  for (let j = 0; j <= m; j++) { const [x, y] = quadPt(ax, ay, cx, cy, bx, by, j / m); cb(x, y, j, m); }
}

function drawFlame(ctx, x, y, h, flick) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 + flick * 0.15, 1 + flick * 0.25);
  ctx.fillStyle = 'rgba(255,140,40,0.95)';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(h * 0.36, -h * 0.32, 0, -h); ctx.quadraticCurveTo(-h * 0.36, -h * 0.32, 0, 0); ctx.fill();
  ctx.fillStyle = 'rgba(255,236,150,1)';
  ctx.beginPath(); ctx.moveTo(0, -h * 0.05); ctx.quadraticCurveTo(h * 0.18, -h * 0.28, 0, -h * 0.62); ctx.quadraticCurveTo(-h * 0.18, -h * 0.28, 0, -h * 0.05); ctx.fill();
  ctx.restore();
}

function drawBalloon(ctx, x, y, r, col, s) {
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - r * 0.16, y + r * 0.98); ctx.lineTo(x + r * 0.16, y + r * 0.98); ctx.lineTo(x, y + r * 1.16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.32)';
  ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.38, r * 0.16, r * 0.28, -0.5, 0, TAU); ctx.fill();
}

function drawHeart(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
  ctx.bezierCurveTo(x - s * 0.5, y + s * 0.62, x - s * 0.1, y + s * 0.78, x, y + s);
  ctx.bezierCurveTo(x + s * 0.1, y + s * 0.78, x + s * 0.5, y + s * 0.62, x + s * 0.5, y + s * 0.3);
  ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
  ctx.fill();
}

// Things that float up (hearts, balloons) and slide round the underside of cards.
class Riser {
  // o: { rate (per s), size:[a,b], speed:[a,b], colors, draw(ctx,p) }
  constructor(fx, o) { this.fx = fx; this.o = o; this.p = []; this.acc = 0; }
  update(dt, t) {
    const fx = this.fx, o = this.o, s = fx.s;
    this.acc += dt * o.rate;
    while (this.acc >= 1) {
      this.acc -= 1;
      this.p.push({ x: rand(0.03, 0.97) * fx.W, y: fx.H + 40 * s, sz: rand(o.size[0], o.size[1]) * s, vy: rand(o.speed[0], o.speed[1]) * s, ph: rand(0, TAU), col: pick(o.colors), skirt: null, sx: 0 });
    }
    for (let i = this.p.length - 1; i >= 0; i--) {
      const p = this.p[i];
      if (p.skirt) {
        const cs = p.skirt;
        p.x += p.sx * dt;
        p.y = cs.r.bottom + p.sz * 0.9 + Math.sin(t * 3 + p.ph) * 1.2 * s;
        if (!cs.alive || p.x < cs.r.left - p.sz || p.x > cs.r.right + p.sz) { p.skirt = null; p.y -= 2 * s; }
        continue;
      }
      const y0 = p.y;
      p.y -= p.vy * dt;
      p.x += (Math.sin(t * 1.1 + p.ph) * 12 * s + fx.wind * 0.25) * dt;
      const cs = fx.crossBottom(p.x, y0 - p.sz, p.y - p.sz);
      if (cs) { p.skirt = cs; const cx = (cs.r.left + cs.r.right) / 2; p.sx = (p.x < cx ? -1 : 1) * rand(18, 34) * s; continue; }
      if (p.y < -60 * s) this.p.splice(i, 1);
    }
  }
  draw(ctx) { for (const p of this.p) { const a = clamp(p.y / (this.fx.H * 0.35), 0, 1); ctx.globalAlpha = 0.25 + a * 0.7; this.o.draw(ctx, p, this.fx); } ctx.globalAlpha = 1; }
}
