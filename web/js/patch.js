// From a defect to a particle, 2a · Observer measurements and effective fields.
// Left: the patch of observer P, drawn as a disc that grows with P's own count, with the cone of its history below it:
// two directions of space and one of time. The pair of step 4 sits in the patches of P and Q as a source, and the notes
// on any ring around it add up to −1. Right: the bookkeeping of what can be expected of the pair, a state on the two
// orders. Left unread its chances swing; one copy of the order after visit 1 stops the swing; reading the order writes
// a record and updates the state by Lüders' rule.
import { C, surface, register, wake, motion, text, hex, ease, pct, group, round } from './kit.js';

const Q3 = 3, G = Math.PI / 4, D = (Q3 * Q3) / 216, RR = Math.hypot(G, D);   // the pair −1, 0 of step 4: q = 3 thirds
const cs = Math.cos(RR), sn = Math.sin(RR);
// One visit, e^{−iH} up to a phase, on the orders (−1 at A, −1 at B): [[c + i s δ/r, i s g/r], [i s g/r, c − i s δ/r]].
const U = [[[cs, (sn * D) / RR], [0, (sn * G) / RR]], [[0, (sn * G) / RR], [cs, (-sn * D) / RR]]];

// Complex 2 × 2 matrices as [[re, im], ...] rows.
const mul = (a, b) => [0, 1].map((i) => [0, 1].map((j) => {
  let re = 0, im = 0;
  for (let k = 0; k < 2; k++) { const [p, q] = a[i][k], [r, s] = b[k][j]; re += p * r - q * s; im += p * s + q * r; }
  return [re, im];
}));
const dag = (a) => [0, 1].map((i) => [0, 1].map((j) => [a[j][i][0], -a[j][i][1]]));
export const PURE = [[[1, 0], [0, 0]], [[0, 0], [0, 0]]];        // −1 at A, the first order
export const visit = (rho) => mul(mul(U, rho), dag(U));
export const dephase = (rho) => [[rho[0][0], [0, 0]], [[0, 0], rho[1][1]]];   // a copy of the order that nobody reads
export const project = (k) => (k ? [[[0, 0], [0, 0]], [[0, 0], [1, 0]]] : PURE);   // Lüders after a sharp record
export const changed = (rho) => rho[1][1][0];                                    // Born: tr(Pρ) for P = −1 at B
const lerp = (a, b, t) => a.map((r, i) => r.map((z, j) => [z[0] + (b[i][j][0] - z[0]) * t, z[1] + (b[i][j][1] - z[1]) * t]));

export function mount(section, data) {
  const canvas = section.querySelector('canvas'), status = section.querySelector('#patch-status');
  const modes = section.querySelectorAll('[data-mode]');
  const P = data.observers[0], Qo = data.observers[4], pair = data.pair[0];
  const unit = pair.counts[0] / Math.hypot(pair.surface[0] - P.surface[0], pair.surface[1] - P.surface[1]);   // counts per unit of the surface map
  const away = Math.atan2(pair.surface[1] - P.surface[1], pair.surface[0] - P.surface[0]), turn = [Math.cos(-away), Math.sin(-away)];
  let mode = 'free', n = 0, rho = PURE, prev = PURE, clock = 0, grow = motion.on ? 0 : 1, breathe = 0, t = 0;
  let history = [{ n: 0, p: 0 }], marks = [], last = null;
  const ripples = [];
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  function reset() {
    n = 0; rho = PURE; prev = PURE; clock = 0; history = [{ n: 0, p: 0 }]; marks = []; last = null; paint();
  }
  function step() {
    prev = rho; rho = visit(rho); n++;
    if (mode === 'copy' && n === 1) { rho = dephase(rho); marks.push({ n, kind: 'copy' }); last = 'Visit 1: the order is copied, and nobody reads the copy.'; }
    history.push({ n, p: changed(rho) }); if (history.length > 64) history.shift();
    paint();
  }
  function read() {
    const p = changed(rho), k = Math.random() < p ? 1 : 0;
    prev = rho; rho = project(k); clock = 0;
    marks.push({ n, kind: 'read', k }); history[history.length - 1] = { n, p: k };
    last = `Visit ${group(n)}: a reading with chance ${pct(k ? p : 1 - p)} finds the −1 at ${k ? 'B' : 'A'}, and the record is written.`;
    paint(); wake();
  }
  function paint() {
    const coh = 2 * Math.hypot(...rho[0][1]);
    status.textContent = `Visit ${group(n)} · A finds its charge changed with chance ${pct(changed(rho))} · coherence ${coh.toFixed(2)}`
      + (last ? ` · ${last}` : '');
  }

  const view = surface(canvas, () => scene.draw());
  const scene = register({
    visible: false,
    frame(dt) {
      t += dt; breathe += dt;
      if (grow < 1) grow = Math.min(1, grow + dt / 4);
      else { clock += dt * 1.1; if (clock >= 1) { clock = 0; step(); } }
      if (rnd() < dt * 1.6) ripples.push({ x: rnd() * 2 - 1, y: rnd() * 2 - 1, age: 0 });
      for (const r of ripples) r.age += dt;
      while (ripples.length && ripples[0].age > 4) ripples.shift();
      scene.draw();
    },
    draw() {
      const { ctx, w, h } = view; if (!w) return;
      ctx.clearRect(0, 0, w, h);
      const wide = w >= 700;
      const A = wide ? { x: 0, y: 0, w: w * 0.55, h } : { x: 0, y: 0, w, h: h * 0.5 };
      const L = wide ? { x: w * 0.55, y: 0, w: w * 0.45, h } : { x: 0, y: h * 0.5, w, h: h * 0.5 };
      const show = motion.on ? ease(Math.min(1, clock * 2.4)) : 1, shown = lerp(prev, rho, show);
      drawPatch(ctx, A, shown);
      drawLens(ctx, L, shown, wide);
      if (!wide) { ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(14, L.y + 0.5); ctx.lineTo(w - 14, L.y + 0.5); ctx.stroke(); }
      else { ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L.x + 0.5, 40); ctx.lineTo(L.x + 0.5, h - 40); ctx.stroke(); }
    },
  });

  function drawPatch(ctx, A, shown) {
    const small = A.w < 520;
    text(ctx, small ? "2a · P's patch: its history" : '2a · the patch of P: its history, read as a field', A.x + 14, A.y + 22, { size: 12, color: C.faint, mono: true });
    const R = Math.min(A.w * 0.42, A.h * 0.62), squash = 0.38, cx = A.x + A.w * 0.47, top = A.y + A.h * 0.36, apex = A.y + A.h * 0.9;
    const stop = P.stop, count = stop * ease(grow), r = (R * count) / stop;
    const y = apex - (apex - top) * (count / stop);
    const k = R / (stop / unit);                           // pixels per unit of the surface map
    const at = (s) => {                                    // the map turned so that the pair lies to the right of P
      const dx = s[0] - P.surface[0], dy = s[1] - P.surface[1], u = dx * turn[0] - dy * turn[1], v = dx * turn[1] + dy * turn[0];
      return [cx + u * k, y - v * k * squash];
    };
    // The cone of P's history: the edge of the patch moves one contact per round.
    ctx.strokeStyle = hex(C.unread, 0.35); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx, apex); ctx.lineTo(cx - r, y); ctx.moveTo(cx, apex); ctx.lineTo(cx + r, y); ctx.stroke();
    for (const f of [0.25, 0.5, 0.75]) {
      if (f * stop > count) continue;
      const rr = R * f, yy = apex - (apex - top) * f;
      ctx.strokeStyle = hex(C.unread, 0.16); ctx.beginPath(); ctx.ellipse(cx, yy, rr, rr * squash, 0, 0, 2 * Math.PI); ctx.stroke();
    }
    // The axis: P's own count.
    ctx.strokeStyle = hex(C.soft, 0.4); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(cx, apex); ctx.lineTo(cx, top - 26); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, `P's count ${group(Math.round(count))}`, cx - 8, top - 30, { size: 11, color: C.soft, mono: true, align: 'right' });
    text(ctx, 'P', cx - 4, apex + 16, { size: 12, color: C.ink, weight: 600 });
    // The disc: the patch at P's count, with ripples that run equally fast every way.
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, y, r, r * squash, 0, 0, 2 * Math.PI);
    const fill = ctx.createRadialGradient(cx, y, 0, cx, y, Math.max(1, r));
    fill.addColorStop(0, hex(C.unread, 0.16)); fill.addColorStop(1, hex(C.unread, 0.05));
    ctx.fillStyle = fill; ctx.fill(); ctx.clip();
    for (const rp of ripples) {
      const rad = rp.age * R * 0.28, a = Math.max(0, 0.32 * (1 - rp.age / 4));
      ctx.strokeStyle = hex(C.unreadGlow, a); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(cx + rp.x * r * 0.8, y + rp.y * r * squash * 0.8, rad, rad * squash, 0, 0, 2 * Math.PI); ctx.stroke();
    }
    // Q's patch, on Q's own count: where the two overlap both hold the records.
    const qc = at(Qo.surface), qr = (Qo.stop / unit) * k * Math.min(1, ease(grow) * 1.2);
    ctx.fillStyle = hex(C.copied, 0.07); ctx.beginPath(); ctx.ellipse(qc[0], qc[1], qr, qr * squash, 0, 0, 2 * Math.PI); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = hex(C.unreadGlow, 0.75); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(cx, y, r, r * squash, 0, 0, 2 * Math.PI); ctx.stroke();
    ctx.strokeStyle = hex(C.copied, 0.6); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.ellipse(qc[0], qc[1], qr, qr * squash, 0, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.copied; ctx.beginPath(); ctx.arc(qc[0], qc[1], 3, 0, 2 * Math.PI); ctx.fill();
    text(ctx, small ? 'Q' : "Q's patch", qc[0] + 7, qc[1] - 6, { size: 11, color: C.copied, mono: true });
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx, y, 3, 0, 2 * Math.PI); ctx.fill();
    // The pair of step 4, a source in the field, once P's count has reached it.
    if (count >= pair.counts[0]) {
      const [px, py] = at(pair.surface), size = small ? 15 : 19;
      const halo = ctx.createRadialGradient(px, py, 0, px, py, size * 3.2);
      halo.addColorStop(0, hex(C.minus, 0.28)); halo.addColorStop(1, hex(C.minus, 0));
      ctx.fillStyle = halo; ctx.beginPath(); ctx.ellipse(px, py, size * 3.2, size * 3.2 * 0.62, 0, 0, 2 * Math.PI); ctx.fill();
      // Gauss's law: any ring around the pair, large or small, reads −1, three whole thirds pointing in.
      const ring = size * (1.9 + 0.7 * (0.5 + 0.5 * Math.sin(breathe * 1.3))), ry = ring * 0.62;
      ctx.strokeStyle = hex(C.unreadGlow, 0.9); ctx.lineWidth = 1.3; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.ellipse(px, py, ring, ry, 0, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
      for (let j = 0; j < 3; j++) {
        const a = -Math.PI / 2 + (j * 2 * Math.PI) / 3 + 0.4, ox = Math.cos(a), oy = Math.sin(a) * 0.62;
        const x0 = px + ox * (ring + 9), y0 = py + oy * (ring + 9), x1 = px + ox * (ring - 7), y1 = py + oy * (ring - 7);
        ctx.strokeStyle = C.unreadGlow; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        const ang = Math.atan2(y1 - y0, x1 - x0);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - 5 * Math.cos(ang - 0.5), y1 - 5 * Math.sin(ang - 0.5));
        ctx.moveTo(x1, y1); ctx.lineTo(x1 - 5 * Math.cos(ang + 0.5), y1 - 5 * Math.sin(ang + 0.5)); ctx.stroke();
      }
      gauge(ctx, px - size * 0.62, py, size, shown[0][0][0]);
      gauge(ctx, px + size * 0.62, py, size, shown[1][1][0]);
      const note = small ? 'ring: −1' : 'notes on any ring: −1';
      ctx.font = '600 11px ui-monospace, "SF Mono", Menlo, monospace'; const tw = ctx.measureText(note).width + 10;
      const nx = Math.min(A.x + A.w - tw - 6, px + ring * 0.5), ny = py + ry + 18;
      round(ctx, nx - 5, ny - 11, tw, 17, 5); ctx.fillStyle = 'rgba(7, 11, 18, 0.9)'; ctx.fill();
      text(ctx, note, nx, ny + 1, { size: 11, color: C.unreadGlow, mono: true, weight: 600 });
      text(ctx, small ? 'A  B' : 'the pair A, B', px - size * 1.2, py - size * 1.3, { size: 11, color: C.soft, mono: true });
    }
  }

  // A card filled from below as far as the chance to find the −1 in it.
  function gauge(ctx, x, y, size, f) {
    const w = size, h = size * 1.24, top = y - h / 2;
    ctx.save(); round(ctx, x - w / 2, top, w, h, size * 0.16); ctx.clip();
    ctx.fillStyle = hex(C.zero, 0.25); ctx.fillRect(x - w / 2, top, w, h);
    ctx.fillStyle = hex(C.minus, 0.9); ctx.fillRect(x - w / 2, top + h * (1 - f), w, h * f);
    ctx.restore(); round(ctx, x - w / 2, top, w, h, size * 0.16); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.stroke();
  }

  function drawLens(ctx, L, shown, wide) {
    const pad = 16, x0 = L.x + pad, w = L.w - 2 * pad, beside = w >= 520;
    text(ctx, 'the book: what can be expected of the pair', x0, L.y + (wide ? 22 : 24), { size: 12, color: C.faint, mono: true });
    // The state as a 2 × 2 table: chances on the diagonal, the coherence of the two orders off it.
    const cell = beside ? Math.min(62, (L.h - 150) / 3) : Math.min(wide ? 62 : 46, w * 0.18);
    const mx = x0 + 66, my = L.y + (wide ? 70 : 56), names = ['−1 at A', '−1 at B'];
    text(ctx, 'ρ', x0, my - 6, { size: 16, color: C.ink, weight: 600 });
    for (let i = 0; i < 2; i++) {
      text(ctx, names[i], mx - 10, my + cell * i + cell / 2 + 4, { size: 11, color: C.soft, align: 'right', mono: true });
      text(ctx, cell >= 58 ? names[i] : names[i].slice(-1), mx + cell * i + cell / 2, my - 8, { size: 11, color: C.soft, align: 'center', mono: true });
    }
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const cx = mx + cell * j + cell / 2, cy = my + cell * i + cell / 2;
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.strokeRect(mx + cell * j + 0.5, my + cell * i + 0.5, cell - 1, cell - 1);
      const [re, im] = shown[i][j];
      if (i === j) {
        const s = cell * 0.8 * Math.sqrt(Math.max(0, re));
        ctx.fillStyle = hex(C.minus, 0.85); ctx.fillRect(cx - s / 2, cy - s / 2 - 4, s, s);
        text(ctx, pct(re, 0), cx, cy + cell * 0.5 - 3, { size: 10, color: C.ink, align: 'center', mono: true });
      } else {
        const m = Math.hypot(re, im), rad = cell * 0.4 * Math.min(1, 2 * m), ang = Math.atan2(im, re);
        ctx.strokeStyle = hex(C.unreadGlow, 0.9); ctx.fillStyle = hex(C.unread, 0.25); ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(cx, cy, Math.max(0.5, rad), 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
        if (rad > 3) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * rad, cy - Math.sin(ang) * rad); ctx.stroke(); }
      }
    }
    // The rules of the book, with the reading of the moment. Π is the question "is the −1 at B?".
    const lh = wide ? 20 : 17, tx = beside ? mx + 2 * cell + 26 : x0, ty = beside ? my + 12 : my + 2 * cell + (wide ? 30 : 24);
    [['state ρ: chances and coherence', C.soft], [`Born: tr(Πρ) = ${pct(changed(shown))}`, C.ink],
      ['a reading: Π writes a record', C.soft], ['Lüders: ρ → ΠρΠ / tr(Πρ)', C.soft]]
      .forEach(([s, c], k) => text(ctx, s, tx, ty + k * lh, { size: wide ? 12 : 11, color: c, mono: true }));
    // The swing: the chance that A finds its charge changed, visit by visit.
    const top = Math.max(my + 2 * cell, ty + 3 * lh) + (wide ? 34 : 22), bottom = Math.min(L.y + L.h - 28, Math.max(my + 2 * cell, ty + 3 * lh) + (wide ? 34 : 22) + 230), left = x0 + 22, right = L.x + L.w - pad;
    if (bottom - top < 40) return;
    const Y = (p) => bottom - p * (bottom - top), span = wide ? 24 : 16, first = Math.max(0, n - span + 1);
    const X = (k) => left + ((k - first) / (span - 1)) * (right - left);
    for (const v of [0, 0.5, 1]) {
      ctx.strokeStyle = v ? C.grid : C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, Y(v) + 0.5); ctx.lineTo(right, Y(v) + 0.5); ctx.stroke();
      text(ctx, v === 0.5 ? '½' : String(v), left - 6, Y(v) + 4, { size: 10, color: C.faint, align: 'right' });
    }
    const pts = history.filter((x) => x.n >= first);
    ctx.strokeStyle = hex(C.unread, 0.5); ctx.lineWidth = 1.6; ctx.beginPath();
    pts.forEach((x, k) => (k ? ctx.lineTo(X(x.n), Y(x.p)) : ctx.moveTo(X(x.n), Y(x.p)))); ctx.stroke();
    for (const x of pts) { ctx.fillStyle = C.unread; ctx.beginPath(); ctx.arc(X(x.n), Y(x.p), 3, 0, 2 * Math.PI); ctx.fill(); }
    for (const m of marks) {
      if (m.n < first) continue;
      const xx = X(m.n), col = m.kind === 'copy' ? C.copied : C.flash;
      ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(xx, top - 4); ctx.lineTo(xx, bottom); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, m.kind === 'copy' ? 'copy' : 'record', xx + 4, top + 6, { size: 10, color: col, mono: true });
    }
    text(ctx, 'A finds its charge changed, visit by visit', left, bottom + 18, { size: 10, color: C.faint, mono: true });
  }

  modes.forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.mode; modes.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); reset(); wake();
  }));
  section.querySelector('#patch-read').addEventListener('click', read);
  section.querySelector('#patch-start').addEventListener('click', () => { reset(); wake(); });
  if (!motion.on) for (let k = 0; k < 5; k++) step();
  paint(); view.fit();
  return scene;
}
