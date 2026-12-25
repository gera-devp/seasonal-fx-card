/*
 * Seasonal FX Card for Home Assistant
 * Festival overlays, family birthdays and natural Indian birds on top of your dashboard.
 * https://github.com/gera-devp/seasonal-fx-card — MIT licence
 */
const VERSION = '1.2.0';
const ELEMENT = 'seasonal-fx-card';
const EDITOR = 'seasonal-fx-card-editor';

const FESTIVALS = ['christmas', 'newyear', 'pongal', 'republic', 'valentine', 'goodfriday', 'easter', 'independence', 'dussehra', 'diwali'];
const THEME_LABEL = {
  christmas: 'Christmas', newyear: 'New Year', pongal: 'Pongal', republic: 'Republic Day', valentine: "Valentine's Day",
  goodfriday: 'Good Friday', easter: 'Easter', independence: 'Independence Day', dussehra: 'Dussehra', diwali: 'Diwali',
  birthday: 'Birthday',
};

const DEFAULTS = {
  enabled: true,
  theme: 'auto',
  intensity: 5,
  card_effects: true,
  max_cards: 4,
  evening_hour: 18,
  stories: false,        // short bird scenes now and then
  story_every: 15,       // minutes between scenes
  stories_entity: '',
  fps: 'auto',          // 'auto' steps down 60 → 30 → 20 fps when the screen can't keep up; or a fixed 60 / 30 / 20
  min_width: 0,
  reduced_motion: true,
  extra_dates: '',
  birthdays: [],
  birthday_text: 'Happy Birthday',
  show_age: true,
  birthday_first: true,
  birds: true,
  bird_intensity: 5,
  bird_size: 1,
  bird_perch: true,
  birds_on_festivals: true,
  owls_at_night: true,
  enabled_entity: '',
  intensity_entity: '',
  theme_entity: '',
  birds_entity: '',
  bird_intensity_entity: '',
  debug: false,
};
FESTIVALS.forEach((f) => { DEFAULTS['show_' + f] = true; });

// Festivals on the Hindu calendar: main day per year (MM-DD).
// Pongal = Thai Pongal, Dussehra = Vijayadashami, Diwali = Lakshmi Puja.
// Add later years from the card's "Extra dates" option, e.g. "diwali=2031-11-14".
const LUNAR_DATES = {
  pongal: { 2027: '01-15', 2028: '01-15', 2029: '01-14', 2030: '01-14' },
  dussehra: { 2026: '10-20', 2027: '10-09', 2028: '09-27', 2029: '10-16', 2030: '10-06' },
  diwali: { 2026: '11-08', 2027: '10-29', 2028: '10-17', 2029: '11-05', 2030: '10-26' },
};
// Days shown around the main day: Bhogi..Kaanum Pongal, Ayudha Puja..Vijayadashami, Dhanteras..Bhai Dooj.
const WINDOWS = { pongal: [-1, 2], dussehra: [-1, 0], diwali: [-2, 2] };

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const lerp = (a, b, t) => a + (b - a) * t;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function mulberry32(seed) {
  let a = seed | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const dayNum = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 86400000);

function easterSunday(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return [month, day];
}

function parseExtraDates(s) {
  const out = {};
  String(s || '').split(/[,;\n]+/).forEach((part) => {
    const m = part.trim().match(/^([a-z]+)\s*[=:]\s*(\d{4})-(\d{1,2})-(\d{1,2})$/i);
    if (!m) return;
    const k = m[1].toLowerCase();
    if (!WINDOWS[k]) return;
    (out[k] = out[k] || {})[+m[2]] = String(m[3]).padStart(2, '0') + '-' + String(m[4]).padStart(2, '0');
  });
  return out;
}

// Which festival (if any) is on for this date, honouring the per-festival switches.
function festivalFor(date, cfg) {
  cfg = cfg || DEFAULTS;
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate(), n = dayNum(y, m, d);
  const on = (k) => cfg['show_' + k] !== false;
  if (on('christmas') && m === 12 && d >= 24 && d <= 30) return 'christmas';
  if (on('newyear') && ((m === 12 && d === 31) || (m === 1 && d === 1))) return 'newyear';
  if (on('republic') && m === 1 && d === 26) return 'republic';
  if (on('valentine') && m === 2 && d === 14) return 'valentine';
  if (on('independence') && m === 8 && d === 15) return 'independence';
  const [em, ed] = easterSunday(y);
  const en = dayNum(y, em, ed);
  if (on('goodfriday') && n === en - 2) return 'goodfriday';
  if (on('easter') && n === en) return 'easter';
  const extra = parseExtraDates(cfg.extra_dates);
  for (const k of ['pongal', 'dussehra', 'diwali']) {
    if (!on(k)) continue;
    let md = (extra[k] && extra[k][y]) || LUNAR_DATES[k][y];
    if (!md && k === 'pongal') md = '01-14';          // Thai Pongal is always 14 or 15 January
    if (!md) continue;
    const [mm, dd] = md.split('-').map(Number);
    const c = dayNum(y, mm, dd);
    const [a, b] = WINDOWS[k];
    if (n >= c + a && n <= c + b) return k;
  }
  return null;
}

function parseBirthDate(s) {
  const t = String(s || '').trim();
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return { y: +m[1], m: +m[2], d: +m[3] };
  m = t.match(/^(\d{1,2})-(\d{1,2})$/);                       // MM-DD
  if (m) return { y: null, m: +m[1], d: +m[2] };
  m = t.match(/^(\d{1,2})[/.](\d{1,2})(?:[/.](\d{4}))?$/);    // DD/MM or DD/MM/YYYY
  if (m) return { y: m[3] ? +m[3] : null, m: +m[2], d: +m[1] };
  return null;
}

function ordinal(n) {
  const v = n % 100;
  if (v >= 11 && v <= 13) return n + 'th';
  return n + (['th', 'st', 'nd', 'rd'][n % 10] || 'th');
}

function entityName(hass, id) {
  const st = id && hass && hass.states[id];
  if (!st) return '';
  return String(st.attributes.friendly_name || '').split(' ')[0];
}

const TRUTHY = new Set(['on', 'true', 'home', 'open', 'active', '1', 'yes']);

function activeBirthdays(date, cfg, hass) {
  const list = Array.isArray(cfg.birthdays) ? cfg.birthdays : [];
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const out = [];
  list.forEach((b) => {
    if (!b) return;
    let on = false, age = null;
    const hl = b.highlight_entity && hass && hass.states[b.highlight_entity];
    if (hl && TRUTHY.has(String(hl.state).toLowerCase())) on = true;
    const p = parseBirthDate(b.date);
    if (p && p.m >= 1 && p.m <= 12 && p.d >= 1 && p.d <= 31) {
      let bd = p.d;
      if (p.m === 2 && bd === 29 && !leap) bd = 28;            // 29 Feb birthdays on 28 Feb
      if (p.m === m && bd === d) {
        on = true;
        if (p.y && cfg.show_age !== false) { const a = y - p.y; if (a > 0 && a < 120) age = a; }
      }
    }
    if (on) out.push({ name: b.name || entityName(hass, b.entity) || 'You', entity: b.entity || '', age });
  });
  return out;
}

function normTheme(v) {
  if (v == null) return null;
  const s = String(v).toLowerCase().replace(/[^a-z]/g, '');
  if (!s || s === 'unknown' || s === 'unavailable') return null;
  if (s === 'auto' || s === 'automatic') return 'auto';
  if (s === 'off' || s === 'none' || s === 'birdsonly') return 'off';
  for (const k of [...FESTIVALS, 'birthday']) {
    if (s === k || s === THEME_LABEL[k].toLowerCase().replace(/[^a-z]/g, '')) return k;
  }
  if (s === 'deepavali') return 'diwali';
  if (s === 'dasara' || s === 'vijayadashami') return 'dussehra';
  if (s === 'valentine' || s === 'valentines') return 'valentine';
  return null;
}

// Soft round glow, pre-rendered once per colour.
const SPRITES = new Map();
function glowSprite(rgb) {
  let s = SPRITES.get(rgb);
  if (s) return s;
  s = document.createElement('canvas');
  s.width = s.height = 64;
  const g = s.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},1)`);
  gr.addColorStop(0.3, `rgba(${rgb},0.5)`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  SPRITES.set(rgb, s);
  return s;
}
function drawGlow(ctx, x, y, r, rgb, a) {
  if (a <= 0.003 || r <= 0) return;
  const p = ctx.globalAlpha;
  ctx.globalAlpha = p * Math.min(1, a);
  ctx.drawImage(glowSprite(rgb), x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = p;
}
function shade(hex, f) {
  // f < 0 darkens, f > 0 lightens
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
}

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
    name: 'Spotted owlet', L: 28, flock: [1, 1], night: true,
    body: { back: '#7d6a56', belly: '#efe6d6', h: 1.35, bars: true },
    head: { color: '#7d6a56', r: 0.2, x: 0.17, y: -0.19, marks: ['disc', 'discbrow', 'spots'] },
    beak: { type: 'owl', len: 0.06, color: '#d8c58c' },
    eye: { iris: '#f7d23b', size: 0.05 },
    wing: { color: '#76624e', dark: '#5a4938', span: 0.84, chord: 1.3, shape: 'round', spots: true, tipExt: 0 },
    tail: { type: 'short', len: 0.15, color: '#6e5c49', angle: 0.3 },
    legs: { color: '#dccfb6', len: 0.08, crouch: 0.6 },
    fl: { style: 'owl', hz: 5, speed: 105, amp: 0.9, upFold: 0.7, agility: 1.8 },
    perch: { pitch: -1.0, t: [40, 120], chance: 0.92, hop: false, flick: false, owl: true },
    front: {
      body: ['#8d7963', '#5f4e3d'], breast: ['#f1e9db', '#d9ccb5'], mark: 'mottle', markColor: 'rgba(122,96,70,0.7)',
      wing: ['#7b6751', '#55452f'], wingSpots: 'rgba(246,240,228,0.85)',
      head: ['#907c65', '#675543'], headSpots: 'rgba(248,243,232,0.9)',
      face: 'pair', disc: '#e8ddc9', brow: '#fbf8f1', throat: '#f6f1e6',
      iris: '#f5cf2f', lid: '#76634f', beak: '#d9c58b', feet: '#e4d7bf', talon: '#34302b',
      tail: { color: '#5c4b3a', len: 0.06 },
    },
  },
  barnowl: {
    name: 'Barn owl', L: 36, flock: [1, 1], night: true,
    body: { back: '#c8a263', belly: '#f6f1e8', h: 1.3, dots: true },
    head: { color: '#cdab6e', r: 0.2, x: 0.17, y: -0.18, marks: ['disc'], disc: '#f8f4ee', discRim: '#b88a4e', discBig: true },
    beak: { type: 'owl', len: 0.07, color: '#e9d9c8' },
    eye: { iris: '#140e0c', size: 0.038, pupil: 0 },
    wing: { color: '#c9a466', dark: '#9b8463', span: 0.98, chord: 1.3, shape: 'round', spots: true, tipExt: 0.02, under: '#f1ece3' },
    tail: { type: 'short', len: 0.17, color: '#c4a36c', angle: 0.3 },
    legs: { color: '#f2ece1', len: 0.2, crouch: 0.8 },
    fl: { style: 'owl', hz: 3.4, speed: 95, amp: 1.0, upFold: 0.7, agility: 1.6 },
    perch: { pitch: -1.0, t: [40, 110], chance: 0.9, hop: false, flick: false, owl: true },
    front: {
      h: 1.04, legs: 0.09,
      body: ['#d3b072', '#a98a5a'], breast: ['#fbf8f2', '#efe6d8'], breastW: 0.26, mark: 'dots', markColor: 'rgba(95,70,45,0.75)',
      wing: ['#d4b173', '#9f8662'], wingSpots: 'rgba(250,248,242,0.9)', wingGrey: 'rgba(140,140,140,0.32)',
      head: ['#d8b97c', '#b1915f'], headSpots: 'rgba(255,255,255,0.8)', hw: 0.3, hh: 0.27,
      face: 'heart', disc: '#fbf8f3', rim: '#b9864a',
      iris: '#140e0c', pupil: 0, eyeR: 0.046, eyeX: 0.085, eyeY: -0.01, lid: '#efe7da', smudge: 'rgba(150,105,70,0.4)', eyeRing: 'rgba(0,0,0,0)',
      beak: '#e8d6c3', beakLen: 1.25, beakY: 0.03, feet: '#f4efe6', talon: '#2f2a26',
      tail: { color: '#c7a66d', len: -0.04 }, sway: true,
    },
  },
  scops: {
    name: 'Indian scops owl', L: 25, flock: [1, 1], night: true,
    body: { back: '#7a6e61', belly: '#c2b39c', h: 1.4, streaks: 'rgba(55,42,32,0.55)' },
    head: { color: '#7d7163', r: 0.19, x: 0.16, y: -0.2, marks: ['tufts', 'disc'], disc: '#cdbfa7', discRim: '#4d4035', tuft: '#6b5f52' },
    beak: { type: 'owl', len: 0.05, color: '#b8ad8e' },
    eye: { iris: '#c4621c', size: 0.045 },
    wing: { color: '#776a5b', dark: '#51463c', span: 0.8, chord: 1.25, shape: 'round', spots: true, tipExt: 0 },
    tail: { type: 'short', len: 0.16, color: '#6e6256', angle: 0.3 },
    legs: { color: '#cdbfa8', len: 0.07, crouch: 0.6 },
    fl: { style: 'owl', hz: 5.5, speed: 100, amp: 0.95, upFold: 0.7, agility: 2 },
    perch: { pitch: -1.05, t: [40, 110], chance: 0.92, hop: false, flick: false, owl: true },
    front: {
      w: 0.86, h: 1.08,
      body: ['#867a6c', '#5d5248'], breast: ['#d4c7b1', '#b8a991'], breastW: 0.21, mark: 'streaks', markColor: 'rgba(52,40,30,0.75)',
      wing: ['#7f7264', '#554a40'], wingSpots: 'rgba(240,232,215,0.9)', scapulars: true,
      head: ['#8a7e70', '#635749'], headSpots: 'rgba(40,30,22,0.45)', hw: 0.26, hh: 0.235,
      face: 'ring', disc: '#cfc2ab', rim: '#3f342b', brow: '#ece4d4',
      tufts: { len: 0.17, color: '#6f6255', edge: '#2f2721' },
      iris: '#d2701f', eyeR: 0.062, lid: '#7a6e61', beak: '#c0b597', feet: '#d6c9b2', talon: '#3a332c',
      tail: { color: '#6a5e52', len: 0.08 }, stretch: true,
    },
  },
  hawkowl: {
    name: 'Brown hawk-owl', L: 30, flock: [1, 1], night: true,
    body: { back: '#4b3527', belly: '#efe6da', h: 1.15, streaks: 'rgba(120,62,30,0.75)' },
    head: { color: '#4a3426', r: 0.16, x: 0.2, y: -0.16, marks: ['forehead'], throat: '#efe8dc' },
    beak: { type: 'owl', len: 0.05, color: '#8c8a7e' },
    eye: { iris: '#f5cd2a', size: 0.045 },
    wing: { color: '#4d3829', dark: '#33241a', span: 0.95, chord: 1.05, shape: 'point', tipExt: 0.06 },
    tail: { type: 'medium', len: 0.42, color: '#4a3527', angle: 0.35, bars: 'rgba(140,115,88,0.8)' },
    legs: { color: '#e6c84a', len: 0.08, crouch: 0.6 },
    fl: { style: 'glide', hz: 6.5, speed: 150, amp: 0.9, upFold: 0.68, agility: 2.6 },
    perch: { pitch: -1.1, t: [30, 90], chance: 0.9, hop: false, flick: false, owl: true },
    front: {
      w: 0.9, h: 1.05,
      body: ['#5a4232', '#3a2a1f'], breast: ['#f4ede2', '#e6dbcb'], breastW: 0.22, mark: 'drops', markColor: 'rgba(125,64,30,0.85)',
      wing: ['#56402f', '#36271c'],
      head: ['#5a4333', '#3c2c21'], hw: 0.24, hh: 0.225,
      face: 'none', brow: '#f2ece2',
      iris: '#f7cf2b', pupil: 0.55, eyeR: 0.064, eyeX: 0.098, lid: '#4a3628', beak: '#77756b', feet: '#e8c84b', talon: '#2a2622', feetBare: true,
      tail: { color: '#4a3527', len: 0.27, w: 0.09, bars: 'rgba(150,125,96,0.85)' }, quick: true,
    },
  },
  eagleowl: {
    name: 'Indian eagle-owl', L: 46, flock: [1, 1], night: true,
    body: { back: '#8a6a45', belly: '#d9bd8e', h: 1.35, streaks: 'rgba(60,40,22,0.6)' },
    head: { color: '#8f6f49', r: 0.2, x: 0.16, y: -0.2, marks: ['tufts', 'disc'], disc: '#c8a676', discRim: '#3a2a1a', tuft: '#6e5235' },
    beak: { type: 'owl', len: 0.06, color: '#2a2622' },
    eye: { iris: '#f08a1d', size: 0.05 },
    wing: { color: '#80623f', dark: '#4f3b25', span: 0.92, chord: 1.3, shape: 'round', spots: true, tipExt: 0 },
    tail: { type: 'short', len: 0.2, color: '#7b5e3d', angle: 0.3, bars: 'rgba(60,44,26,0.7)' },
    legs: { color: '#d7bd90', len: 0.09, crouch: 0.6 },
    fl: { style: 'owl', hz: 2.8, speed: 100, amp: 0.9, upFold: 0.72, agility: 1.4 },
    perch: { pitch: -1.0, t: [40, 110], chance: 0.9, hop: false, flick: false, owl: true },
    front: {
      w: 1.08, h: 1.04,
      body: ['#94734b', '#634a2f'], breast: ['#dfc596', '#cba97a'], breastW: 0.25, mark: 'streakbar', markColor: 'rgba(58,38,20,0.8)',
      wing: ['#8a6a44', '#5a432b'], wingSpots: 'rgba(225,195,140,0.85)',
      head: ['#9a7a52', '#6b5136'], headSpots: 'rgba(40,26,14,0.5)', hw: 0.29, hh: 0.26,
      face: 'ring', disc: '#c9a673', rim: '#2e2216', throat: '#f4eee2',
      tufts: { len: 0.24, color: '#7a5c3c', edge: '#2b1f14' },
      iris: '#f2871a', eyeR: 0.07, lid: '#8a6a45', beak: '#2b2520', feet: '#dcc39a', talon: '#2a221b',
      tail: { color: '#6f5436', len: 0.035, w: 0.1 },
    },
  },
  nightjar: {
    name: 'Indian nightjar', L: 31, flock: [1, 1], night: true,
    body: { back: '#7a6b59', belly: '#a3927a', h: 1.0, mottle: true, bars: true },
    head: { color: '#73644f', r: 0.15, x: 0.24, y: -0.08, flat: 0.82, marks: ['throat', 'collar'], throat: '#f1ece2', collar: 'rgba(196,160,104,0.75)' },
    beak: { type: 'gape', len: 0.045, color: '#2a2420' },
    eye: { size: 0.04, shine: 'rgba(255,140,80,0.95)' },
    wing: { color: '#74654f', dark: '#3f352b', span: 1.12, chord: 0.72, shape: 'point', patch: '#f4f0e8', tipExt: 0.12, mottle: true },
    tail: { type: 'medium', len: 0.46, color: '#6c5d4a', tip: '#f0ebe0', angle: 0.06, bars: 'rgba(60,50,40,0.6)' },
    legs: { color: '#6b5b4a', len: 0.03, crouch: 0.9 },
    fl: { style: 'jink', hz: 5, speed: 125, amp: 1.05, upFold: 0.62, agility: 3.4, glideV: 0.72 },
    perch: { pitch: -0.1, t: [20, 60], chance: 0.75, hop: false, flick: false, gape: true, low: true },
  },
  nightheron: {
    name: 'Black-crowned night heron', L: 48, flock: [1, 2], night: true,
    body: { back: '#1f2b33', belly: '#e8edf0', h: 1.25, sheen: '#3c5866' },
    head: { color: '#1d2930', r: 0.165, x: 0.23, y: -0.09, rot: 0.22, marks: ['plume', 'face'], face: '#eef2f3' },
    beak: { type: 'heavy', len: 0.21, color: '#1a1d20' },
    eye: { iris: '#d0202a', size: 0.03 },
    wing: { color: '#8f9ba4', dark: '#5d6972', span: 0.95, chord: 1.15, shape: 'round', tipExt: 0.02, coverts: '#a3aeb6', mantle: '#1f2b33' },
    tail: { type: 'short', len: 0.15, color: '#8a959e', angle: 0.25 },
    legs: { color: '#d8c64a', len: 0.3, crouch: 0.5, trail: true },
    fl: { style: 'steady', hz: 2.6, speed: 135, amp: 1.05, upFold: 0.78, agility: 1.4 },
    perch: { pitch: -0.16, t: [20, 60], chance: 0.6, hop: false, flick: false, calm: true },
  },
  stonecurlew: {
    name: 'Indian stone-curlew', L: 36, flock: [1, 2], night: true,
    body: { back: '#9e8866', belly: '#ece3d3', h: 1.0, streaks: 'rgba(70,52,32,0.6)', backStreaks: true },
    head: { color: '#a18b69', r: 0.15, x: 0.27, y: -0.13, marks: ['supercilium', 'throat'], throat: '#f2ede2' },
    beak: { type: 'cone', len: 0.17, color: '#e8d443', tip: '#1b1a17' },
    eye: { iris: '#f4d63a', size: 0.052, pupil: 0.38 },
    wing: { color: '#9a8463', dark: '#4a3c2c', span: 0.9, chord: 0.95, shape: 'point', patch: '#f4f0e6', wingbar: true, tipExt: 0.05 },
    tail: { type: 'medium', len: 0.3, color: '#8f7a5b', tip: '#2a241d', angle: 0.12 },
    legs: { color: '#d8cd4f', len: 0.5, crouch: 0.95, knees: true },
    fl: { style: 'steady', hz: 5, speed: 150, amp: 0.85, upFold: 0.65, agility: 2 },
    perch: { pitch: -0.18, t: [20, 60], chance: 0.7, hop: false, flick: false, walk: true },
  },
};

const POOLS = {
  dawn: ['koel', 'bulbul', 'myna', 'robin', 'sunbird', 'parakeet', 'bulbul', 'myna', 'nightheron'],
  day: ['myna', 'bulbul', 'sunbird', 'parakeet', 'hoopoe', 'beeeater', 'kingfisher', 'drongo', 'robin', 'koel', 'myna', 'bulbul'],
  dusk: ['swallow', 'drongo', 'beeeater', 'parakeet', 'myna', 'swallow', 'nightheron'],
  // after sunset: night herons leave their roosts, nightjars start hawking insects, hawk-owls and owlets wake up
  evening: ['nightjar', 'nightjar', 'nightheron', 'nightheron', 'hawkowl', 'owlet', 'owlet', 'barnowl', 'swallow'],
  night: ['owlet', 'owlet', 'barnowl', 'barnowl', 'scops', 'scops', 'hawkowl', 'eagleowl', 'nightjar', 'nightjar', 'nightheron', 'stonecurlew', 'stonecurlew'],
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
    this.swayT = rand(3, 8); this.swayA = 0; this.swayPh = 0; this.swayX = 0; this.swayTilt = 0;
    this.tuftT = rand(2, 6); this.tuftTarget = 0.7; this.tuftUp = 0.7;
    this.stretchT = rand(6, 14); this.stretchHold = 0; this.stretchA = 0; this.squint = 0;
    this.gapeT = rand(4, 12); this.gape = 0; this.gapeA = 0; this.walkPh = 0; this.jinkT = rand(0.3, 1);
    // set by bird stories: the scene steers this bird and poses it
    this.story = null; this.puff = 0; this.bowA = 0; this.sink = 0; this.nuzzle = 0; this.carry = null; this.lookAt = null; this.spdK = 1; this.forceFlap = false;
  }

  /* ── steering for bird stories ── */
  lift(up) {
    if (this.state === 'fly') return;
    const s = this.fx.s, sp = this.sp;
    this._snowPuff(4);
    if (this.front) { const p = this._perchPoint(); if (p) { this.x = p.x; this.y = p.y; } this.front = false; this.frontK = 0; }
    this.footX = null; this.hop = null;
    this.fx.release(this);
    this.state = 'fly'; this.goal = null; this.way = [];
    this.vx = this.dir * sp.fl.speed * s * 0.35; this.vy = -sp.fl.speed * s * (up || 0.6);
    this.flapping = true; this.gliding = false; this.cyc = rand(4, 7) / sp.fl.hz; this.fold = 0;
  }
  perchAt(cs, ox) {
    const fx = this.fx, s = fx.s;
    if (this.state !== 'fly') this.lift();
    fx.release(this);
    this.goal = { type: 'perch', cs, ox }; this.way = [];
    fx.occupy(cs, ox - this.L * 0.5, ox + this.L * 0.5, this);
    const tx = cs.r.left + ox, ty = cs.r.top, side = tx >= this.x ? 1 : -1;
    if (Math.abs(tx - this.x) > 260 * s) this.way.push([lerp(this.x, tx, 0.5), Math.min(this.y, ty) - rand(40, 100) * s]);
    this.way.push([tx - side * rand(40, 70) * s, ty - rand(30, 55) * s]);
  }
  flyTo(x, y) { if (this.state !== 'fly') this.lift(); this.goal = { type: 'point', x, y }; this.way = []; }
  storyHop(dx, dur) {
    const g = this.goal;
    if (this.state !== 'perched' || !g || g.type !== 'perch') return;
    this.hop = { from: g.ox, to: g.ox + dx, t: 0, d: dur || 0.22 };
    if (Math.abs(dx) > 1) this.dir = dx > 0 ? 1 : -1;
  }
  _calm() { this.story = null; this.lookAt = null; this.puff = 0; this.bowA = 0; this.sink = 0; this.nuzzle = 0; this.carry = null; this.spdK = 1; this.forceFlap = false; }
  flee(fromX) {
    const sp = this.sp, s = this.fx.s;
    this._calm();
    if (this.state !== 'fly') this.lift(0.95);
    this.dir = this.x >= fromX ? 1 : -1;
    this.vx = this.dir * sp.fl.speed * s * 0.8;
    this.goal = null; this.plan(false);
  }
  storyDone(leaveNow) {
    this._calm();
    if (leaveNow) this.leave();
    else if (this.state === 'perched' || this.state === 'land') this.perchT = rand(4, 12);
    else if (!this.goal || this.goal.type === 'point') { this.goal = null; this.way = []; this.plan(false); }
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
    let spd = fl.speed * s * this.speedMul * this.spdK;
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
      case 'jink':
        // moth-like: short flap bursts, wings-up glides and sudden swerves after insects
        if (this.flapping && this.cyc <= 0) { this.flapping = false; this.gliding = true; this.cyc = rand(0.35, 0.9); }
        else if (!this.flapping && this.cyc <= 0) { this.flapping = true; this.gliding = false; this.cyc = rand(2, 5) / fl.hz; }
        this.jinkT -= dt;
        if (this.jinkT <= 0 && !finalApproach) { this.jinkT = rand(0.35, 1.1); this.vy += rand(-1, 1) * 170 * s; this.vx *= rand(0.75, 1.15); }
        if (this.gliding) this.vy += 15 * s * dt;
        break;
      case 'hover':
        this.flapping = true;
        if (finalApproach && d < 90 * s) this.vy += Math.sin(t * 9 + this.ph) * 60 * s * dt;
        break;
      default: this.flapping = true;
    }
    if (finalApproach || this.forceFlap) this.flapping = true;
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
      this.perchT = this.story ? 1e9 : rand(this.sp.perch.t[0], this.sp.perch.t[1]);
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
      hy = h.walk ? 0 : -Math.sin(u * Math.PI) * 6 * s * (this.L / (30 * s));
      if (h.walk) this.walkPh += dt * 11;
      if (u >= 1) { this.hop = null; fx.release(this); fx.occupy(g.cs, g.ox - this.L * 0.5, g.ox + this.L * 0.5, this); }
    }
    const pp = this._perchPoint(), ft = this._perchFoot();
    this.footX = ft.x; this.footY = ft.y; this.hopLift = clamp(-hy / (6 * s), 0, 1);
    if (sp.perch.owl) { this.front = true; this.frontK = Math.min(1, this.frontK + dt * 4); this.x = ft.x; this.y = ft.y; }
    else { this.x = pp.x; this.y = pp.y + hy + this.sink; }
    this.breathPh += dt * (sp.perch.owl ? 1.6 : 2.6);
    this.ruffleT -= dt;
    if (this.ruffleT <= 0) { this.ruffle = 0.35; this.ruffleT = rand(8, 22); }
    if (this.ruffle > 0) this.ruffle -= dt;
    if (sp.perch.owl) {
      const F = sp.front || {};
      this.turnT -= dt;
      if (this.lookAt) { this.turnTarget = clamp((this.lookAt.x - this.x) / (this.L * 2.5), -1, 1); this.turnT = 0.5; }
      else if (this.turnT <= 0) { this.turnTarget = pick([-1, -0.6, 0, 0, 0, 0.55, 1]); this.turnT = F.quick ? rand(0.5, 2.2) : rand(1.2, 4.5); }
      this.turn += (this.turnTarget - this.turn) * Math.min(1, dt * (F.quick ? 10 : 7));
      if (F.sway) {
        // barn owls sway the head side to side to judge distance
        this.swayT -= dt;
        if (this.swayT <= 0) { this.swayA = 1; this.swayPh = 0; this.swayT = rand(7, 16); }
        if (this.swayA > 0) { this.swayPh += dt; this.swayA = Math.max(0, this.swayA - dt * 0.45); }
        const k = Math.sin(this.swayPh * 7) * this.swayA;
        this.swayX = k * 0.07; this.swayTilt = k * 0.22;
      }
      if (F.stretch) {
        // scops owls stretch tall and thin, tufts up and eyes narrowed, when something catches their attention
        this.stretchT -= dt;
        if (this.stretchT <= 0) { this.stretchHold = rand(2.5, 5); this.stretchT = rand(14, 30); }
        if (this.stretchHold > 0) this.stretchHold -= dt;
        this.stretchA += ((this.stretchHold > 0 ? 1 : 0) - this.stretchA) * Math.min(1, dt * 4);
        this.squint = this.stretchA * 0.6;
      }
      if (F.tufts) {
        this.tuftT -= dt;
        if (this.tuftT <= 0) { this.tuftTarget = pick([0.35, 0.7, 0.7, 1]); this.tuftT = rand(3, 9); }
        this.tuftUp += ((this.stretchA > 0.3 ? 1 : this.tuftTarget) - this.tuftUp) * Math.min(1, dt * 3);
      }
      this.tiltT -= dt;
      if (this.lookAt) { this.tiltTarget = clamp((this.lookAt.x - this.x) / (this.L * 9), -0.4, 0.4); this.tiltT = 0.5; }
      else if (this.tiltT <= 0) { this.tiltTarget = Math.random() < 0.45 ? rand(-0.38, 0.38) : 0; this.tiltT = rand(1.5, 4.5); }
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
      else { this.look = 1; this.lookT = sp.perch.calm ? rand(8, 18) : sp.perch.owl ? rand(3, 8) : rand(1.5, 5); }
    }
    if (sp.perch.gape) {
      // nightjars open their huge gape now and then
      this.gapeT -= dt;
      if (this.gapeT <= 0) { this.gape = 0.7; this.gapeT = rand(6, 15); }
      if (this.gape > 0) this.gape -= dt;
      this.gapeA = this.gape > 0 ? Math.sin(Math.PI * (1 - this.gape / 0.7)) : 0;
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
    if (this.lookAt && !this.hop && !sp.perch.owl) { const dx = this.lookAt.x - this.x; if (Math.abs(dx) > 4) this.dir = dx > 0 ? 1 : -1; this.look = 1; }
    if ((sp.perch.hop || sp.perch.walk) && !this.hop && this.preen <= 0 && !this.story) {
      this.hopT -= dt;
      if (this.hopT <= 0) {
        const walk = !!sp.perch.walk;
        this.hopT = walk ? rand(3, 9) : rand(2, 7);   // stone-curlews walk a few steps, then freeze
        const dirH = Math.random() < 0.65 ? this.dir : -this.dir;
        const to = g.ox + dirH * (walk ? rand(0.5, 1.4) : rand(0.4, 1.0)) * this.L;
        const m = Math.max(g.cs.rad, 10 * s) + this.L * 0.6;
        const free = !g.cs.occ.some((o) => o.owner !== this && to > o.x0 - this.L * 0.4 && to < o.x1 + this.L * 0.4);
        if (to > m && to < g.cs.r.width - m && free) { this.dir = dirH; this.hop = { from: g.ox, to, t: 0, d: walk ? Math.abs(to - g.ox) / (this.L * 0.9) : 0.22, walk }; }
      }
    }
    if (!this.hop && !sp.perch.owl && !sp.perch.low && !this.story && Math.random() < dt * 0.05) this.dir = -this.dir;
    if (!this.story) { this.perchT -= dt; if (this.perchT <= 0) this.takeoff(true); }
  }

  _anim(dt, t) {
    const fl = this.sp.fl;
    let target = 0;
    if (this.state === 'perched') {
      this.wa = 0; this.fold = 1; this.legs = 1;
      target = this.sp.perch.pitch + this.bowA;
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
        this.wa = (fl.glideV || 0.12) + Math.sin(t * 1.3 + this.ph) * 0.03; this.wf = 1; this.fold = Math.max(0, this.fold - dt * 9);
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
  if (B.streaks) { ctx.strokeStyle = B.streaks; ctx.lineWidth = 0.014; for (let i = 0; i < 9; i++) { const x = 0.21 - (i % 5) * 0.065 - (i > 4 ? 0.03 : 0), y = (i > 4 ? 0.075 : 0.025) * h; ctx.beginPath(); ctx.moveTo(x, y - 0.022); ctx.lineTo(x - 0.012, y + 0.025); ctx.stroke(); } }
  if (B.backStreaks) { ctx.strokeStyle = B.streaks; ctx.lineWidth = 0.012; for (let i = 0; i < 6; i++) { const x = 0.14 - i * 0.07; ctx.beginPath(); ctx.moveTo(x, -0.13 * h); ctx.lineTo(x - 0.045, -0.105 * h); ctx.stroke(); } }
  if (B.dots) { ctx.fillStyle = 'rgba(90,65,40,0.6)'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(0.19 - i * 0.055, (0.03 + (i % 2) * 0.045) * h, 0.006, 0, TAU); ctx.fill(); } }
  if (B.mottle) { for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 3 ? 'rgba(40,30,22,0.45)' : 'rgba(235,222,200,0.45)'; ctx.beginPath(); ctx.ellipse(0.21 - i * 0.047, (-0.11 + ((i * 5) % 7) * 0.013) * h, 0.019, 0.008, 0.3, 0, TAU); ctx.fill(); } }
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
  if (T.bars) { ctx.save(); ctx.clip(); ctx.fillStyle = T.bars; for (let i = 0; i < 4; i++) ctx.fillRect(-len * (0.18 + i * 0.21), -0.2, len * 0.07, 0.4); ctx.restore(); }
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
  const trail = Lg.trail && !perched;          // herons fly with the legs stretched out behind
  const k = perched || trail ? 1 : b.legs;
  if (k <= 0.02) return;
  const len = Lg.len * k * (perched ? (Lg.crouch || 0.7) : trail ? 1.35 : 1);
  const lean = perched ? 0.12 : 0.45;
  const walking = perched && b.hop && b.hop.walk;
  ctx.strokeStyle = Lg.color;
  for (const dx of [-0.035, 0.03]) {
    ctx.save();
    ctx.translate(rx + dx - (trail ? 0.08 * (1 - b.legs) : 0), ry);
    const swing = walking ? Math.sin(b.walkPh + (dx < 0 ? 0 : Math.PI)) * 0.32 : 0;
    ctx.rotate(trail ? lerp(1.35, -b.pitch + lean, b.legs) : -b.pitch + lean + swing);
    ctx.lineWidth = 0.026;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke();
    if (Lg.knees) { ctx.fillStyle = Lg.color; ctx.beginPath(); ctx.arc(0, len * 0.5, 0.021, 0, TAU); ctx.fill(); }
    ctx.translate(0, len);
    ctx.rotate(-lean - swing * 0.5);         // toes lie along the edge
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
      if (!Lg.knees) { ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.035, -0.002, -0.05, 0.016); } // hind toe (stone-curlews have none)
    }
    ctx.stroke();
    ctx.restore();
  }
  if (perched && !sp.perch.low) {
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
  if (W.mantle) { ctx.fillStyle = W.mantle; ctx.beginPath(); ctx.ellipse(-0.04, -0.13, 0.27, 0.078, 0.05, 0, TAU); ctx.fill(); }
  if (W.mottle) { for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 3 ? 'rgba(30,22,16,0.4)' : 'rgba(240,228,205,0.45)'; ctx.beginPath(); ctx.ellipse(0.08 - i * 0.04, -0.09 + ((i * 3) % 5) * 0.025, 0.016, 0.007, -0.1, 0, TAU); ctx.fill(); } }
  if (W.wingbar) { ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(30,24,18,0.85)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(0.13, -0.075); ctx.quadraticCurveTo(-0.02, -0.095, -0.2, -0.065); ctx.stroke(); ctx.strokeStyle = '#f3efe5'; ctx.lineWidth = 0.02; ctx.stroke(); ctx.lineCap = 'round'; }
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
  else if (W.under) { g.addColorStop(0, W.under); g.addColorStop(1, shade(W.under, -0.2)); }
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
  const pa = b.preenA || 0, nz = b.nuzzle || 0;
  ctx.translate(hx - 0.12 * pa + 0.1 * nz, hy + 0.1 * pa + 0.07 * nz);
  ctx.rotate(1.1 * pa + 0.45 * nz + (b.state === 'perched' ? H.rot || 0 : 0));
  if (b.look < 0) ctx.scale(-1, 1);
  const marks = H.marks || [];
  const fl = H.flat || 1;
  // ear tufts and plumes sit behind the head outline
  if (marks.includes('tufts')) {
    ctx.fillStyle = H.tuft || H.color;
    for (const [ox, k] of [[-0.12, 0.8], [0.2, 1]]) {
      ctx.beginPath(); ctx.moveTo(hr * (ox - 0.2), -hr * 0.72); ctx.quadraticCurveTo(hr * (ox - 0.04), -hr * 1.2, hr * (ox + 0.1), -hr * (0.95 + 0.6 * k));
      ctx.quadraticCurveTo(hr * (ox + 0.16), -hr * 1.05, hr * (ox + 0.34), -hr * 0.68); ctx.closePath(); ctx.fill();
    }
  }
  if (marks.includes('plume')) {
    ctx.strokeStyle = '#f4f6f6'; ctx.lineWidth = 0.011;
    for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(-hr * 0.3, -hr * 0.55); ctx.quadraticCurveTo(-hr * 1.6, -hr * (0.6 - k * 0.3), -hr * (2.6 + k * 0.5), hr * (0.2 + k * 0.25)); ctx.stroke(); }
  }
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
  ctx.beginPath(); ctx.ellipse(0, 0, hr, hr * fl, 0, 0, TAU); ctx.fill();
  if (sp.body.sheen) { ctx.fillStyle = sp.body.sheen; ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.ellipse(-hr * 0.1, -hr * 0.45, hr * 0.6, hr * 0.28, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, hr, hr * fl, 0, 0, TAU); ctx.clip();
  if (marks.includes('crown')) { ctx.fillStyle = H.crown; ctx.beginPath(); ctx.ellipse(-hr * 0.15, -hr * 0.75, hr * 0.95, hr * 0.55, 0, 0, TAU); ctx.fill(); }
  if (marks.includes('nape')) { ctx.fillStyle = 'rgba(120,200,230,0.45)'; ctx.beginPath(); ctx.ellipse(-hr * 0.75, -hr * 0.1, hr * 0.5, hr * 0.8, 0, 0, TAU); ctx.fill(); }
  if (marks.includes('throat')) { ctx.fillStyle = H.throat; ctx.beginPath(); ctx.ellipse(hr * 0.35, hr * 0.75, hr * 0.7, hr * 0.5, 0, 0, TAU); ctx.fill(); }
  if (marks.includes('forehead')) { ctx.fillStyle = H.throat; ctx.beginPath(); ctx.ellipse(hr * 0.85, -hr * 0.2, hr * 0.28, hr * 0.22, 0, 0, TAU); ctx.fill(); }
  if (marks.includes('stripe')) { ctx.strokeStyle = '#111'; ctx.lineWidth = hr * 0.32; ctx.beginPath(); ctx.moveTo(hr * 1.0, hr * 0.02); ctx.lineTo(-hr * 0.8, -hr * 0.12); ctx.stroke(); }
  if (marks.includes('disc')) {
    const big = H.discBig ? 1.25 : 1;
    ctx.fillStyle = H.disc || '#e8ddca'; ctx.beginPath(); ctx.ellipse(hr * 0.45, hr * 0.08, hr * 0.55 * big, hr * 0.6 * big, 0, 0, TAU); ctx.fill();
    if (H.discRim) { ctx.strokeStyle = H.discRim; ctx.lineWidth = hr * 0.1; ctx.beginPath(); ctx.ellipse(hr * 0.45, hr * 0.08, hr * 0.55 * big, hr * 0.6 * big, 0, Math.PI * 0.45, Math.PI * 1.5); ctx.stroke(); }
  }
  if (marks.includes('discbrow')) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = hr * 0.12; ctx.beginPath(); ctx.arc(hr * 0.42, -hr * 0.05, hr * 0.38, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke(); }
  if (marks.includes('face')) {
    ctx.fillStyle = H.face; ctx.beginPath(); ctx.ellipse(hr * 0.35, hr * 0.62, hr * 0.85, hr * 0.55, -0.15, 0, TAU); ctx.fill();
    ctx.strokeStyle = H.face; ctx.lineWidth = hr * 0.12; ctx.beginPath(); ctx.moveTo(hr * 0.98, -hr * 0.08); ctx.quadraticCurveTo(hr * 0.7, -hr * 0.36, hr * 0.25, -hr * 0.32); ctx.stroke();
  }
  if (marks.includes('supercilium')) {
    ctx.lineWidth = hr * 0.11; ctx.strokeStyle = 'rgba(55,40,25,0.85)'; ctx.beginPath(); ctx.moveTo(hr * 0.75, hr * 0.12); ctx.quadraticCurveTo(hr * 0.2, hr * 0.12, -hr * 0.4, hr * 0.02); ctx.stroke();
    ctx.lineWidth = hr * 0.13; ctx.strokeStyle = '#f4efe4'; ctx.beginPath(); ctx.moveTo(hr * 0.85, -hr * 0.22); ctx.quadraticCurveTo(hr * 0.3, -hr * 0.4, -hr * 0.4, -hr * 0.28); ctx.stroke();
  }
  if (marks.includes('collar')) { ctx.strokeStyle = H.collar; ctx.lineWidth = hr * 0.16; ctx.beginPath(); ctx.ellipse(0, 0, hr * 0.98, hr * fl * 0.98, 0, Math.PI * 0.62, Math.PI * 1.2); ctx.stroke(); }
  if (marks.includes('spots')) { ctx.fillStyle = 'rgba(250,245,235,0.9)'; [[-0.55, -0.45], [-0.2, -0.75], [-0.75, 0.05], [-0.45, 0.35], [0.05, -0.85]].forEach(([a, c]) => { ctx.beginPath(); ctx.arc(a * hr, c * hr, hr * 0.07, 0, TAU); ctx.fill(); }); }
  ctx.restore();
  if (marks.includes('ring')) {
    ctx.lineWidth = hr * 0.14;
    ctx.strokeStyle = '#141414'; ctx.beginPath(); ctx.arc(0.0, 0.0, hr * 1.0, Math.PI * 0.22, Math.PI * 0.95); ctx.stroke();
    ctx.strokeStyle = '#f48fb1'; ctx.beginPath(); ctx.arc(0.0, 0.0, hr * 1.12, Math.PI * 0.55, Math.PI * 1.15); ctx.stroke();
  }
  // beak
  const bx = hr * 0.82, by = hr * 0.12, len = K.len;
  if (K.type === 'gape' && b.gapeA > 0.01) {
    const ga = b.gapeA;
    ctx.fillStyle = '#c2645e';
    ctx.beginPath(); ctx.moveTo(hr * 0.12, hr * 0.28); ctx.lineTo(bx + len * 0.9, by - ga * hr * 0.75); ctx.quadraticCurveTo(bx + len * 1.3, by + ga * hr * 0.05, bx + len * 0.8, by + ga * hr * 0.7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a2f26'; ctx.lineWidth = 0.008; ctx.stroke();
  }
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
    case 'heavy':
      ctx.moveTo(bx - 0.02, by - 0.05); ctx.quadraticCurveTo(bx + len * 0.55, by - 0.045, bx + len, by + 0.008); ctx.quadraticCurveTo(bx + len * 0.55, by + 0.04, bx - 0.02, by + 0.05); break;
    case 'gape': {
      const ga = b.gapeA || 0;
      ctx.moveTo(bx - 0.01, by - 0.016 - ga * 0.06); ctx.lineTo(bx + len, by - ga * 0.07); ctx.lineTo(bx - 0.01, by + 0.008); break;
    }
    case 'owl':
      ctx.moveTo(bx - 0.03, by - 0.02); ctx.quadraticCurveTo(bx + 0.03, by - 0.01, bx + 0.01, by + 0.05); ctx.lineTo(bx - 0.03, by + 0.02); break;
    default: {
      const th = K.type === 'cone' ? 0.036 : K.type === 'thin' ? 0.024 : 0.026;
      ctx.moveTo(bx - 0.005, by - th); ctx.quadraticCurveTo(bx + len * 0.6, by - th * 0.75, bx + len, by + 0.004); ctx.quadraticCurveTo(bx + len * 0.6, by + th * 0.8, bx - 0.005, by + th);
    }
  }
  ctx.closePath();
  ctx.fill();
  if (K.tip) { ctx.save(); ctx.clip(); ctx.fillStyle = K.tip; ctx.fillRect(bx + len * 0.55, by - 0.1, len, 0.2); ctx.restore(); }
  if (b.carry === 'twig') {
    ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = 0.022;
    ctx.beginPath(); ctx.moveTo(bx + len * 0.7 - 0.16, by + 0.02); ctx.lineTo(bx + len * 0.7 + 0.2, by + 0.045); ctx.moveTo(bx + len * 0.7 + 0.06, by + 0.035); ctx.lineTo(bx + len * 0.7 + 0.13, by - 0.02); ctx.stroke();
  } else if (b.carry === 'worm') {
    const w = Math.sin((b.ph || 0) * 1.7 + (b.fx ? b.fx.t * 9 : 0)) * 0.03;
    ctx.strokeStyle = '#8bc34a'; ctx.lineWidth = 0.034;
    ctx.beginPath(); ctx.moveTo(bx + len * 0.75, by + 0.01); ctx.quadraticCurveTo(bx + len * 0.75 + 0.05 + w, by + 0.08, bx + len * 0.75 - 0.01 - w, by + 0.15); ctx.stroke();
  }
  if (K.type !== 'owl' && K.type !== 'hook' && K.type !== 'gape') { ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.moveTo(bx, by + 0.002); ctx.lineTo(bx + len * 0.7, by + (K.type === 'curved' ? len * 0.12 : 0.003)); ctx.stroke(); }
  // eye
  const ex = hr * (sp.perch.owl ? 0.42 : 0.36), ey = -hr * (sp.perch.owl ? 0.02 : 0.12), er = E.size;
  if (E.skin) { ctx.fillStyle = E.skin; ctx.beginPath(); ctx.ellipse(ex - er * 0.6, ey + er * 0.2, er * 2.1, er * 1.6, -0.2, 0, TAU); ctx.fill(); }
  if (b.blink > 0) {
    ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = er * 0.5;
    ctx.beginPath(); ctx.moveTo(ex - er, ey); ctx.quadraticCurveTo(ex, ey + er * 0.6, ex + er, ey); ctx.stroke();
  } else {
    if (E.iris) { ctx.fillStyle = E.iris; ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.fill(); const pu = E.pupil != null ? E.pupil : 0.55; if (pu > 0) { ctx.fillStyle = '#0b0b0b'; ctx.beginPath(); ctx.arc(ex + er * 0.12, ey, er * pu, 0, TAU); ctx.fill(); } }
    else { ctx.fillStyle = '#0b0b0b'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.fill(); }
    ctx.fillStyle = E.shine || 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(ex + er * 0.3, ey - er * 0.35, er * 0.3, 0, TAU); ctx.fill();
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

const OWL_DEF = { w: 1, h: 1, legs: 0, breastW: 0.24, hw: 0.28, hh: 0.255, eyeR: 0.068, eyeX: 0.105, eyeY: 0.01, pupil: 0.62, beakLen: 1, beakY: 0.045 };

function owlBreast(ctx, F, cy, rx, ry) {
  // breast pattern, clipped to the pale breast
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = F.markColor; ctx.strokeStyle = F.markColor;
  const top = cy - ry;
  for (let row = 0; row < 7; row++) {
    const y = top + 0.075 + row * 0.07;
    const half = rx * 0.85 * Math.sqrt(Math.max(0, 1 - Math.pow((y - cy) / ry, 2)));
    const n = F.mark === 'dots' ? 6 : F.mark === 'drops' ? 4 : 5;
    for (let i = 0; i < n; i++) {
      const x = -half + ((i + 0.5 + (row % 2 ? 0.5 : 0)) / (n + 0.5)) * half * 2;
      if (Math.abs(x) > half) continue;
      const j = ((i * 7 + row * 3) % 5) * 0.004;
      switch (F.mark) {
        case 'dots':
          if (row < 6 && (i + row) % 2 === 0) { ctx.beginPath(); ctx.arc(x, y + j, 0.0075, 0, TAU); ctx.fill(); }
          break;
        case 'streaks':
          ctx.lineWidth = 0.011; ctx.beginPath(); ctx.moveTo(x, y - 0.026 + j); ctx.lineTo(x + 0.003, y + 0.026 + j); ctx.stroke();
          ctx.lineWidth = 0.005; ctx.beginPath(); ctx.moveTo(x - 0.018, y + j); ctx.lineTo(x + 0.018, y + 0.004 + j); ctx.stroke();
          break;
        case 'drops':
          ctx.beginPath(); ctx.ellipse(x, y + j, 0.017, 0.032, 0, 0, TAU); ctx.fill();
          break;
        case 'streakbar':
          if (y < cy - ry * 0.15) { ctx.lineWidth = 0.016; ctx.beginPath(); ctx.moveTo(x, y - 0.03 + j); ctx.lineTo(x + 0.004, y + 0.03 + j); ctx.stroke(); }
          else if (i === 0) { ctx.lineWidth = 0.005; ctx.globalAlpha = 0.55; for (const yy of [y - 0.02, y + 0.013]) { ctx.beginPath(); ctx.moveTo(-half * 1.2, yy); ctx.quadraticCurveTo(0, yy + 0.014, half * 1.2, yy); ctx.stroke(); } ctx.globalAlpha = 1; }
          break;
        default:
          ctx.beginPath(); ctx.ellipse(x, y + j, 0.022, 0.012, (i - 2) * 0.15, 0, TAU); ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawOwlFront(ctx, b) {
  // front-facing perched owl; origin at the feet on the card edge
  const F = Object.assign({}, OWL_DEF, b.sp.front), L = b.L, tr = b.turn || 0;
  const W = F.w, Hh = F.h, lift = F.legs, st = b.stretchA || 0;
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(L * (0.35 + 0.65 * b.frontK), L);
  const br = Math.sin(b.breathPh || 0), sh = b.ruffle > 0 ? Math.sin(b.ruffle * 45) * 0.04 * (b.ruffle / 0.35) : 0;
  ctx.scale((1 + br * 0.008 + sh) * (1 - 0.15 * st), (1 + br * 0.014 - sh) * (1 + 0.12 * st));
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const by = -lift - 0.36 * Hh, bry = 0.37 * Hh, brx = 0.31 * W;
  // tail hangs over the edge behind the feet
  const T = F.tail;
  ctx.fillStyle = T.color;
  const tw = (T.w || 0.07) * W;
  ctx.beginPath(); ctx.moveTo(-tw, -lift - 0.08); ctx.lineTo(tw, -lift - 0.08); ctx.lineTo(tw * 0.78, T.len); ctx.quadraticCurveTo(0, T.len + 0.03, -tw * 0.78, T.len); ctx.closePath(); ctx.fill();
  if (T.bars) { ctx.save(); ctx.clip(); ctx.strokeStyle = T.bars; ctx.lineWidth = 0.022; for (let y = -0.01; y < T.len; y += 0.065) { ctx.beginPath(); ctx.moveTo(-0.08, y); ctx.lineTo(0.08, y + 0.006); ctx.stroke(); } ctx.restore(); }
  // body and breast
  const g = ctx.createRadialGradient(-0.05 * W, by - 0.09, 0.05, 0, by, 0.42 * Math.max(W, Hh));
  g.addColorStop(0, F.body[0]); g.addColorStop(1, F.body[1]);
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, by, brx, bry, 0, 0, TAU); ctx.fill();
  const cy = -lift - 0.31 * Hh, rx = F.breastW * W, ry = 0.29 * Hh;
  const bg = ctx.createLinearGradient(0, cy - ry, 0, cy + ry);
  bg.addColorStop(0, F.breast[0]); bg.addColorStop(1, F.breast[1]);
  ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, TAU); ctx.fill();
  owlBreast(ctx, F, cy, rx, ry);
  // folded wings at the sides
  for (const d of [-1, 1]) {
    const wx = 0.11 * W, wy = 0.3 * Hh;
    ctx.save(); ctx.translate(d * 0.235 * W, by + 0.01 * Hh); ctx.rotate(d * 0.12);
    const wg = ctx.createLinearGradient(0, -wy, 0, wy); wg.addColorStop(0, F.wing[0]); wg.addColorStop(1, F.wing[1]);
    ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(0, 0, wx, wy, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.clip();
    if (F.wingGrey) { ctx.fillStyle = F.wingGrey; ctx.beginPath(); ctx.ellipse(-d * 0.02, -wy * 0.1, wx * 0.8, wy * 0.75, 0, 0, TAU); ctx.fill(); }
    if (F.wingSpots) { ctx.fillStyle = F.wingSpots; [[0, -0.6], [-0.27, -0.23], [0.27, 0.07], [0, 0.37], [-0.27, 0.63]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x * wx, y * wy, 0.016, 0, TAU); ctx.fill(); }); }
    if (F.scapulars) { ctx.fillStyle = 'rgba(240,232,214,0.9)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(d * wx * 0.35, -wy * 0.7 + i * wy * 0.16, 0.014, 0.022, 0, 0, TAU); ctx.fill(); } }
    ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 0.008;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-wx, wy * (0.2 + i * 0.2)); ctx.quadraticCurveTo(0, wy * (0.3 + i * 0.2), wx, wy * (0.2 + i * 0.2)); ctx.stroke(); }
    ctx.restore(); ctx.restore();
  }
  // soft light from above, shade under the belly
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, by, brx * 1.05, bry, 0, 0, TAU); ctx.clip();
  const lg = ctx.createLinearGradient(0, by - bry, 0, by + bry);
  lg.addColorStop(0, 'rgba(255,255,255,0.1)'); lg.addColorStop(0.35, 'rgba(255,255,255,0)'); lg.addColorStop(0.8, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = lg; ctx.fillRect(-0.45, by - bry, 0.9, bry * 2); ctx.restore();
  // long feathered legs (barn owl)
  if (lift > 0) {
    ctx.fillStyle = F.feet;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 0.035, -lift - 0.06); ctx.quadraticCurveTo(d * 0.07, -lift * 0.5, d * 0.06, -0.01); ctx.lineTo(d * 0.115, -0.01); ctx.quadraticCurveTo(d * 0.13, -lift * 0.5, d * 0.115, -lift - 0.06); ctx.closePath(); ctx.fill(); }
  }
  // feet gripping the edge, talons over the front
  for (const d of [-1, 1]) {
    const fxp = d * 0.085 * Math.max(0.9, W);
    if (!F.feetBare) { ctx.fillStyle = F.feet; ctx.beginPath(); ctx.ellipse(fxp, -0.035, 0.055, 0.042, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = F.feetBare ? F.feet : F.talon; ctx.lineWidth = F.feetBare ? 0.024 : 0.02;
    for (const tx of [-0.035, 0, 0.035]) { const x0 = fxp + tx; ctx.beginPath(); ctx.moveTo(x0, -0.02); ctx.quadraticCurveTo(x0 + tx * 0.4, 0.008, x0 + tx * 0.5, 0.032); ctx.stroke(); }
    if (F.feetBare) { ctx.strokeStyle = F.talon; ctx.lineWidth = 0.014; for (const tx of [-0.035, 0, 0.035]) { const x0 = fxp + tx * 1.5; ctx.beginPath(); ctx.moveTo(x0, 0.026); ctx.lineTo(x0, 0.042); ctx.stroke(); } }
  }
  // head: swivels (features slide and the far side narrows), tilts, bobs, sways
  ctx.save();
  ctx.translate(b.swayX || 0, -lift - 0.75 * Hh - Math.sin((1 - b.bobA) * Math.PI * 4) * 0.035 * b.bobA);
  ctx.rotate((b.tilt || 0) + (b.swayTilt || 0));
  const hw = F.hw, hh = F.hh, fx = tr * 0.075;
  if (F.tufts) {
    const up = b.tuftUp, tl = F.tufts.len * (0.45 + 0.55 * up);
    for (const d of [-1, 1]) {
      const bx0 = fx + d * hw * 0.3, bx1 = fx + d * hw * 0.85, tipx = fx + d * hw * (0.74 + 0.14 * (1 - up)), tipy = -hh * 0.8 - tl;
      ctx.fillStyle = F.tufts.color;
      ctx.beginPath(); ctx.moveTo(bx0, -hh * 0.5); ctx.quadraticCurveTo(tipx - d * 0.04, tipy + tl * 0.4, tipx, tipy); ctx.quadraticCurveTo(tipx + d * 0.025, tipy + tl * 0.5, bx1, -hh * 0.45); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = F.tufts.edge; ctx.lineWidth = 0.012;
      ctx.beginPath(); ctx.moveTo(tipx, tipy); ctx.quadraticCurveTo(tipx + d * 0.025, tipy + tl * 0.5, bx1, -hh * 0.45); ctx.stroke();
    }
  }
  const hg = ctx.createRadialGradient(-0.07, -0.1, 0.03, 0, 0, hw * 1.1);
  hg.addColorStop(0, F.head[0]); hg.addColorStop(1, F.head[1]);
  ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(0, 0, hw, hh, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, hw, hh, 0, 0, TAU); ctx.clip();
  if (F.headSpots) { ctx.fillStyle = F.headSpots; [[-0.16, -0.15], [-0.06, -0.2], [0.05, -0.21], [0.15, -0.15], [-0.22, -0.04], [0.22, -0.04], [0, -0.12], [-0.11, -0.08], [0.11, -0.08]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x * hw / 0.28 + tr * 0.05, y * hh / 0.255, 0.014, 0, TAU); ctx.fill(); }); }
  if (F.face === 'pair') {
    if (F.throat) { ctx.strokeStyle = F.throat; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(fx, 0.09, 0.12, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
  } else if (F.face === 'ring') {
    const rw = hw * 0.8 * (1 - 0.12 * Math.abs(tr)), rh = hh * 0.72;
    ctx.fillStyle = F.disc; ctx.beginPath(); ctx.ellipse(fx, 0.02, rw, rh, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = F.rim; ctx.lineWidth = 0.022; ctx.beginPath(); ctx.ellipse(fx, 0.02, rw, rh, 0, -Math.PI * 0.18, Math.PI * 1.18); ctx.stroke();
    if (F.throat) { ctx.strokeStyle = F.throat; ctx.lineWidth = 0.034; ctx.beginPath(); ctx.ellipse(fx, 0.03, rw * 0.92, rh * 1.12, 0, Math.PI * 0.3, Math.PI * 0.7); ctx.stroke(); }
  } else if (F.face === 'heart') {
    const w = hw * 0.8 * (1 - 0.15 * Math.abs(tr)), top = -hh * 0.72, bot = hh * 0.84, hx = fx;
    ctx.beginPath();
    ctx.moveTo(hx, top + 0.04);
    ctx.bezierCurveTo(hx - w * 0.35, top - 0.03, hx - w * 1.05, top - 0.01, hx - w, top + 0.12);
    ctx.bezierCurveTo(hx - w * 0.95, top + 0.26, hx - w * 0.35, bot - 0.02, hx, bot);
    ctx.bezierCurveTo(hx + w * 0.35, bot - 0.02, hx + w * 0.95, top + 0.26, hx + w, top + 0.12);
    ctx.bezierCurveTo(hx + w * 1.05, top - 0.01, hx + w * 0.35, top - 0.03, hx, top + 0.04);
    const dg = ctx.createRadialGradient(hx, 0, 0.02, hx, 0, hh); dg.addColorStop(0, F.disc); dg.addColorStop(1, '#ece2d2');
    ctx.fillStyle = dg; ctx.fill();
    ctx.strokeStyle = F.rim; ctx.lineWidth = 0.02; ctx.stroke();
    ctx.strokeStyle = 'rgba(190,150,110,0.35)'; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.moveTo(hx, top + 0.06); ctx.lineTo(hx, F.beakY); ctx.stroke();
  }
  for (const d of [-1, 1]) {
    const sc = 1 - Math.max(0, d * tr) * 0.4;
    const ex = fx + d * F.eyeX * (1 - 0.2 * Math.abs(tr)) * (d * tr > 0 ? 1.05 : 0.92), ey = F.eyeY, er = F.eyeR;
    if (F.face === 'pair') {
      ctx.fillStyle = F.disc; ctx.beginPath(); ctx.ellipse(ex, ey + 0.005, er * 1.69 * sc, er * 1.84, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = F.brow; ctx.lineWidth = 0.036;
      ctx.beginPath(); ctx.moveTo(ex + d * er * 1.47 * sc, ey - 0.085); ctx.quadraticCurveTo(ex, ey - 0.135, fx + d * 0.012, ey - 0.03); ctx.stroke();
    }
    if (F.face === 'ring' && F.brow) {
      ctx.strokeStyle = F.brow; ctx.lineWidth = 0.022;
      ctx.beginPath(); ctx.moveTo(fx + d * 0.014, ey - 0.03); ctx.quadraticCurveTo(fx + d * 0.06, ey - er * 1.75, fx + d * hw * 0.72, -hh * 0.52); ctx.stroke();
    }
    if (F.face !== 'none') {
      // fine feathers radiating around the eye
      ctx.strokeStyle = 'rgba(70,50,30,0.16)'; ctx.lineWidth = 0.006;
      for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; ctx.beginPath(); ctx.moveTo(ex + Math.cos(a) * er * 1.25 * sc, ey + Math.sin(a) * er * 1.25); ctx.lineTo(ex + Math.cos(a) * er * 1.9 * sc, ey + Math.sin(a) * er * 1.9); ctx.stroke(); }
    }
    if (F.smudge) { ctx.fillStyle = F.smudge; ctx.beginPath(); ctx.ellipse(ex - d * er * 0.3, ey - er * 0.2, er * 1.5 * sc, er * 1.3, d * 0.5, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, er * sc, er, 0, 0, TAU); ctx.clip();
    const ig = ctx.createRadialGradient(ex, ey, er * 0.25, ex, ey, er);
    ig.addColorStop(0, F.iris); ig.addColorStop(1, shade(F.iris, -0.28));
    ctx.fillStyle = ig; ctx.fillRect(ex - er * 1.2, ey - er * 1.2, er * 2.4, er * 2.4);
    if (F.pupil > 0) { ctx.fillStyle = '#0d0b08'; ctx.beginPath(); ctx.ellipse(ex + tr * 0.012, ey + 0.004, er * F.pupil * sc, er * F.pupil * 1.03, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(ex - er * 0.27 * sc, ey - er * 0.32, er * 0.19, 0, TAU); ctx.fill();
    const lid = Math.max(b.blinkA || 0, b.squint || 0);
    if (lid > 0) { ctx.fillStyle = F.lid; ctx.fillRect(ex - er * 1.2, ey - er * 1.1, er * 2.4, er * 2.2 * lid); }
    ctx.restore();
    ctx.strokeStyle = F.eyeRing || 'rgba(60,45,20,0.5)'; ctx.lineWidth = 0.008; ctx.beginPath(); ctx.ellipse(ex, ey, er * sc, er, 0, 0, TAU); ctx.stroke();
  }
  if (F.face === 'none' && F.brow) {
    // pale patch between the eyes (hawk-owl)
    ctx.fillStyle = F.brow; ctx.beginPath(); ctx.moveTo(fx, -0.075); ctx.quadraticCurveTo(fx + 0.045, -0.03, fx + 0.018, 0.06); ctx.lineTo(fx - 0.018, 0.06); ctx.quadraticCurveTo(fx - 0.045, -0.03, fx, -0.075); ctx.fill();
  }
  const bl = F.beakLen, b0 = F.beakY;
  ctx.fillStyle = F.beak;
  ctx.beginPath(); ctx.moveTo(fx - 0.026, b0); ctx.lineTo(fx + 0.026, b0); ctx.quadraticCurveTo(fx + 0.012, b0 + 0.055 * bl, fx, b0 + 0.073 * bl); ctx.quadraticCurveTo(fx - 0.012, b0 + 0.055 * bl, fx - 0.026, b0); ctx.fill();
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

function drawBird(ctx, b) {
  drawPerchShadow(ctx, b);
  if (b.front) { drawOwlFront(ctx, b); return; }
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(b.dir * b.L, b.L);
  ctx.rotate(b.pitch);
  if (b.state === 'perched') {
    const br = Math.sin(b.breathPh || 0), sh = b.ruffle > 0 ? Math.sin(b.ruffle * 45) * 0.05 * (b.ruffle / 0.35) : 0;
    ctx.scale(1 + br * 0.008 + sh, 1 + br * 0.014 - sh * 0.6);
  }
  if (b.puff) ctx.scale(1 + 0.16 * b.puff, 1 + 0.12 * b.puff);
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
      if (!rising && el < 0) return 'evening';
      if (el < 12) return rising ? 'dawn' : 'dusk';
      return 'day';
    }
    const h = new Date().getHours();
    if (h >= 19 || h < 5) return 'night';
    if (h < 8) return 'dawn';
    if (h >= 18) return 'evening';
    if (h >= 17) return 'dusk';
    return 'day';
  }
  _interval() { const bi = clamp(this.fx.eff.bird_intensity, 1, 10); return lerp(80, 10, (bi - 1) / 9) * rand(0.6, 1.4); }
  make(name, o) {
    const sp = SPECIES[name];
    if (!sp) return null;
    const b = new Bird(this, sp, Object.assign({ fromLeft: Math.random() < 0.5, y: rand(0.12, 0.4) * this.fx.H }, o || {}));
    this.birds.push(b);
    return b;
  }
  update(dt, t, allowed) {
    if (allowed && !(this.fx.stories && this.fx.stories.ep)) {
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
    if (!name && tod === 'night') { if (Math.random() < 0.4 || this.birds.length >= (e.bird_intensity >= 7 ? 2 : 1)) return null; }
    // owls_at_night switches off every night bird (owls, nightjars, night herons, stone-curlews)
    const pool = POOLS[tod].filter((k) => e.owls_at_night !== false || !SPECIES[k].night);
    if (!name && !pool.length) return null;
    const key = name || pick(pool);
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
    if (name && this.fx._wake) this.fx._wake();   // a bird called by name (demo, tests) starts moving straight away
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
    if (this.fx._wake) this.fx._wake();
    return b;
  }
  draw(ctx) { for (const b of this.birds) drawBird(ctx, b); }
}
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

/* ───────────────────────────── Card + editor ───────────────────────────── */

const OVERLAY = (window.__seasonalFxOverlay = window.__seasonalFxOverlay || new SeasonalOverlay());

class SeasonalFxCard extends HTMLElement {
  static getConfigElement() { return document.createElement(EDITOR); }
  static getStubConfig(hass) {
    const people = hass ? Object.keys(hass.states).filter((id) => id.startsWith('person.')).slice(0, 8) : [];
    return {
      theme: 'auto',
      intensity: 5,
      birds: true,
      birthdays: people.map((e) => ({ name: entityName(hass, e) || '', date: '', entity: e })),
    };
  }
  setConfig(config) {
    if (!config || typeof config !== 'object') throw new Error('Invalid configuration');
    this._config = { ...DEFAULTS, ...config };
    OVERLAY.configure(this, this._config);
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    OVERLAY.setHass(hass);
    const edit = this._isEdit();
    if (edit !== this._lastEdit || (edit && OVERLAY.describe() !== this._lastDesc)) this._render();
  }
  get hass() { return this._hass; }
  connectedCallback() { OVERLAY.attach(this); if (this._hass) OVERLAY.setHass(this._hass); this._render(); }
  disconnectedCallback() { OVERLAY.detach(this); }
  getCardSize() { return this._isEdit() ? 1 : 0; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_rows: 0 }; }

  _isEdit() {
    if (this.editMode || this.preview || /[?&]edit=1/.test(location.search)) return true;
    let n = this;
    for (let i = 0; i < 14 && n; i++) {
      const tag = n.localName;
      if (tag === 'hui-card-preview' || tag === 'hui-dialog-edit-card' || tag === 'hui-card-options' || tag === 'hui-card-edit-mode') return true;
      n = n.parentNode || (n.getRootNode && n.getRootNode().host);
    }
    return false;
  }
  _render() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    const edit = this._isEdit();
    this._lastEdit = edit;
    if (!edit) {
      if (this._mode !== 'hidden') { this.shadowRoot.innerHTML = '<style>:host{display:block;height:0;overflow:hidden;margin:0}</style>'; this._mode = 'hidden'; }
      return;
    }
    const desc = OVERLAY.describe();
    this._lastDesc = desc;
    this._mode = 'edit';
    this.shadowRoot.innerHTML = '<style>:host{display:block}.c{display:flex;align-items:center;gap:12px;padding:12px 16px}.i{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#f59e0b,#ec4899);display:flex;align-items:center;justify-content:center;color:#fff;font:600 16px sans-serif;flex-shrink:0}.t{font-weight:500;font-size:14px;color:var(--primary-text-color)}.s{font-size:12px;color:var(--secondary-text-color)}</style>' +
      '<ha-card><div class="c"><div class="i">✦</div><div><div class="t">Seasonal FX</div><div class="s">' + esc(desc) + ' · hidden outside edit mode</div></div></div></ha-card>';
  }
}

const EDITOR_CSS = `
:host{display:block}
.ed{display:flex;flex-direction:column;gap:12px;font-family:var(--paper-font-body1_-_font-family,Roboto,sans-serif);color:var(--primary-text-color)}
details{border:1px solid var(--divider-color,#e0e0e0);border-radius:12px;background:var(--card-background-color,transparent)}
summary{cursor:pointer;padding:12px 14px;font-weight:500;font-size:15px;list-style:none;display:flex;justify-content:space-between;align-items:center}
summary::-webkit-details-marker{display:none}
summary::after{content:'\\25be';opacity:.6;transition:transform .2s}
details[open] summary::after{transform:rotate(180deg)}
.body{padding:4px 14px 14px;display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}
.f{display:flex;flex-direction:column;gap:4px;min-width:0}
.f.wide{grid-column:1 / -1}
.f label{font-size:12px;color:var(--secondary-text-color)}
.f input[type=text],.f input[type=number],.f input[type=date],.f select{box-sizing:border-box;width:100%;padding:8px 10px;border-radius:8px;font-size:14px;
  border:1px solid var(--divider-color,#ccc);background:var(--secondary-background-color,#fafafa);color:var(--primary-text-color);font-family:inherit}
.f input:focus,.f select:focus{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-1px}
.b{flex-direction:row;align-items:center;gap:8px}
.b input{width:18px;height:18px;accent-color:var(--primary-color,#03a9f4);margin:0}
.b label{font-size:14px;color:var(--primary-text-color)}
.rg{display:flex;align-items:center;gap:10px}
.rg input{flex:1;accent-color:var(--primary-color,#03a9f4)}
.rg span{min-width:28px;text-align:right;font-size:14px;font-variant-numeric:tabular-nums}
.people{display:flex;flex-direction:column;gap:10px;padding:4px 14px 14px}
.person{border:1px solid var(--divider-color,#e0e0e0);border-radius:10px;padding:10px 12px;display:grid;grid-template-columns:1fr 1fr auto;gap:8px 10px;align-items:end}
.person .f.ent{grid-column:1 / 3}
.del{cursor:pointer;border:1px solid var(--divider-color,#ccc);background:var(--secondary-background-color,#f5f5f5);color:var(--primary-text-color);border-radius:8px;padding:7px 10px;font-size:13px}
.add{align-self:flex-start;cursor:pointer;border:1px solid var(--divider-color,#ccc);background:var(--secondary-background-color,#f5f5f5);border-radius:8px;padding:8px 14px;font-weight:500;font-size:13px;color:var(--primary-color,#03a9f4)}
.hint{font-size:12px;color:var(--secondary-text-color);grid-column:1 / -1;line-height:1.45}
.today{font-size:13px;padding:10px 12px;border-radius:10px;background:var(--secondary-background-color,#f5f5f5)}
@media (max-width:520px){.body{grid-template-columns:1fr}.person{grid-template-columns:1fr auto}.person .f.ent{grid-column:1 / -1}}
`;

const THEME_OPTIONS = [['auto', 'Automatic (by date)'], ['off', 'Off (birds only)']].concat(FESTIVALS.concat(['birthday']).map((k) => [k, 'Preview: ' + THEME_LABEL[k]]));

const EDITOR_SECTIONS = [
  {
    title: 'General', open: true, fields: [
      ['enabled', 'bool', 'Animations on'],
      ['card_effects', 'bool', 'Effects on cards (snow, diyas, garlands…)'],
      ['theme', 'select', 'Theme', THEME_OPTIONS],
      ['intensity', 'range', 'Festival intensity', { min: 1, max: 10, step: 1 }],
      ['max_cards', 'number', 'Cards to decorate', { min: 0, max: 20 }],
      ['evening_hour', 'number', 'Evening starts at (hour, 0–23)', { min: 0, max: 23 }],
      ['fps', 'select', 'Frame rate', [['auto', 'Auto (steps down if the screen stutters)'], ['60', '60 fps'], ['30', '30 fps (lighter)'], ['20', '20 fps (lightest)']]],
      ['min_width', 'number', 'Hide below screen width (px, 0 = never)', { min: 0, max: 4000, step: 10 }],
      ['reduced_motion', 'bool', 'Pause when the device asks for reduced motion'],
      ['hint_general', 'hint', 'Intensity changes how much falls and floats. Fireworks only fill the sky in the evening (Diwali, New Year).'],
    ],
  },
  {
    title: 'Festivals', fields: FESTIVALS.map((f) => ['show_' + f, 'bool', THEME_LABEL[f]]).concat([
      ['extra_dates', 'text', 'Extra dates for Pongal, Dussehra and Diwali', null, 'wide'],
      ['hint_dates', 'hint', 'Built in: 2026–2030 (Pongal from 2027). Add later years like diwali=2031-11-14, dussehra=2031-10-24, pongal=2031-01-15 (main day; the days around it are added automatically).'],
    ]),
  },
  { title: 'Birthdays', birthdays: true },
  {
    title: 'Birds', fields: [
      ['birds', 'bool', 'Birds'],
      ['bird_perch', 'bool', 'Birds perch on cards'],
      ['bird_intensity', 'range', 'How often birds visit (1 = rare, 10 = often)', { min: 1, max: 10, step: 1 }],
      ['bird_size', 'range', 'Bird size', { min: 0.5, max: 2, step: 0.1 }],
      ['birds_on_festivals', 'bool', 'Birds on festival days'],
      ['owls_at_night', 'bool', 'Owls and night birds after dark'],
      ['stories', 'bool', 'Bird stories'],
      ['story_every', 'range', 'Minutes between stories', { min: 3, max: 60, step: 1 }],
      ['story_now', 'action', 'Play a story now', 'story'],
      ['hint_birds', 'hint', 'Nineteen Indian birds visit by time of day, using sun.sun: koels and bulbuls at dawn, swallows at dusk, nightjars and night herons after sunset, and five kinds of owl, nightjars and stone-curlews at night. They stay away while fireworks are on.'],
      ['hint_stories', 'hint', 'Bird stories are little scenes that play now and then: two mynas squabbling, a bulbul building a nest until the eggs hatch, a cat stalking the birds on a card, a drongo chasing a koel, parakeets preening each other, and an owl catching a moth at night. Only one plays at a time, and nothing runs between them.'],
    ],
  },
  {
    title: 'Control from Home Assistant', fields: [
      ['enabled_entity', 'entity', 'Animations on/off', 'bool'],
      ['theme_entity', 'entity', 'Theme (auto, off or a festival name)', 'sel'],
      ['intensity_entity', 'entity', 'Festival intensity (1–10 or 0–100)', 'num'],
      ['birds_entity', 'entity', 'Birds on/off', 'bool'],
      ['bird_intensity_entity', 'entity', 'Bird frequency (1–10 or 0–100)', 'num'],
      ['stories_entity', 'entity', 'Bird stories on/off', 'bool'],
      ['hint_entities', 'hint', 'Optional. When set, the entity wins over the setting above, so automations and dashboard buttons can change the card.'],
    ],
  },
  { title: 'Advanced', fields: [['debug', 'bool', 'Show debug info on screen']] },
];

const BIRTHDAY_FIELDS = [
  ['name', 'text', 'Name'],
  ['date', 'date', 'Birthday'],
  ['entity', 'entity', 'Person (for the photo)', 'person', 'ent'],
  ['highlight_entity', 'entity', 'Or celebrate while this is on', 'hl', 'ent'],
];

class SeasonalFxCardEditor extends HTMLElement {
  setConfig(config) {
    const json = JSON.stringify(config || {});
    if (json === this._lastJson) return;          // our own change echoed back → keep focus
    this._config = JSON.parse(json);
    if (!Array.isArray(this._config.birthdays)) this._config.birthdays = [];
    this._lastJson = json;
    this._render();
  }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    const n = Object.keys(hass.states).length;
    if (first && this._rendered) this._render();
    else if (n !== this._entityCount) this._fillLists();
    this._entityCount = n;
  }
  // Home Assistant freezes the config it hands back, so always work on a fresh copy.
  _mutable() {
    this._config = JSON.parse(JSON.stringify(this._config || {}));
    if (!Array.isArray(this._config.birthdays)) this._config.birthdays = [];
    return this._config;
  }
  _emit() {
    const cfg = { ...this._config };
    cfg.birthdays = (cfg.birthdays || []).map((p) => { const o = {}; Object.keys(p).forEach((k) => { if (p[k] !== '' && p[k] != null) o[k] = p[k]; }); return o; });
    if (!cfg.birthdays.length) delete cfg.birthdays;
    Object.keys(cfg).forEach((k) => {
      if (k === 'type' || k === 'birthdays') return;
      if (cfg[k] === '' || cfg[k] == null || (k in DEFAULTS && cfg[k] === DEFAULTS[k])) delete cfg[k];
    });
    this._config = cfg;
    this._lastJson = JSON.stringify(cfg);
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: cfg }, bubbles: true, composed: true }));
  }
  _value(key) { const v = this._config[key]; return v == null || v === '' ? DEFAULTS[key] : v; }
  _field(key, type, label, extra, cls, value, prefix) {
    prefix = prefix || '';
    const id = prefix + key;
    const dk = ' data-key="' + esc(key) + '"' + (prefix ? ' data-person="' + prefix.split('-')[1] + '"' : '');
    if (type === 'hint') return '<div class="hint">' + esc(label) + '</div>';
    if (type === 'action') return '<div class="f"><button class="add" data-act="' + esc(extra) + '">' + esc(label) + '</button></div>';
    if (type === 'bool') {
      const on = value == null ? !!DEFAULTS[key] : !!value;
      return '<div class="f b' + (cls === 'wide' ? ' wide' : '') + '"><input type="checkbox" id="' + id + '"' + dk + (on ? ' checked' : '') + '><label for="' + id + '">' + esc(label) + '</label></div>';
    }
    let input;
    if (type === 'select') {
      input = '<select id="' + id + '"' + dk + '>' + extra.map(([v, l]) => '<option value="' + esc(v) + '"' + (String(value) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select>';
    } else if (type === 'range') {
      const o = extra || {};
      input = '<div class="rg"><input type="range" id="' + id + '"' + dk + ' min="' + o.min + '" max="' + o.max + '" step="' + (o.step || 1) + '" value="' + esc(value) + '"><span id="' + id + '-v">' + esc(value) + '</span></div>';
    } else if (type === 'number') {
      const o = extra || {};
      input = '<input type="number" id="' + id + '"' + dk + (o.min != null ? ' min="' + o.min + '"' : '') + (o.max != null ? ' max="' + o.max + '"' : '') + ' step="' + (o.step || 1) + '" value="' + esc(value == null ? '' : value) + '">';
    } else if (type === 'date') {
      const p = parseBirthDate(value);
      const v = p ? (p.y || 2000) + '-' + String(p.m).padStart(2, '0') + '-' + String(p.d).padStart(2, '0') : '';
      input = '<input type="date" id="' + id + '"' + dk + ' value="' + esc(v) + '">';
    } else {
      input = '<input type="text" id="' + id + '"' + dk + (type === 'entity' ? ' list="dl-' + extra + '" autocomplete="off" placeholder="optional"' : '') + ' value="' + esc(value == null ? '' : value) + '">';
    }
    const wide = cls === 'wide' || (type === 'entity' && !prefix);
    return '<div class="f' + (wide ? ' wide' : '') + (cls === 'ent' ? ' ent' : '') + '"><label for="' + id + '">' + esc(label) + '</label>' + input + '</div>';
  }
  _fillLists() {
    if (!this.shadowRoot || !this._hass) return;
    const S = this._hass.states, ids = Object.keys(S).sort();
    const sets = {
      bool: ids.filter((id) => /^(input_boolean|switch|binary_sensor|light|schedule)\./.test(id)),
      num: ids.filter((id) => /^(input_number|number|sensor)\./.test(id)),
      sel: ids.filter((id) => /^(input_select|select|input_text|sensor)\./.test(id)),
      person: ids.filter((id) => /^(person|device_tracker)\./.test(id)),
      hl: ids.filter((id) => /^(input_boolean|binary_sensor|calendar|schedule|switch)\./.test(id)),
    };
    Object.entries(sets).forEach(([k, list]) => {
      const dl = this.shadowRoot.getElementById('dl-' + k);
      if (dl) dl.innerHTML = list.map((id) => '<option value="' + esc(id) + '">' + esc(S[id].attributes.friendly_name || '') + '</option>').join('');
    });
  }
  _render() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    const c = this._config || {};
    const openNow = new Set([...(this.shadowRoot.querySelectorAll('details[open]') || [])].map((d) => d.dataset.sec));
    const isOpen = (key, dflt) => (this._rendered ? openNow.has(key) : dflt);
    let html = '<style>' + EDITOR_CSS + '</style><div class="ed">';
    html += '<div class="today">Today: ' + esc(OVERLAY.describe()) + '</div>';
    EDITOR_SECTIONS.forEach((sec) => {
      html += '<details data-sec="' + esc(sec.title) + '"' + (isOpen(sec.title, !!sec.open) ? ' open' : '') + '><summary>' + esc(sec.title) + (sec.birthdays ? ' (' + (c.birthdays || []).length + ')' : '') + '</summary>';
      if (sec.birthdays) {
        html += '<div class="people">';
        (c.birthdays || []).forEach((p, i) => {
          html += '<div class="person">';
          BIRTHDAY_FIELDS.forEach(([k, type, label, extra, cls], j) => {
            html += this._field(k, type, label, extra, cls, p[k], 'b-' + i + '-');
            if (j === 1) html += '<button class="del" data-act="del" data-i="' + i + '" title="Remove">✕</button>';
          });
          html += '</div>';
        });
        html += '<button class="add" data-act="add">+ Add birthday</button>';
        html += '<div class="body" style="padding:0">' +
          this._field('birthday_text', 'text', 'Greeting', null, '', this._config.birthday_text != null ? this._config.birthday_text : DEFAULTS.birthday_text) +
          this._field('show_age', 'bool', 'Show age (needs the year)', null, '', c.show_age) +
          this._field('birthday_first', 'bool', 'Birthday wins over a festival on the same day', null, 'wide', c.birthday_first) +
          '<div class="hint">The banner says "Happy 30th Birthday, Asha!" with the person\'s photo. Use a highlight entity (input_boolean or calendar) to celebrate on a day of your choosing.</div></div>';
        html += '</div>';
      } else {
        html += '<div class="body">';
        sec.fields.forEach(([k, type, label, extra, cls]) => { html += this._field(k, type, label, extra, cls, type === 'bool' ? c[k] : this._value(k)); });
        html += '</div>';
      }
      html += '</details>';
    });
    html += '</div>' + ['bool', 'num', 'sel', 'person', 'hl'].map((k) => '<datalist id="dl-' + k + '"></datalist>').join('');
    this.shadowRoot.innerHTML = html;
    this._rendered = true;
    this._fillLists();
    this._bind();
  }
  _bind() {
    const root = this.shadowRoot;
    root.querySelectorAll('[data-key]').forEach((el) => {
      el.addEventListener('change', () => this._onField(el));
      if (el.type === 'range') el.addEventListener('input', () => { const o = root.getElementById(el.id + '-v'); if (o) o.textContent = el.value; });
    });
    root.querySelectorAll('button[data-act]').forEach((btn) => btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (btn.dataset.act === 'story') { if (OVERLAY.stories) OVERLAY.stories.play(null, true); return; }
      const list = this._mutable().birthdays;
      if (btn.dataset.act === 'add') {
        const used = new Set(list.map((p) => p.entity));
        const next = this._hass ? Object.keys(this._hass.states).find((id) => id.startsWith('person.') && !used.has(id)) : null;
        list.push({ name: next ? entityName(this._hass, next) : '', date: '', entity: next || '' });
      } else if (btn.dataset.act === 'del') list.splice(+btn.dataset.i, 1);
      this._emit();
      this._render();
    }));
  }
  _onField(el) {
    this._mutable();
    const key = el.dataset.key;
    let v;
    if (el.type === 'checkbox') v = el.checked;
    else if (el.type === 'number' || el.type === 'range') v = el.value === '' ? '' : Number(el.value);
    else if (key === 'fps') v = el.value === 'auto' ? 'auto' : Number(el.value);
    else v = el.value.trim();
    const pi = el.dataset.person;
    if (pi != null) {
      const p = this._config.birthdays[+pi];
      if (!p) return;
      p[key] = v;
      if (key === 'entity' && v && !p.name && this._hass) { p.name = entityName(this._hass, v); this._emit(); this._render(); return; }
      this._emit();
      return;
    }
    this._config[key] = v;
    this._emit();
  }
}

if (!customElements.get(EDITOR)) customElements.define(EDITOR, SeasonalFxCardEditor);
if (!customElements.get(ELEMENT)) customElements.define(ELEMENT, SeasonalFxCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === ELEMENT)) {
  window.customCards.push({
    type: ELEMENT,
    name: 'Seasonal FX Card',
    description: 'Festival animations (Christmas, Pongal, Diwali and more), family birthdays and natural Indian birds over the whole dashboard.',
    preview: false,
    documentationURL: 'https://github.com/gera-devp/seasonal-fx-card',
  });
}
window.SeasonalFx = { VERSION, festivalFor, activeBirthdays, easterSunday, parseBirthDate, normTheme, overlay: OVERLAY, SPECIES, drawBird, STORIES, __Nest: Nest, __Cat: Cat };
console.info('%c SEASONAL-FX-CARD %c v' + VERSION + ' ', 'background:#f59e0b;color:#fff;font-weight:700', 'color:#f59e0b');
