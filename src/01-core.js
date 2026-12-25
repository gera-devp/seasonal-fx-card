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
