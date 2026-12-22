'use strict';
/* HALCYON INTERFEROMETER: THE REALITY BREAKER
 * Sections: constants, level data, pure game logic (testable in Node), browser game. */

// ===================== CONSTANTS =====================
const T = 40, COLS = 32, ROWS = 18, W = COLS * T, H = ROWS * T;
// Physics tuning: pixels and seconds.
const GRAVITY = 1800, JUMP = 700, SPEED = 260, PW = 24, PH = 46, RANGE = 192;
// 8 beam directions, clockwise on screen: E, SE, S, SW, W, NW, N, NE
// Beam directions are indices into this table.
const DIRS = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
const COLORS = { cyan:'#35f0ff', magenta:'#ff4df0', green:'#5dff8a', gold:'#ffd23f' };

// ===================== LEVEL DATA =====================
// All positions are tile coordinates. solids: [x,y,w,h]. spikes: [x,width] in the floor.
// mirror/splitter k = angle in 22.5 degree steps. rail = list of slots a mirror can slide between.
const wall = (x, doorY = 13) => [x, 1, 1, doorY - 1];
const M = (x, y, k, rail) => ({ x, y, k, rail });
const R = (id, x, y, color) => ({ id, x, y, color });
const D = (x, y, need, h = 3) => ({ x, y, h, need });

const LEVELS = [
{ name:'The Awakening', par:45, hue:220, start:[2,15], exit:[29,15], needCrystals:true,
  hazards:[{x1:23,y1:11,x2:23,y2:15,on:1.2,off:2.0}],
  hint:'Climb the platforms and gather all five crystals to power the exit portal.',
  log:'LOG 01: "Subject awake. Memory loss as predicted."',
  solids:[[7,13,4,1],[13,10,4,1],[19,13,3,1],[24,11,5,1]], spikes:[[15,3]],
  crystals:[[8,12],[14,9],[16,13],[20,12],[26,10]] },

{ name:'First Contact', par:60, hue:200, start:[3,15], exit:[29,15],
  spikes:[[16,2]],
  hazards:[{x1:7,y1:11,x2:7,y2:15,on:1.3,off:1.8},{x1:21,y1:9,x2:21,y2:15,on:1.4,off:1.87}],
  hint:'Turn the upper mirror to send the beam down, then turn the lower mirror toward the receiver.',
  log:'LOG 02: "The interferometer does not just measure light. It copies it."',
  solids:[wall(26),[12,13,4,1],[18,10,3,1]], crystals:[[5,15],[14,12],[19,9]],
  emitters:[[1,11,0,'cyan']], mirrors:[M(10,11,0), M(10,14,4)],
  receivers:[R('a',23,14,'cyan')], doors:[D(26,13,['a'])] },

{ name:'Reflection', par:90, hue:255, start:[3,15], exit:[29,15],
  spikes:[[10,2]],
  hazards:[{x1:5,y1:9,x2:5,y2:15,on:1.4,off:1.7},{x1:17,y1:9,x2:17,y2:15,on:1.5,off:1.77}],
  hint:'The debris blocks the low path. Lift the beam over it: up, across, down, then right.',
  log:'LOG 03: "Every reflection is a little late. As if it has to think."',
  solids:[wall(26),[13,13,2,3],[7,13,3,1],[18,13,3,1]], crystals:[[8,12],[14,12],[19,12]],
  emitters:[[1,14,0,'cyan']], mirrors:[M(6,14,3), M(6,10,1), M(22,10,5), M(22,14,1)],
  receivers:[R('a',24,14,'cyan')], doors:[D(26,13,['a'])] },

{ name:'Split Reality', par:100, hue:275, start:[3,15], exit:[29,15],
  hazards:[{x1:6,y1:9,x2:6,y2:15,on:1.4,off:1.6},{x1:16,y1:9,x2:16,y2:15,on:1.5,off:1.67},{x1:20,y1:9,x2:20,y2:15,on:1.4,off:1.74}],
  hint:'The prism passes light straight through AND reflects it. Feed both receivers.',
  log:'LOG 04: "Today there were two of me in the lab. Neither was surprised."',
  solids:[wall(26),[10,13,3,1]], crystals:[[11,12],[15,15],[21,15]],
  emitters:[[1,12,0,'cyan']], splitters:[M(9,12,0)], mirrors:[M(9,9,2), M(18,12,0), M(18,14,5)],
  receivers:[R('a',24,9,'cyan'), R('b',23,14,'cyan')], doors:[D(26,13,['a','b'])] },

{ name:'Color Spectrum', par:120, hue:310, start:[3,15], exit:[29,15],
  spikes:[[11,2]],
  hazards:[{x1:5,y1:9,x2:5,y2:15,on:1.5,off:1.5},{x1:16,y1:9,x2:16,y2:15,on:1.6,off:1.57},{x1:23,y1:9,x2:23,y2:15,on:1.5,off:1.64}],
  hint:'Split the beam. Each branch must pass through the filter matching its receiver.',
  log:'LOG 05: "Each colour is a different version of this station."',
  solids:[wall(26),[8,13,3,1],[20,12,3,1],[18,15,2,1]], crystals:[[9,12],[21,11],[19,14]],
  emitters:[[1,12,0,'cyan']], splitters:[M(7,12,1)], mirrors:[M(7,10,3), M(14,12,0), M(14,14,6)],
  filters:[[14,10,'magenta'],[18,12,'gold'],[17,14,'green']],
  receivers:[R('a',24,10,'magenta'), R('b',24,14,'green')], doors:[D(26,13,['a','b'])] },

{ name:'The Broken Lab', par:120, hue:185, start:[2,15], exit:[29,15],
  hazards:[{x1:7,y1:11,x2:7,y2:15,on:1.6,off:1.4},{x1:17,y1:11,x2:17,y2:15,on:1.7,off:1.47},{x1:21,y1:9,x2:21,y2:15,on:1.6,off:1.54}],
  hint:'Climb to the catwalk and slide the top mirror past its end. Time the flickering laser.',
  log:'LOG 06: "Containment failed. I am the one who switched it off."',
  solids:[wall(26),[4,13,3,1],[8,10,8,1]], spikes:[[13,2]], crystals:[[5,12],[9,9],[13,14],[24,15]],
  emitters:[[1,6,0,'cyan']], mirrors:[M(11,6,0,[[11,6],[15,6],[18,6]]), M(18,14,5)],
  receivers:[R('a',23,14,'cyan')], doors:[D(26,13,['a'])] },

{ name:'Quantum Shift', par:120, hue:165, start:[2,15], exit:[30,15],
  spikes:[[9,2]],
  hazards:[{x1:4,y1:11,x2:4,y2:15,on:1.6,off:1.35},{x1:23,y1:9,x2:23,y2:15,on:1.7,off:1.42},{x1:28,y1:9,x2:28,y2:15,on:1.6,off:1.49}],
  hint:'Light can slip through the gap in the wall. You cannot, so use the portal.',
  log:'LOG 07: "The portals were never built. They appeared after the test."',
  solids:[[15,1,1,4],[15,6,1,10],wall(27),[2,13,3,1],[5,10,3,1],[17,13,3,1],[20,10,3,1]],
  crystals:[[6,9],[12,13],[21,9],[29,15]],
  emitters:[[1,12,0,'cyan']], mirrors:[M(8,12,0), M(8,5,2), M(24,5,0), M(24,14,1)],
  receivers:[R('a',25,14,'cyan')], doors:[D(27,13,['a'])], portals:[{a:[12,15], b:[17,15]}] },

{ name:'The Hidden Experiment', par:150, hue:35, start:[3,15], exit:[29,15],
  spikes:[[16,2]],
  hazards:[{x1:8,y1:9,x2:8,y2:15,on:1.7,off:1.25},{x1:22,y1:9,x2:22,y2:15,on:1.8,off:1.32},{x1:25,y1:9,x2:25,y2:15,on:1.7,off:1.39}],
  hint:'First light the cyan receiver on a diagonal. Its shutter frees the gold beam above.',
  log:'LOG 08: "I hid the second experiment behind the first. Smart of me."',
  solids:[wall(26),[10,13,3,1],[13,10,3,1],[16,7,3,1]], crystals:[[11,12],[14,9],[17,6],[24,12]],
  emitters:[[1,12,0,'cyan'],[1,4,0,'gold']], mirrors:[M(6,12,0), M(20,4,0), M(20,14,4)],
  receivers:[R('a',10,8,'cyan'), R('b',23,14,'gold')],
  doors:[{x:12,y:4,h:1,need:['a']}, D(26,13,['b'])] },

{ name:'Reality Collapse', par:180, hue:345, start:[2,15], exit:[30,15],
  hazards:[{x1:4,y1:9,x2:4,y2:15,on:1.7,off:1.2},{x1:8,y1:11,x2:8,y2:15,on:1.8,off:1.27},{x1:23,y1:9,x2:23,y2:15,on:1.7,off:1.34},{x1:29,y1:9,x2:29,y2:15,on:1.8,off:1.2}],
  hint:'Slide the left mirror up and use the magenta filter. That opens the slot for the second branch.',
  log:'LOG 09: "Reality is not breaking. It is trying to choose."',
  solids:[[15,1,1,11],[15,13,1,3],wall(27),[10,13,3,1],[8,10,3,1],[17,13,3,1],[18,10,2,1]],
  crystals:[[9,9],[11,12],[19,9],[25,15]],
  emitters:[[1,12,0,'cyan']], splitters:[M(6,12,0)], mirrors:[M(6,8,0,[[6,8],[6,6]]), M(21,12,1), M(21,5,3)],
  filters:[[10,6,'magenta'],[23,5,'green']],
  receivers:[R('a',13,6,'magenta'), R('b',25,5,'green')],
  doors:[{x:15,y:12,h:1,need:['a']}, D(27,13,['a','b'])], portals:[{a:[13,15], b:[17,15]}] },

{ name:'Halcyon Core', par:240, hue:265, start:[2,15], exit:[28,15], core:[15,8], exitNeed:['c','m','g'],
  hazards:[{x1:5,y1:9,x2:5,y2:15,on:1.8,off:1.1},{x1:12,y1:9,x2:12,y2:15,on:1.9,off:1.17},{x1:18,y1:11,x2:18,y2:15,on:1.8,off:1.24},{x1:25,y1:9,x2:25,y2:15,on:1.9,off:1.1},{x1:8,y1:15,x2:10,y2:15}],
  hint:'Three lights wake the core: cyan below left, magenta above, gold returning from the far right.',
  log:'LOG 10: "Close the loop."',
  solids:[[2,13,3,1],[3,10,2,1],[7,7,2,1],[23,13,3,1]], crystals:[[3,9],[8,6],[24,12],[30,15]],
  emitters:[[1,9,0,'cyan']], splitters:[M(6,9,0), M(10,9,1)],
  mirrors:[M(6,14,4), M(10,4,1), M(20,9,0,[[20,9],[22,9]]), M(22,14,1)],
  filters:[[13,4,'magenta'],[19,14,'gold']],
  receivers:[R('c',13,14,'cyan'), R('m',16,4,'magenta'), R('g',16,14,'gold')] }
];

// ===================== PURE GAME LOGIC =====================
/** Build a fresh, mutable copy of level i with its tile grid. */
function loadLevel(i) {
  const d = JSON.parse(JSON.stringify(LEVELS[i]));
  const grid = Array.from({ length: ROWS }, (_, y) =>
    Array.from({ length: COLS }, (_, x) => (x === 0 || x === COLS - 1 || y === 0 || y >= 16) ? 1 : 0));
  for (const [x, y, w, h] of d.solids) for (let j = y; j < y + h; j++) for (let c = x; c < x + w; c++) grid[j][c] = 1;
  for (const [x, w] of d.spikes || []) for (let c = x; c < x + w; c++) grid[16][c] = 2;
  for (const key of ['emitters','mirrors','splitters','filters','receivers','doors','portals','hazards','crystals']) d[key] = d[key] || [];
  d.crystals = d.crystals.map(([x, y]) => ({ x, y, got: false }));
  d.doors.forEach(o => { o.open = false; o.anim = 0; });
  d.mirrors.concat(d.splitters).forEach(o => o.spin = o.k);
  d.grid = grid; d.index = i; d.lit = new Set(); d.beams = [];
  return d;
}

/** True for walls, platforms, the level border and closed doors. */
function isSolid(L, cx, cy) {
  if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) return true;
  if (L.grid[cy][cx] === 1) return true;
  return L.doors.some(d => !d.open && cx === d.x && cy >= d.y && cy < d.y + d.h);
}

/** Trace every beam cell by cell. Reflection: outgoing = mirror angle * 2 - incoming. */
function traceBeams(L) {
  const segs = [], lit = new Set(), seen = new Set(), queue = [];
  const at = (list, x, y) => list.find(o => o.x === x && o.y === y);
  for (const [x, y, dir, color] of L.emitters) queue.push({ x, y, dir, color });
  while (queue.length && segs.length < 300) {
    let { x, y, dir, color } = queue.shift();
    const sx = x, sy = y; let end = null;
    const key = [x, y, dir, color].join();
    if (seen.has(key)) continue;
    seen.add(key);
    const [dx, dy] = DIRS[dir];
    while (!end) {
      const nx = x + dx, ny = y + dy;
      const corner = dx && dy && isSolid(L, x + dx, y) && isSolid(L, x, y + dy);
      if (isSolid(L, nx, ny) || corner) { end = [x + dx * .5, y + dy * .5]; break; }
      x = nx; y = ny;
      const rec = at(L.receivers, x, y), mir = at(L.mirrors, x, y), spl = at(L.splitters, x, y);
      const fil = L.filters.find(f => f[0] === x && f[1] === y);
      if (rec) { if (rec.color === color) lit.add(rec.id); end = [x, y]; }
      else if (L.emitters.some(e => e[0] === x && e[1] === y)) end = [x, y];
      else if (mir) { queue.push({ x, y, dir: (mir.k - dir + 8) % 8, color }); end = [x, y]; }
      else if (spl) {
        const out = (spl.k - dir + 8) % 8;
        queue.push({ x, y, dir, color });
        if (out !== dir) queue.push({ x, y, dir: out, color });
        end = [x, y];
      } else if (fil && fil[2] !== color) { queue.push({ x, y, dir, color: fil[2] }); end = [x, y]; }
    }
    segs.push({ x1: (sx + .5) * T, y1: (sy + .5) * T, x2: (end[0] + .5) * T, y2: (end[1] + .5) * T, color });
  }
  return { segs, lit };
}

/** Recalculate beams and doors until stable (a door opening can free another beam). */
function updateOptics(L, occupied) {
  let opened = false;
  for (let n = 0; n < 6; n++) {
    const res = traceBeams(L); L.beams = res.segs; L.lit = res.lit;
    let changed = false;
    for (const d of L.doors) {
      let want = d.need.every(id => res.lit.has(id));
      if (!want && d.open && occupied && occupied(d)) want = true; // never crush the player
      if (want !== d.open) { d.open = want; changed = true; if (want) opened = true; }
    }
    if (!changed) break;
  }
  return opened;
}

/** Player standing on the floor of tile (x, y). */
function newPlayer(x, y) {
  return { x: x * T + (T - PW) / 2, y: (y + 1) * T - PH - .01, vx: 0, vy: 0, face: 1, ground: false, coyote: 0, buffer: 0 };
}

function boxHitsSolid(L, x, y, w = PW, h = PH) {
  for (let cy = Math.floor(y / T); cy <= Math.floor((y + h) / T - 1e-9); cy++)
    for (let cx = Math.floor(x / T); cx <= Math.floor((x + w) / T - 1e-9); cx++)
      if (isSolid(L, cx, cy)) return true;
  return false;
}

/** One physics step. input: {left,right,jump,jumpPressed}. Returns true when a jump starts. */
function stepPlayer(L, p, input, dt) {
  let jumped = false;
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  p.vx = dir * SPEED; if (dir) p.face = dir;
  p.coyote = p.ground ? .1 : p.coyote - dt;
  p.buffer = input.jumpPressed ? .12 : p.buffer - dt;
  if (p.buffer > 0 && p.coyote > 0) { p.vy = -JUMP; p.buffer = p.coyote = 0; p.ground = false; jumped = true; }
  if (!input.jump && p.vy < -260) p.vy = -260; // short hop
  p.vy = Math.min(p.vy + GRAVITY * dt, 900);

  const nx = p.x + p.vx * dt;
  if (!boxHitsSolid(L, nx, p.y)) p.x = nx;
  else if (dir) {
    p.x = dir > 0 ? Math.floor((nx + PW) / T) * T - PW - .01 : (Math.floor(nx / T) + 1) * T + .01;
    // climb: feet just under a ledge with room to stand on it
    if (!p.ground && p.vy > -250) {
      const top = Math.floor((p.y + PH) / T) * T, reach = p.y + PH - top, tx = p.x + dir * 8;
      if (reach > 0 && reach <= 34 && !boxHitsSolid(L, p.x, top - PH - .01) && !boxHitsSolid(L, tx, top - PH - .01)) {
        p.x = tx; p.y = top - PH - .01; p.vy = 0;
      }
    }
  }
  const ny = p.y + p.vy * dt;
  p.ground = false;
  if (!boxHitsSolid(L, p.x, ny)) p.y = ny;
  else {
    if (p.vy > 0) { p.y = Math.floor((ny + PH) / T) * T - PH - .01; p.ground = true; }
    else p.y = (Math.floor(ny / T) + 1) * T + .01;
    p.vy = 0;
  }
  return jumped;
}

const overlapsCell = (p, x, y, w, h) => p.x < x * T + w && p.x + PW > x * T && p.y < y * T + h && p.y + PH > y * T;
function inPortal(p, c) {
  const mid = p.x + PW / 2;
  return mid > c[0] * T + 6 && mid < c[0] * T + T - 6 && p.y < (c[1] + 1) * T && p.y + PH > (c[1] - 1) * T;
}
const hazardOn = (h, t) => !h.on || (t % (h.on + h.off)) < h.on;
/** Does the player's box touch this security laser's beam? */
function hazardHit(h, p) {
  const x1 = (h.x1 + .5) * T, y1 = (h.y1 + .5) * T, x2 = (h.x2 + .5) * T, y2 = (h.y2 + .5) * T;
  const l = Math.min(x1, x2) - (x1 === x2 ? 3 : 18), r = Math.max(x1, x2) + (x1 === x2 ? 3 : 18);
  const u = Math.min(y1, y2) - (y1 === y2 ? 3 : 18), d = Math.max(y1, y2) + (y1 === y2 ? 3 : 18);
  return p.x < r && p.x + PW > l && p.y < d && p.y + PH > u;
}
const onSpikes = (L, p) => p.y + PH > 16 * T + 14 && L.grid[16][Math.floor((p.x + PW / 2) / T)] === 2;
const inRange = (p, o) => Math.hypot(p.x + PW / 2 - (o.x + .5) * T, p.y + PH / 2 - (o.y + .5) * T) <= RANGE;
// The exit opens when crystals (level 1) and core receivers (level 10) are satisfied.
const exitReady = L => (!L.needCrystals || L.crystals.every(c => c.got)) && (L.exitNeed || []).every(id => L.lit.has(id));

// ===================== BROWSER GAME =====================
function boot() {
  const $ = id => document.getElementById(id);
  const canvas = $('game'), ctx = canvas.getContext('2d');
  const SCREENS = ['menu','levels','how','settings','pause','complete','over','victory'];

  // ---------- saving ----------
  const fresh = () => ({ unlocked: 1, best: {}, settings: { sound: true, music: true, vol: .7, shake: true, particles: true } });
  let save = fresh();
  try {
    const s = JSON.parse(localStorage.getItem('halcyon-save'));
    if (s) save = { ...save, ...s, settings: { ...save.settings, ...s.settings } };
  } catch (e) { /* storage unavailable: play without saving */ }
  const persist = () => { try { localStorage.setItem('halcyon-save', JSON.stringify(save)); } catch (e) { /* ignore */ } };

  // ---------- audio (synthesised, no files) ----------
  let ac = null, musicGain = null;
  function initAudio() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC();
    musicGain = ac.createGain(); musicGain.gain.value = 0; musicGain.connect(ac.destination);
    const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420; filter.connect(musicGain);
    for (const f of [55, 82.6, 110.4]) {
      const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
      const g = ac.createGain(); g.gain.value = .22; o.connect(g); g.connect(filter); o.start();
    }
    const lfo = ac.createOscillator(), depth = ac.createGain();
    lfo.frequency.value = .07; depth.gain.value = 220; lfo.connect(depth); depth.connect(filter.frequency); lfo.start();
    setInterval(() => {
      if (save.settings.sound && save.settings.music && !document.hidden)
        tone([440, 523.2, 659.2, 784, 880][Math.random() * 5 | 0], 2.2, 'sine', .035);
    }, 2600);
    applySound();
  }
  function tone(freq, dur, type = 'square', vol = .15, slide = 0, delay = 0) {
    if (!ac || !save.settings.sound) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol * save.settings.vol), t + .02);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + .05);
  }
  const sfx = {
    jump: () => tone(260, .16, 'square', .1, 300),
    crystal: () => [880, 1320, 1760].forEach((f, i) => tone(f, .18, 'triangle', .2, 0, i * .06)),
    laser: () => tone(500, .25, 'sawtooth', .1, 700),
    rotate: () => { tone(180, .07, 'square', .12); tone(360, .07, 'square', .08, 0, .05); },
    door: () => tone(90, .7, 'sawtooth', .22, 160),
    portal: () => [300, 450, 600].forEach((f, i) => tone(f, .4, 'sine', .2, f, i * .07)),
    win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .4, 'triangle', .2, 0, i * .12)),
    hurt: () => tone(200, .35, 'sawtooth', .22, -150),
    deny: () => tone(110, .15, 'square', .12)
  };
  function applySound() {
    const s = save.settings;
    if (musicGain) musicGain.gain.setTargetAtTime(s.sound && s.music ? .09 : 0, ac.currentTime, .3);
    document.querySelectorAll('.soundBtn').forEach(b => b.textContent = 'SOUND: ' + (s.sound ? 'ON' : 'OFF'));
    $('sSound').checked = s.sound; $('sMusic').checked = s.music; $('sVol').value = s.vol;
    $('sShake').checked = s.shake; $('sParticles').checked = s.particles;
  }

  // ---------- state ----------
  let L = null, p = null, mode = 'menu', time = 0, clock = 0, hearts = 3, invuln = 0, shake = 0;
  let interact = 0, endTimer = 0, portalLock = false, respawn = null, particles = [], drag = null, toastTimer = 0;
  const keys = { left: false, right: false, jump: false }; let jumpPressed = false;

  function toast(msg, secs = 3) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); toastTimer = secs; }
  function show(id) {
    SCREENS.forEach(s => $(s).classList.toggle('hidden', s !== id));
    const playing = id === null;
    $('hud').classList.toggle('hidden', !playing);
    $('touch').classList.toggle('hidden', !playing || !matchMedia('(pointer:coarse)').matches);
    if (!playing) { $('toast').classList.remove('show'); releaseKeys(); }
  }
  function releaseKeys() { keys.left = keys.right = keys.jump = jumpPressed = false; drag = null; document.querySelectorAll('.down').forEach(b => b.classList.remove('down')); }

  function start(i) {
    L = loadLevel(i); p = newPlayer(...L.start); respawn = L.start;
    hearts = 3; time = 0; invuln = 0; particles = []; portalLock = false; endTimer = 0; interact = 0;
    updateOptics(L); mode = 'play'; releaseKeys(); show(null); hud();
    toast(`${i + 1}. ${L.name}  —  ${i === 0 ? 'Move with A/D or arrows, jump with Space. Collect all crystals.' : 'Press ? for a hint.'}`, 4);
  }

  function hud() {
    $('hLevel').textContent = L.index + 1;
    $('hCrystals').textContent = `${L.crystals.filter(c => c.got).length}/${L.crystals.length}`;
    $('hHearts').textContent = '♥'.repeat(hearts) + '♡'.repeat(3 - hearts);
    const n = L.receivers.length;
    $('hProgLabel').textContent = n ? 'RECEIVERS' : 'EXIT';
    $('hProg').textContent = n ? `${L.lit.size}/${n}` : (exitReady(L) ? 'OPEN' : 'LOCKED');
    $('hTime').textContent = fmt(time);
  }
  const fmt = t => `${t / 60 | 0}:${String(t % 60 | 0).padStart(2, '0')}`;

  function burst(x, y, color, n = 16, speed = 180) {
    if (!save.settings.particles) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 7, v = speed * (.3 + Math.random());
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .4 + Math.random() * .6, color });
    }
  }

  // ---------- puzzle interaction ----------
  const movables = () => L.mirrors.concat(L.splitters);
  function refresh() {
    const before = L.lit.size;
    const opened = updateOptics(L, d => overlapsCell(p, d.x, d.y, T, d.h * T));
    if (L.lit.size > before) sfx.laser();
    if (opened) { sfx.door(); toast('Energy door unlocked'); shake = .25; }
  }
  const dist = o => Math.hypot(p.x + PW / 2 - (o.x + .5) * T, p.y + PH / 2 - (o.y + .5) * T);
  const nearest = filter => movables().filter(o => inRange(p, o) && filter(o)).sort((a, b) => dist(a) - dist(b))[0];
  function rotate(o) {
    o.k = (o.k + 1) % 8; interact = .3; sfx.rotate();
    burst((o.x + .5) * T, (o.y + .5) * T, '#bfefff', 6, 80); refresh();
  }
  function slide(o, slot) {
    if (o.x === slot[0] && o.y === slot[1]) return;
    if (movables().some(m => m !== o && m.x === slot[0] && m.y === slot[1])) return;
    [o.x, o.y] = slot; interact = .3; sfx.rotate(); refresh();
  }
  function doInteract(rail) {
    if (mode !== 'play') return;
    const o = nearest(m => !rail || m.rail);
    if (!o) { sfx.deny(); return toast(rail ? 'No sliding mirror in reach' : 'Nothing in reach. Move closer.', 1.5); }
    if (!rail) return rotate(o);
    const i = o.rail.findIndex(s => s[0] === o.x && s[1] === o.y);
    slide(o, o.rail[(i + 1) % o.rail.length]);
  }

  // ---------- flow ----------
  function damage() {
    if (invuln > 0 || mode !== 'play') return;
    hearts--; sfx.hurt(); shake = .35; burst(p.x + PW / 2, p.y + PH / 2, '#ff4d6d', 30);
    if (hearts <= 0) { mode = 'dying'; endTimer = 1.3; hud(); return; }
    p = newPlayer(...respawn); invuln = 1.8; portalLock = true;
  }
  function win() { mode = 'winning'; endTimer = 1.6; sfx.win(); sfx.portal(); }
  function finish() {
    const got = L.crystals.filter(c => c.got).length, i = L.index;
    const stars = 1 + (got === L.crystals.length ? 1 : 0) + (time <= L.par ? 1 : 0);
    const score = 1000 + got * 200 + hearts * 150 + Math.max(0, Math.round((L.par - time) * 10));
    const old = save.best[i] || { score: 0, stars: 0, time: 0, crystals: 0 };
    save.best[i] = { score: Math.max(score, old.score), stars: Math.max(stars, old.stars), time: old.time ? Math.min(time, old.time) : time, crystals: Math.max(got, old.crystals) };
    save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, i + 2)); persist();
    mode = 'done';
    if (i === LEVELS.length - 1) {
      const all = Object.values(save.best), sum = k => all.reduce((a, b) => a + b[k], 0);
      $('total').textContent = `Total score ${sum('score')} · Stars ${sum('stars')}/30 · Crystals ${sum('crystals')}`;
      return show('victory');
    }
    $('stars').innerHTML = [0, 1, 2].map(n => `<span class="${n < stars ? '' : 'off'}" style="animation-delay:${n * .25}s">★</span>`).join('');
    $('result').innerHTML = `<p><b>Score</b> ${score} &nbsp; <b>Best</b> ${save.best[i].score}</p><p><b>Time</b> ${fmt(time)} (par ${fmt(L.par)}) &nbsp; <b>Crystals</b> ${got}/${L.crystals.length}</p><p><i>${L.log}</i></p>`;
    show('complete');
  }
  function pause() {
    if (mode === 'play') { mode = 'paused'; show('pause'); }
    else if (mode === 'paused') { mode = 'play'; show(null); }
  }
  function levelGrid() {
    $('levelGrid').innerHTML = '';
    LEVELS.forEach((lv, i) => {
      const b = document.createElement('button'), best = save.best[i], locked = i >= save.unlocked;
      b.disabled = locked;
      b.innerHTML = `<b>${locked ? '🔒' : i + 1}</b>${lv.name}<i>${best ? '★'.repeat(best.stars) + '☆'.repeat(3 - best.stars) + ' ' + best.score : ''}</i>`;
      b.onclick = () => { initAudio(); start(i); };
      $('levelGrid').appendChild(b);
    });
  }
  const leave = () => { L = null; mode = 'menu'; particles = []; };

  const ACTIONS = {
    play: () => start(Math.min(save.unlocked, LEVELS.length) - 1),
    levels: () => { leave(); levelGrid(); show('levels'); },
    how: () => show('how'),
    settings: () => show('settings'),
    menu: () => { leave(); show('menu'); },
    sound: () => { save.settings.sound = !save.settings.sound; persist(); applySound(); },
    resume: pause, pause,
    restart: () => { if (L) start(L.index); },
    next: () => start(Math.min(L.index + 1, LEVELS.length - 1)),
    hint: () => { if (L && mode === 'play') toast(L.hint, 6); },
    wipe: () => { const b = document.querySelector('[data-act=wipe]'); if (b.textContent !== 'CLICK AGAIN TO ERASE') { b.textContent = 'CLICK AGAIN TO ERASE'; setTimeout(() => b.textContent = 'RESET PROGRESS', 3000); } else { b.textContent = 'PROGRESS ERASED'; const s = save.settings; save = fresh(); save.settings = s; persist(); toast('Progress reset'); } }
  };
  document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => { initAudio(); b.blur(); ACTIONS[b.dataset.act](); }));
  const bind = (id, key) => $(id).addEventListener('change', e => { save.settings[key] = e.target.checked; persist(); initAudio(); applySound(); });
  bind('sSound', 'sound'); bind('sMusic', 'music'); bind('sShake', 'shake'); bind('sParticles', 'particles');
  $('sVol').addEventListener('input', e => { save.settings.vol = +e.target.value; persist(); initAudio(); });

  // ---------- input ----------
  const KEYMAP = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'jump' };
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { e.preventDefault(); return pause(); }
    if (mode !== 'play') return;
    if (KEYMAP[e.code]) { e.preventDefault(); if (e.code === 'Space' && !e.repeat) jumpPressed = true; keys[KEYMAP[e.code]] = true; }
    if (e.repeat) return;
    if (e.code === 'KeyE') doInteract(false);
    if (e.code === 'KeyQ') doInteract(true);
    if (e.code === 'KeyR') start(L.index);
    if (e.code === 'KeyH') ACTIONS.hint();
  });
  addEventListener('keyup', e => { if (KEYMAP[e.code]) keys[KEYMAP[e.code]] = false; });
  addEventListener('blur', releaseKeys);
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });

  document.querySelectorAll('#touch button').forEach(b => {
    const k = b.dataset.key;
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); initAudio(); b.setPointerCapture(e.pointerId); b.classList.add('down');
      if (k === 'interact') doInteract(false); else { keys[k] = true; if (k === 'jump') jumpPressed = true; }
    });
    const up = () => { b.classList.remove('down'); if (k !== 'interact') keys[k] = false; };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    b.addEventListener('contextmenu', e => e.preventDefault());
  });

  const point = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  canvas.addEventListener('pointerdown', e => {
    if (mode !== 'play') return;
    initAudio();
    const m = point(e), o = movables().find(o => Math.hypot(m.x - (o.x + .5) * T, m.y - (o.y + .5) * T) < 34);
    if (!o) return;
    if (!inRange(p, o)) { sfx.deny(); return toast('Too far away. Get closer to that object.', 1.5); }
    drag = { o, x: m.x, y: m.y, moved: false }; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || !drag.o.rail || mode !== 'play') return;
    const m = point(e);
    if (Math.hypot(m.x - drag.x, m.y - drag.y) > 18) drag.moved = true;
    if (!drag.moved) return;
    const d = s => Math.hypot(m.x - (s[0] + .5) * T, m.y - (s[1] + .5) * T);
    slide(drag.o, [...drag.o.rail].sort((a, b) => d(a) - d(b))[0]);
  });
  canvas.addEventListener('pointerup', () => { if (drag && !drag.moved && mode === 'play') rotate(drag.o); drag = null; });
  canvas.addEventListener('pointercancel', () => drag = null);

  // ---------- update ----------
  function update(dt) {
    if (mode === 'paused') return;
    clock += dt;
    if (toastTimer > 0 && (toastTimer -= dt) <= 0) $('toast').classList.remove('show');
    for (const q of particles) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 200 * dt; q.life -= dt; }
    particles = particles.filter(q => q.life > 0);
    shake = Math.max(0, shake - dt); interact -= dt;
    if (!L) return;
    for (const o of movables()) { let d = (o.k - o.spin + 8) % 8; if (d > 4) d -= 8; o.spin = (o.spin + d * Math.min(1, dt * 16) + 8) % 8; }
    for (const d of L.doors) d.anim += ((d.open ? 1 : 0) - d.anim) * Math.min(1, dt * 7);
    if (mode === 'dying' || mode === 'winning') {
      endTimer -= dt;
      if (mode === 'winning') { p.x += ((L.exit[0] * T + 8) - p.x) * dt * 4; burst(p.x + 12, p.y + 20, '#35f0ff', 1, 90); }
      if (endTimer <= 0) { if (mode === 'winning') finish(); else { mode = 'done'; show('over'); } }
      return;
    }
    if (mode !== 'play') return;
    time += dt; invuln -= dt;
    if (stepPlayer(L, p, { ...keys, jumpPressed }, dt)) { sfx.jump(); burst(p.x + 12, p.y + PH, '#8fa8ff', 8, 70); }
    jumpPressed = false;
    refresh();
    for (const c of L.crystals) if (!c.got && overlapsCell({ x: p.x - T * .2, y: p.y - T * .1 }, c.x, c.y, T * .6, T * .8)) {
      c.got = true; sfx.crystal(); burst((c.x + .5) * T, (c.y + .5) * T, '#c79bff', 24);
      if (L.needCrystals && exitReady(L)) { toast('Exit portal powered'); sfx.portal(); }
    }
    let touching = false;
    for (const q of L.portals) for (const [from, to] of [[q.a, q.b], [q.b, q.a]]) {
      if (!inPortal(p, from)) continue;
      touching = true;
      if (!portalLock) {
        burst((from[0] + .5) * T, from[1] * T, '#a970ff', 26);
        const np = newPlayer(...to); p.x = np.x; p.y = np.y; p.vx = p.vy = 0;
        portalLock = true; respawn = to; sfx.portal();
        burst((to[0] + .5) * T, to[1] * T, '#35f0ff', 26);
        return hud();
      }
    }
    if (!touching) portalLock = false;
    if (onSpikes(L, p) || L.hazards.some(h => hazardOn(h, clock) && hazardHit(h, p))) damage();
    if (mode === 'play' && inPortal(p, L.exit) && exitReady(L)) win();
    hud();
  }

  // ---------- drawing ----------
  const stars = Array.from({ length: 90 }, () => [Math.random() * W, Math.random() * H, Math.random()]);
  function glow(color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
  function line(x1, y1, x2, y2, color, width) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  function circle(x, y, r, color, fill = true) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx[fill ? 'fillStyle' : 'strokeStyle'] = color; ctx[fill ? 'fill' : 'stroke'](); }
  function rect(x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }

  function background(hue) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `hsl(${hue},55%,5%)`); g.addColorStop(1, `hsl(${hue + 30},55%,13%)`);
    rect(0, 0, W, H, g);
    for (const [x, y, z] of stars) rect((x + clock * (4 + z * 14)) % W, y, 1 + z * 2, 1 + z * 2, `hsla(${hue},90%,80%,${.15 + z * .35})`);
    const par = L ? (p.x - W / 2) : Math.sin(clock * .3) * 200;
    for (let layer = 0; layer < 2; layer++) {
      for (let i = -1; i < 9; i++) {
        const x = i * 180 + layer * 90 - par * (.02 + layer * .035);
        const h = 180 + (((i * 97 + layer * 53 + (L ? L.index * 71 : 0)) % 240) + 240) % 240;
        rect(x, 640 - h, 90, h, `hsla(${hue},45%,${9 + layer * 4}%,.55)`);
        for (let w = 0; w < h - 30; w += 34) rect(x + 12, 660 - h + w, 66, 3, `hsla(${hue + 20},90%,65%,${.05 + .05 * Math.sin(clock + i + w)})`);
        ctx.strokeStyle = `hsla(${hue},80%,60%,.12)`; ctx.lineWidth = 2; ctx.strokeRect(x, 640 - h, 90, h);
      }
    }
    const lamp = ctx.createRadialGradient(W / 2, -50, 20, W / 2, -50, 700);
    lamp.addColorStop(0, `hsla(${hue},100%,70%,.18)`); lamp.addColorStop(1, 'transparent');
    rect(0, 0, W, H, lamp);
  }

  function drawTiles() {
    const hue = L.hue;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const v = L.grid[y][x], px = x * T, py = y * T;
      if (v === 1) {
        rect(px, py, T, T, `hsl(${hue},32%,15%)`); rect(px + 3, py + 3, T - 6, T - 6, `hsl(${hue},30%,19%)`);
        rect(px + 6, py + 6, 3, 3, `hsl(${hue},40%,35%)`);
        if (y > 0 && L.grid[y - 1][x] !== 1) { glow(`hsl(${hue},100%,65%)`, 10); rect(px, py, T, 3, `hsl(${hue},100%,68%)`); glow('transparent', 0); }
      } else if (v === 2) {
        glow('#ff4d6d', 12); ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.moveTo(px, py + T);
        for (let i = 0; i < 4; i++) { ctx.lineTo(px + i * 10 + 5, py + 14); ctx.lineTo(px + i * 10 + 10, py + T); }
        ctx.fill(); glow('transparent', 0);
      }
    }
  }

  function drawPortal(c, color, active) {
    const x = (c[0] + .5) * T, y = c[1] * T;
    ctx.save(); ctx.translate(x, y); glow(color, active ? 25 : 0);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 40);
    g.addColorStop(0, active ? '#ffffff' : '#222244'); g.addColorStop(.4, active ? color : '#2a2f55'); g.addColorStop(1, 'transparent');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 22, 40, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = active ? color : '#555d88'; ctx.lineWidth = 2; ctx.beginPath();
      const a = active ? clock * (2 + i) + i * 2 : i * 2;
      ctx.ellipse(0, 0, 21 - i * 5, 39 - i * 9, 0, a, a + 4.2); ctx.stroke();
    }
    ctx.restore();
  }

  const colorOf = id => COLORS[L.receivers.find(r => r.id === id).color];

  function drawObjects() {
    for (const o of movables()) if (o.rail) {
      ctx.setLineDash([4, 6]); const a = o.rail[0], b = o.rail[o.rail.length - 1];
      line((a[0] + .5) * T, (a[1] + .5) * T, (b[0] + .5) * T, (b[1] + .5) * T, '#8f7bff', 2); ctx.setLineDash([]);
      for (const s of o.rail) { ctx.lineWidth = 2; circle((s[0] + .5) * T, (s[1] + .5) * T, 6, '#8f7bff', false); }
    }
    for (const d of L.doors) {
      const x = d.x * T, y = d.y * T, h = d.h * T, c = colorOf(d.need[0]);
      rect(x, y - 3, T, 5, '#aab4ff'); rect(x, y + h - 2, T, 5, '#aab4ff');
      const left = h * (1 - d.anim);
      if (left > 1) {
        ctx.globalAlpha = .75; glow(c, 16); rect(x + 6, y, T - 12, left, '#1a1f55');
        for (let i = clock * 20 % 12; i < left - 3; i += 12) rect(x + 8, y + i, T - 16, 3, c);
        ctx.globalAlpha = 1; glow('transparent', 0);
      }
      d.need.forEach((id, i) => circle(x + T / 2 + (i - (d.need.length - 1) / 2) * 11, y - 10, 4, L.lit.has(id) ? colorOf(id) : '#444a70'));
    }
    for (const q of L.portals) { drawPortal(q.a, '#a970ff', true); drawPortal(q.b, '#35f0ff', true); }
    drawPortal(L.exit, '#5dffc8', exitReady(L));
    ctx.fillStyle = '#ccffee'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('EXIT', (L.exit[0] + .5) * T, L.exit[1] * T - 48);
    if (L.core) {
      const x = (L.core[0] + .5) * T, y = (L.core[1] + .5) * T, n = L.lit.size;
      glow('#a970ff', 20 + n * 15);
      L.receivers.forEach((r, i) => { ctx.strokeStyle = L.lit.has(r.id) ? COLORS[r.color] : '#4a4f80'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y, 62 - i * 8, 22 + i * 8, clock * (.4 + n * .5) + i * 2.1, 0, 7); ctx.stroke(); });
      circle(x, y, 14 + n * 4 + Math.sin(clock * 4) * 2, n === 3 ? '#ffffff' : '#7a55d8'); glow('transparent', 0);
    }
    for (const c of L.crystals) if (!c.got) {
      const x = (c.x + .5) * T, y = (c.y + .5) * T + Math.sin(clock * 3 + c.x) * 4, w = 4 + Math.abs(Math.cos(clock * 2 + c.x)) * 7;
      glow('#c79bff', 18); ctx.fillStyle = '#a970ff'; ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + w, y); ctx.lineTo(x, y + 14); ctx.lineTo(x - w, y); ctx.fill();
      line(x, y - 14, x, y + 14, '#f0e0ff', 1.5); glow('transparent', 0);
    }
  }

  function drawBeams() {
    ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
    for (const s of L.beams) {
      const c = COLORS[s.color];
      glow(c, 16); ctx.globalAlpha = .45; line(s.x1, s.y1, s.x2, s.y2, c, 7 + Math.sin(clock * 9) * 1.5);
      ctx.globalAlpha = 1; line(s.x1, s.y1, s.x2, s.y2, c, 2.5); line(s.x1, s.y1, s.x2, s.y2, '#ffffff', .8);
      const len = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
      if (len > 8) { const t = (clock * 220 % len) / len; circle(s.x1 + (s.x2 - s.x1) * t, s.y1 + (s.y2 - s.y1) * t, 3, '#ffffff'); }
    }
    ctx.restore();
    for (const h of L.hazards) {
      const x1 = (h.x1 + .5) * T, y1 = (h.y1 + .5) * T, x2 = (h.x2 + .5) * T, y2 = (h.y2 + .5) * T, vert = x1 === x2;
      const ends = vert ? [[x1, y1 - 18], [x2, y2 + 18]] : [[x1 - 18, y1], [x2 + 18, y2]];
      const on = hazardOn(h, clock), warn = !on && h.on && (h.on + h.off - clock % (h.on + h.off)) < .5;
      if (on) {
        glow('#ff2d55', 18); ctx.beginPath(); ctx.moveTo(...ends[0]);
        for (let i = 1; i < 12; i++) { const t = i / 12, j = (Math.random() - .5) * 6; ctx.lineTo(ends[0][0] + (ends[1][0] - ends[0][0]) * t + (vert ? j : 0), ends[0][1] + (ends[1][1] - ends[0][1]) * t + (vert ? 0 : j)); }
        ctx.lineTo(...ends[1]); ctx.strokeStyle = '#ff2d55'; ctx.lineWidth = 4; ctx.stroke(); glow('transparent', 0);
      } else if (warn) { ctx.setLineDash([3, 7]); line(...ends[0], ...ends[1], '#ff2d5599', 2); ctx.setLineDash([]); }
      for (const [x, y] of ends) { rect(x - 6, y - 6, 12, 12, '#661126'); circle(x, y, 3, '#ff2d55'); }
    }
  }

  function drawOptics() {
    for (const [x, y, dir, color] of L.emitters) {
      ctx.save(); ctx.translate((x + .5) * T, (y + .5) * T); ctx.rotate(dir * Math.PI / 4);
      rect(-18, -14, 26, 28, '#39406f'); rect(8, -8, 10, 16, '#8892c8'); glow(COLORS[color], 16); circle(-4, 0, 7, COLORS[color]); ctx.restore();
    }
    for (const [x, y, color] of L.filters) {
      const px = x * T, py = y * T; ctx.globalAlpha = .4; rect(px + 9, py + 4, 22, 32, COLORS[color]); ctx.globalAlpha = 1;
      glow(COLORS[color], 12); ctx.strokeStyle = COLORS[color]; ctx.lineWidth = 2; ctx.strokeRect(px + 9, py + 4, 22, 32); glow('transparent', 0);
    }
    for (const r of L.receivers) {
      const x = (r.x + .5) * T, y = (r.y + .5) * T, on = L.lit.has(r.id), c = COLORS[r.color];
      circle(x, y, 17, '#1b2050'); glow(c, on ? 30 : 6); ctx.lineWidth = 3; circle(x, y, 15, c, false); circle(x, y, on ? 10 + Math.sin(clock * 8) * 2 : 4, c); glow('transparent', 0);
    }
    for (const o of movables()) {
      const x = (o.x + .5) * T, y = (o.y + .5) * T, a = o.spin * Math.PI / 8, split = L.splitters.includes(o);
      const near = mode === 'play' && inRange(p, o);
      circle(x, y, 18, near ? '#35f0ff33' : '#ffffff12');
      if (near) { ctx.lineWidth = 1.5; circle(x, y, 18 + Math.sin(clock * 5) * 2, '#35f0ff', false); }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); glow(split ? '#c79bff' : '#bfefff', 10);
      if (split) { rect(-18, -4, 36, 8, '#c79bff55'); ctx.setLineDash([6, 4]); line(-18, 0, 18, 0, '#f3e6ff', 3); ctx.setLineDash([]); }
      else { line(-17, 0, 17, 0, '#e8fbff', 5); line(-17, 4, 17, 4, '#4d7cff', 2); }
      ctx.restore(); circle(x, y, 3, '#4d7cff');
    }
  }

  function drawPlayer() {
    const cx = p.x + PW / 2, run = mode === 'play' && p.ground && Math.abs(p.vx) > 0, air = !p.ground;
    const dead = mode === 'dying' || (mode === 'done' && hearts <= 0);
    ctx.save(); ctx.translate(cx, p.y + PH);
    ctx.fillStyle = '#0006'; ctx.beginPath(); ctx.ellipse(0, 1, 15, 3, 0, 0, 7); ctx.fill();
    if (invuln > 0 && Math.floor(clock * 12) % 2) ctx.globalAlpha = .35;
    if (dead) { const k = Math.max(0, Math.min(1, 1.3 - endTimer)); ctx.rotate(-k * 1.6); ctx.globalAlpha = 1 - k * .9; }
    if (mode === 'winning' || (mode === 'done' && !dead)) { const k = Math.max(.05, endTimer / 1.6); ctx.translate(0, -PH / 2); ctx.rotate((1 - k) * 8); ctx.scale(k, k); ctx.translate(0, PH / 2); }
    ctx.scale(p.face, 1); ctx.lineCap = 'round';
    const bob = run ? Math.abs(Math.sin(clock * 12)) * 2 : Math.sin(clock * 2.5);
    const swing = run ? Math.sin(clock * 12) * 9 : 0;
    const legA = air ? (p.vy < 0 ? [-7, -6] : [-6, -1]) : [-5 + swing, 0], legB = air ? (p.vy < 0 ? [8, -9] : [7, -3]) : [5 - swing, 0];
    line(-3, -15, legA[0], legA[1] - 2, '#4d5fbf', 6); line(3, -15, legB[0], legB[1] - 2, '#6b7fe0', 6);
    ctx.translate(0, -bob);
    rect(-14, -30, 6, 13, '#a970ff');
    ctx.fillStyle = '#e8f4ff'; ctx.beginPath(); ctx.moveTo(-8, -33); ctx.lineTo(8, -33); ctx.lineTo(11, -12); ctx.lineTo(-11, -12); ctx.fill();
    line(1, -32, 1, -13, '#35f0ff', 2);
    circle(0, -40, 9, '#ffd2b0');
    ctx.fillStyle = '#2b1d55'; ctx.beginPath(); ctx.arc(0, -42, 10, Math.PI * .85, Math.PI * 1.95); ctx.fill();
    glow('#35f0ff', 8); rect(0, -43, 10, 5, '#35f0ff'); glow('transparent', 0);
    let hand = [4 - swing * .7, -17];
    if (air) hand = p.vy < 0 ? [12, -38] : [15, -28];
    if (interact > 0) hand = [18, -30];
    if (mode === 'winning') hand = [9, -52];
    line(1, -29, hand[0], hand[1], '#c5dcf5', 5); circle(hand[0], hand[1], 3, interact > 0 ? '#35f0ff' : '#ffd2b0');
    ctx.restore();
  }

  function draw() {
    ctx.save();
    if (shake > 0 && mode !== 'paused' && save.settings.shake) ctx.translate((Math.random() - .5) * 10, (Math.random() - .5) * 10);
    background(L ? L.hue : 245);
    if (L) { drawTiles(); drawObjects(); drawBeams(); drawOptics(); drawPlayer(); }
    else { // menu backdrop: drifting beams and rotating mirrors
      ctx.globalCompositeOperation = 'lighter';
      Object.values(COLORS).forEach((c, i) => {
        const x = 200 + i * 290 + Math.sin(clock * .5 + i) * 90, y = 130 + i % 2 * 440;
        glow(c, 20); ctx.globalAlpha = .5; line(0, 360 + Math.sin(clock * .7 + i * 2) * 300, x, y, c, 3); line(x, y, W, 360 + Math.cos(clock * .4 + i) * 320, c, 3);
        ctx.globalAlpha = 1; ctx.save(); ctx.translate(x, y); ctx.rotate(clock * .6 + i); line(-28, 0, 28, 0, '#ffffff', 6); ctx.restore();
      });
      ctx.globalCompositeOperation = 'source-over';
    }
    for (const q of particles) { ctx.globalAlpha = Math.min(1, q.life * 2); rect(q.x - 2, q.y - 2, 4, 4, q.color); }
    ctx.globalAlpha = 1; glow('transparent', 0); ctx.restore();
  }

  let last = performance.now(), acc = 0;
  function frame(now) {
    acc += Math.max(0, Math.min(.1, (now - last) / 1000)); last = now;
    while (acc >= 1 / 120) { update(1 / 120); acc -= 1 / 120; }
    draw(); requestAnimationFrame(frame);
  }
  applySound(); show('menu'); requestAnimationFrame(frame);
}

if (typeof document !== 'undefined') boot();
else module.exports = { LEVELS, loadLevel, updateOptics, traceBeams, newPlayer, stepPlayer, hazardHit, onSpikes, inPortal, inRange, exitReady, isSolid, T, PW, PH };
