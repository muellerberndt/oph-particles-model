// From a defect to a particle, 1 · Substrate. A complete sphere of 1,280 or 5,120 cells runs one pass of the reciprocal
// seam law from its recorded, uniformly random start. Each cell is coloured by the charge of its stock. A double beside an
// empty cell evens out into the pair 0 and −1, a single beside an empty cell moves whole by a coin, and every write notes
// on its seam the charge that crossed. The seams start blank, so the notes on a cell's three seams add up to the charge
// that crossed into it.
import { prepare, pass, triangles, LOAD, CHARGE, COLOUR, WEAK, sha256 } from './law.js';
import { LEVELS } from './recorded.js';
import { C, surface, register, wake, motion, hex, group, text, thirds, round } from './kit.js';

const SECONDS = { 3: 9, 4: 12 };                       // length of the animated pass
const FILL = [C.empty, C.plus, C.plus, C.plus, C.zero, C.minus, C.double];
const NAME = ['empty', 'colour single, +⅓', 'colour single, +⅓', 'colour single, +⅓', 'upper single, 0', 'lower single, −1', 'double, −1'];
const hexOf = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');

// The seam notes after a pass, outward from each cell, in thirds. Blank before the pass.
export function seamsOf(cells, log) {
  const seam = new Int16Array(3 * cells);
  for (const x of log) { seam[3 * x.i + x.s] = x.seam; seam[3 * x.j + x.t] = -x.seam; }
  return seam;
}
// The totals that every write keeps: charge in thirds, colour number, weak number.
export const totals = (label) => [CHARGE, COLOUR, WEAK].map((t) => label.reduce((s, x) => s + t[x], 0));
// What one pass did, sorted by kind: pairs from a double, singles moved by a coin, full beside empty left over.
export function events(log, end) {
  return {
    births: log.filter((x) => x.kind === 2),
    moves: log.filter((x) => x.kind === 1 && x.left !== x.a),
    left: log.filter((x) => Math.abs(LOAD[end[x.i]] - LOAD[end[x.j]]) === 2),
  };
}

// Geometry of a level: corners, centres and the two corners shared across every gateway.
const GEOMETRY = new Map();
function geometry(level, p) {
  if (GEOMETRY.has(level)) return GEOMETRY.get(level);
  const tris = triangles(level), n = tris.length;
  const centre = tris.map(([a, b, c]) => { const v = [0, 1, 2].map((i) => a[i] + b[i] + c[i]); const m = Math.hypot(...v); return v.map((x) => x / m); });
  const same = (u, w) => Math.abs(u[0] - w[0]) + Math.abs(u[1] - w[1]) + Math.abs(u[2] - w[2]) < 1e-9;
  const edge = [];
  for (let i = 0; i < n; i++) for (let s = 0; s < 3; s++) edge.push(tris[i].filter((u) => tris[p.peer[3 * i + s]].some((w) => same(u, w))));
  const g = { tris, centre, edge };
  GEOMETRY.set(level, g);
  return g;
}

export function mount(section) {
  const canvas = section.querySelector('canvas'), status = section.querySelector('#excite-status');
  const totalsOut = section.querySelector('#excite-totals'), eqNotes = section.querySelector('#excite-notes'), eqCross = section.querySelector('#excite-cross');
  const eqCell = section.querySelector('#excite-cell');
  const keys = { births: section.querySelector('[data-key="births"]'), moves: section.querySelector('[data-key="moves"]'), left: section.querySelector('[data-key="left"]') };
  const sizes = section.querySelectorAll('[data-level]');
  let level = 3, seed = LEVELS[3].seed, run = null, geo = null, label = null, seam = null, step = 0, clock = 0;
  let yaw = 0.5, tilt = 0.38, aim = null, recent = [], ev = null, shown = { births: 0, moves: 0, left: 0 }, pick = -1, pinned = false, hover = false;
  const cycle = { births: 0, moves: 0, left: 0 };

  function start(newLevel, newSeed) {
    level = newLevel; seed = newSeed;
    const p = prepare(level, seed), out = pass(p);
    out.log.forEach((x, k) => { x.k = k; });
    run = { p, out }; geo = geometry(level, p);
    label = Uint8Array.from(p.start); seam = new Int16Array(3 * p.cells); step = 0; clock = 0; recent = [];
    ev = events(out.log, out.end); shown = { births: 0, moves: 0, left: 0 }; pick = -1; pinned = false; aim = null;
    const recorded = seed === LEVELS[level].seed && hexOf(sha256(p.start)) === LEVELS[level].start;
    status.textContent = `${recorded ? 'Recorded start' : 'Random start'} · ${group(p.cells)} cells · uniformly random`;
    paintTotals(); paintKeys(); paintCell();
    if (!motion.on) finish(); else wake();
  }
  function paintTotals() {
    const t0 = totals(run.p.start), t1 = totals(label);
    const same = t0.every((v, k) => v === t1[k]);
    totalsOut.textContent = `Charge ${thirds(t1[0])} · colour number ${group(t1[1])} · weak number ${group(t1[2])}`
      + (step ? (same ? ' · the same as at the start' : ' · changed') : ' · at the start');
  }
  function paintKeys() {
    for (const k of ['births', 'moves', 'left']) keys[k].querySelector('b').textContent = group(step === run.out.log.length || k !== 'left' ? shown[k] : 0);
  }
  function apply(x) {
    label[x.i] = x.left; label[x.j] = x.right; seam[3 * x.i + x.s] = x.seam; seam[3 * x.j + x.t] = -x.seam;
    if (x.kind === 2) shown.births++;
    if (x.kind === 1 && x.left !== x.a) shown.moves++;
    recent.push({ x, age: 0 }); if (recent.length > 24) recent.shift();
  }
  function finish() {
    while (step < run.out.log.length) apply(run.out.log[step++]);
    recent = []; shown.left = ev.left.length;
    const n = run.out.log.length;
    const recorded = seed === LEVELS[level].seed;
    const same = hexOf(sha256(label)) === LEVELS[level].end;
    status.textContent = recorded
      ? (same ? `Pass complete · ${group(n)} contacts · every cell ends as in the archive` : 'Pass complete · the end differs from the archive')
      : `Pass complete · ${group(n)} contacts · a start of this page, not in the archive`;
    paintTotals(); paintKeys(); paintCell(); scene.draw();
  }
  function paintCell() {
    if (pick < 0) {
      eqNotes.textContent = '·'; eqCross.textContent = '·';
      eqCell.textContent = matchMedia('(hover: hover)').matches ? 'Point at a cell to read the notes on its three seams.' : 'Tap a cell to read the notes on its three seams.';
      return;
    }
    const notes = seam[3 * pick] + seam[3 * pick + 1] + seam[3 * pick + 2], q0 = CHARGE[run.p.start[pick]], q1 = CHARGE[label[pick]];
    eqNotes.textContent = thirds(notes); eqCross.textContent = thirds(q1 - q0);
    eqCell.textContent = `This cell: ${NAME[run.p.start[pick]]} at the start, ${NAME[label[pick]]} after ${step === run.out.log.length ? 'the pass' : `${group(step)} contacts`}.`;
  }

  // Turn the sphere so that a cell faces the reader.
  function face(cell) {
    const [x, y, z] = geo.centre[cell], Y = Math.atan2(-x, z), z1 = Math.hypot(x, z);
    let dy = Y - yaw; dy -= 2 * Math.PI * Math.round(dy / (2 * Math.PI));
    aim = { yaw: yaw + dy, tilt: Math.atan2(y, z1) };
    pick = cell; pinned = true; paintCell(); wake();
  }
  // The keys of the legend jump to the next example of their kind.
  for (const k of ['births', 'moves', 'left']) keys[k].addEventListener('click', () => {
    if (step < run.out.log.length) finish();
    const list = ev[k]; if (!list.length) return;
    const x = list[cycle[k]++ % list.length];
    face(k === 'moves' ? (LOAD[run.p.start[x.i]] ? x.j : x.i) : k === 'births' ? (label[x.i] === 5 ? x.i : x.j) : x.i);
    if (!motion.on) { yaw = aim.yaw; tilt = aim.tilt; aim = null; scene.draw(); }
  });

  let projected = null;
  const view = surface(canvas, () => scene.draw());
  const scene = register({
    visible: false,
    frame(dt) {
      if (aim) {
        const k = Math.min(1, dt * 4); yaw += (aim.yaw - yaw) * k; tilt += (aim.tilt - tilt) * k;
        if (Math.abs(aim.yaw - yaw) + Math.abs(aim.tilt - tilt) < 1e-3) { yaw = aim.yaw; tilt = aim.tilt; aim = null; }
      } else if (!pinned && !hover) yaw += dt * 0.1;
      for (const r of recent) r.age += dt;
      if (run && step < run.out.log.length) {
        clock += (dt * run.out.log.length) / SECONDS[level];
        while (clock >= 1 && step < run.out.log.length) { apply(run.out.log[step++]); clock -= 1; }
        paintTotals(); paintKeys(); if (pick >= 0) paintCell();
        if (step === run.out.log.length) finish();
      }
      scene.draw();
    },
    draw() {
      const { ctx, w, h } = view; if (!w || !label) return;
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.44, cx = w / 2, cy = h / 2;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw), cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      const rot = ([x, y, z]) => { const x1 = cosY * x + sinY * z, z1 = -sinY * x + cosY * z; return [x1, cosT * y - sinT * z1, sinT * y + cosT * z1]; };
      const P = (v) => { const r = rot(v); return [cx + R * r[0], cy - R * r[1], r[2]]; };
      const glow = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.3);
      glow.addColorStop(0, hex(C.plus, 0.08)); glow.addColorStop(1, hex(C.plus, 0));
      ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
      const { tris, centre, edge } = geo, n = tris.length, z = new Float32Array(n), front = [];
      for (let i = 0; i < n; i++) { z[i] = rot(centre[i])[2]; if (z[i] > -0.06) front.push(i); }
      front.sort((a, b) => z[a] - z[b]);
      projected = [];
      const thin = level > 3;
      for (const i of front) {
        const pts = tris[i].map(P), shade = 0.5 + 0.5 * Math.max(0, z[i]);
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[2][0], pts[2][1]); ctx.closePath();
        const s = label[i];
        ctx.fillStyle = s ? hex(FILL[s], (s === 4 ? 0.35 : 0.3) + 0.6 * shade) : hex('#0e1626', 0.95);
        ctx.fill(); ctx.strokeStyle = C.bg; ctx.lineWidth = thin ? 0.6 : 1; ctx.stroke();
        if (z[i] > 0.05) projected.push([i, pts]);
      }
      const mid = (u) => { const m = [u[0][0] + u[1][0], u[0][1] + u[1][1], u[0][2] + u[1][2]]; return P(m.map((v) => v / 2)); };
      const seamLine = (i, s) => edge[3 * i + s].map(P);
      // Contacts as they are served: the seam lights up.
      for (const { x, age } of recent) {
        if (z[x.i] < 0) continue;
        const a = Math.max(0, 1 - age / 0.8); if (!a) continue;
        const [p, q] = seamLine(x.i, x.s);
        ctx.strokeStyle = hex(C.flash, a); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      }
      const done = run && step === run.out.log.length, upto = (x) => x.k < step;
      // A double that evened out: a link between the two cells that became 0 and −1.
      for (const x of ev.births) {
        if (z[x.i] < 0.02 || z[x.j] < 0.02 || (!done && !upto(x))) continue;
        const a = P(centre[x.i]), b = P(centre[x.j]);
        ctx.strokeStyle = C.flash; ctx.lineWidth = thin ? 1.6 : 2.2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        for (const c of [a, b]) { ctx.fillStyle = C.flash; ctx.beginPath(); ctx.arc(c[0], c[1], thin ? 1.8 : 2.6, 0, 2 * Math.PI); ctx.fill(); }
      }
      // A single moved by a coin: a small arrow across the seam, from the cell it left to the cell it reached.
      for (const x of ev.moves) {
        if (z[x.i] < 0.05 || (!done && !upto(x))) continue;
        const fromI = LOAD[x.a] === 1, a = P(centre[fromI ? x.i : x.j]), b = P(centre[fromI ? x.j : x.i]);
        const m = mid(edge[3 * x.i + x.s]), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, k = thin ? 2.6 : 4;
        ctx.strokeStyle = hex(C.ink, 0.6); ctx.lineWidth = 1.2; ctx.beginPath();
        ctx.moveTo(m[0] - ux * k - uy * k, m[1] - uy * k + ux * k); ctx.lineTo(m[0] + ux * k * 0.6, m[1] + uy * k * 0.6); ctx.lineTo(m[0] - ux * k + uy * k, m[1] - uy * k - ux * k);
        ctx.stroke();
      }
      // Full beside empty that met too early in the pass.
      if (done) for (const x of ev.left) {
        if (z[x.i] < 0.02) continue;
        const [p, q] = seamLine(x.i, x.s);
        ctx.strokeStyle = C.flash; ctx.lineWidth = 2; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.setLineDash([]);
      }
      // The cell read: its outline and the note on each of its three seams.
      if (pick >= 0 && z[pick] > -0.02) {
        const pts = tris[pick].map(P);
        ctx.strokeStyle = C.unreadGlow; ctx.lineWidth = 2.2; ctx.shadowColor = C.unreadGlow; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[2][0], pts[2][1]); ctx.closePath(); ctx.stroke(); ctx.shadowBlur = 0;
        const c = P(centre[pick]);
        for (let s = 0; s < 3; s++) {
          const m = mid(edge[3 * pick + s]), ox = m[0] - c[0], oy = m[1] - c[1], L = Math.hypot(ox, oy) || 1;
          const x = m[0] + (ox / L) * 13, y = m[1] + (oy / L) * 13, note = thirds(seam[3 * pick + s]);
          ctx.font = '600 11px ui-monospace, "SF Mono", Menlo, monospace'; const tw = ctx.measureText(note).width + 8;
          round(ctx, x - tw / 2, y - 8, tw, 16, 5); ctx.fillStyle = 'rgba(7, 11, 18, 0.92)'; ctx.fill();
          ctx.strokeStyle = hex(C.unread, 0.8); ctx.lineWidth = 1; ctx.stroke();
          text(ctx, note, x, y + 0.5, { size: 11, color: C.unreadGlow, align: 'center', base: 'middle', mono: true, weight: 600 });
        }
      }
      text(ctx, '1 · substrate · the law in your browser', 14, 22, { size: 12, color: C.faint, mono: true });
    },
  });

  // Point at a cell, or tap it, to read its seams.
  const cellAt = (e) => {
    if (!projected) return -1;
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    for (let k = projected.length - 1; k >= 0; k--) {
      const [i, [a, b, c]] = projected[k];
      const d = (p, q, s) => (p[0] - s[0]) * (q[1] - s[1]) - (q[0] - s[0]) * (p[1] - s[1]);
      const s = [x, y], d1 = d(s, a, b), d2 = d(s, b, c), d3 = d(s, c, a);
      if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) return i;
    }
    return -1;
  };
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || pinned) return;
    const i = cellAt(e); hover = i >= 0; if (i !== pick) { pick = i; paintCell(); scene.draw(); }
  });
  canvas.addEventListener('pointerleave', () => { hover = false; if (!pinned && pick >= 0) { pick = -1; paintCell(); scene.draw(); } wake(); });
  canvas.addEventListener('click', (e) => {
    const i = cellAt(e);
    if (i < 0 || (pinned && i === pick)) { pinned = false; pick = -1; } else { pinned = true; pick = i; }
    paintCell(); scene.draw(); wake();
  });
  canvas.addEventListener('keydown', (e) => {
    const turn = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
    if (turn) { yaw += turn[0]; tilt = Math.max(-1.4, Math.min(1.4, tilt + turn[1])); pinned = true; }
    else if (e.key === 'Escape') { pinned = false; pick = -1; paintCell(); }
    else return;
    e.preventDefault(); scene.draw(); wake();
  });

  section.querySelector('#excite-again').addEventListener('click', () => start(level, seed));
  section.querySelector('#excite-random').addEventListener('click', () => start(level, (Math.random() * 2 ** 31) >>> 0));
  sizes.forEach((b) => b.addEventListener('click', () => {
    const next = Number(b.dataset.level); if (next === level) return;
    sizes.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    start(next, LEVELS[next].seed);
  }));
  start(3, LEVELS[3].seed);
  view.fit();
  return scene;
}
