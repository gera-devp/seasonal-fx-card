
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
