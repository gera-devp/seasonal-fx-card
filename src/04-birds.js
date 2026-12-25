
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
