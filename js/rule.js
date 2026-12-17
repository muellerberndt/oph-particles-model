// Step 1: the recorded sphere of 320 cells runs one pass of the reciprocal seam law, contact by contact.
import { prepare, pass, triangles, LOAD, sha256 } from './law.js';
import { RECORDED } from './recorded.js';
import { C, surface, register, wake, motion, hex, group, text } from './kit.js';

const LEVEL = 2, RATE = 42;          // contacts per second while the pass runs

function hexOf(bytes) { return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(''); }

export function mount(section) {
  const canvas = section.querySelector('canvas'), status = section.querySelector('#rule-status');
  const counters = [0, 1, 2].map((k) => section.querySelector(`[data-rule="${k}"]`));
  const tris = triangles(LEVEL);
  const centre = tris.map(([a, b, c]) => { const v = [0, 1, 2].map((i) => a[i] + b[i] + c[i]); const n = Math.hypot(...v); return v.map((x) => x / n); });
  let seed = RECORDED.seed, run = null, step = 0, clock = 0, yaw = 0.6, label, strictLeft = [], recent = [];
  const counts = [0, 0, 0];

  function start(newSeed) {
    seed = newSeed; run = { p: prepare(LEVEL, seed) }; run.out = pass(run.p);
    label = Uint8Array.from(run.p.start); step = 0; clock = 0; counts.fill(0); recent = []; strictLeft = [];
    status.textContent = seed === RECORDED.seed ? 'Recorded start · 320 cells · uniformly random' : 'Random start · 320 cells · same chances';
    paintCounts();
    if (!motion.on) finish(); else wake();
  }
  function paintCounts() { counters.forEach((li, k) => { li.querySelector('b').textContent = group(counts[k]); }); }

  function apply(x) {
    label[x.i] = x.left; label[x.j] = x.right; counts[x.kind]++;
    recent.push({ x, age: 0 }); if (recent.length > 14) recent.shift();
    const li = counters[x.kind]; li.classList.remove('hit'); void li.offsetWidth; li.classList.add('hit');
  }
  function finish() {
    while (step < run.out.log.length) { const x = run.out.log[step++]; label[x.i] = x.left; label[x.j] = x.right; counts[x.kind]++; }
    paintCounts();
    strictLeft = run.out.log.filter((x) => Math.abs(LOAD[label[x.i]] - LOAD[label[x.j]]) === 2);
    const n = run.out.log.length, left = strictLeft.length;
    if (seed === RECORDED.seed) {
      const same = hexOf(sha256(label)) === RECORDED.end;
      status.textContent = same
        ? `Pass complete · ${group(n)} contacts · every cell ends as in the archive`
        : 'Pass complete · the end differs from the archive';
    } else status.textContent = `Pass complete · ${group(n)} contacts`;
    if (left) status.textContent += ` · ${left} full-and-empty ${left === 1 ? 'pair' : 'pairs'} met too early`;
    scene.draw();
  }

  const view = surface(canvas, () => scene.draw());
  const scene = register({
    visible: false,
    frame(dt) {
      yaw += dt * 0.12;
      for (const r of recent) r.age += dt;
      if (run && step < run.out.log.length) {
        clock += dt * RATE;
        while (clock >= 1 && step < run.out.log.length) { apply(run.out.log[step++]); clock -= 1; }
        paintCounts();
        if (step === run.out.log.length) finish();
      }
      scene.draw();
    },
    draw() {
      const { ctx, w, h } = view; if (!w || !label) return;
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.43, cx = w / 2, cy = h / 2, tilt = 0.42;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw), cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      const rot = ([x, y, z]) => { const x1 = cosY * x + sinY * z, z1 = -sinY * x + cosY * z; return [x1, cosT * y - sinT * z1, sinT * y + cosT * z1]; };
      const glow = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.35);
      glow.addColorStop(0, hex(C.plus, 0.10)); glow.addColorStop(1, hex(C.plus, 0));
      ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
      const items = [];
      for (let i = 0; i < tris.length; i++) {
        const z = rot(centre[i])[2]; if (z < -0.08) continue;
        items.push([z, i]);
      }
      items.sort((a, b) => a[0] - b[0]);
      const P = (v) => { const r = rot(v); return [cx + R * r[0], cy - R * r[1]]; };
      for (const [z, i] of items) {
        const pts = tris[i].map(P), shade = 0.45 + 0.55 * Math.max(0, z);
        ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); ctx.lineTo(...pts[2]); ctx.closePath();
        const col = C.load[LOAD[label[i]]];
        ctx.fillStyle = hex(col, LOAD[label[i]] ? 0.25 + 0.75 * shade : 0.9); ctx.fill();
        ctx.strokeStyle = C.bg; ctx.lineWidth = 1.2; ctx.stroke();
      }
      // The contacts just served: the seam between the two cells lights up.
      const seam = (x) => {
        const a = tris[x.i], b = tris[x.j], shared = a.filter((p) => b.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-9));
        return shared.length === 2 ? shared : null;
      };
      for (const { x, age } of recent) {
        const s = seam(x); if (!s || rot(centre[x.i])[2] < 0) continue;
        const a = Math.max(0, 1 - age / 0.9); if (!a) continue;
        const [p, q] = s.map(P);
        ctx.strokeStyle = hex(C.flash, a); ctx.lineWidth = 3; ctx.shadowColor = C.flash; ctx.shadowBlur = 10 * a;
        ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke(); ctx.shadowBlur = 0;
      }
      if (run && step === run.out.log.length) for (const x of strictLeft) {
        const s = seam(x); if (!s || rot(centre[x.i])[2] < 0) continue;
        const [p, q] = s.map(P);
        ctx.strokeStyle = C.flash; ctx.lineWidth = 2; ctx.setLineDash([2, 3]);
        ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke(); ctx.setLineDash([]);
      }
      // Legend of the three loads.
      const lx = 14, ly = h - 16;
      ['empty', 'one unit', 'two units'].forEach((t, k) => {
        const x = lx + k * 92;
        ctx.fillStyle = C.load[k]; ctx.fillRect(x, ly - 9, 10, 10);
        if (!k) { ctx.strokeStyle = C.axis; ctx.strokeRect(x + 0.5, ly - 8.5, 9, 9); }
        text(ctx, t, x + 16, ly, { size: 12, color: C.soft });
      });
    },
  });
  section.querySelector('#rule-again').addEventListener('click', () => start(seed));
  section.querySelector('#rule-random').addEventListener('click', () => start((Math.random() * 2 ** 31) >>> 0));
  start(RECORDED.seed);
  view.fit();
  return scene;
}
