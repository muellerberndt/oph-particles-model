// Step 5: nine neighbouring homes of the level 202 archive, prepared with six colour singles and three weak singles and
// left to trade unread. Each flash is one reading of all nine on a fresh copy, drawn with the squared amplitudes of the
// prepared state. Bars: the average charge of each home. Dots: the average of the readings taken so far.
import { C, surface, register, wake, motion, card, text, hex, group, pct } from './kit.js';

const CHARGE = { 1: 1 / 3, 4: 0, 5: -1 };

// All readings with their chances: layout of charges times colour word of the six positives.
export function readings(data, arm) {
  const s = data[arm], F = data.frame, out = [];
  s.layouts.forEach((layout, l) => {
    const amp = s.amplitude[l];
    data.colours.forEach((colour, c) => {
      let re = 0, im = 0;
      for (let k = 0; k < 5; k++) { re += amp[k][0] * F[c][k]; im += amp[k][1] * F[c][k]; }
      const p = re * re + im * im;
      if (p > 1e-12) {
        let m = 0; const labels = Array.from(layout, (x) => (x === '1' ? Number(colour[m++]) : Number(x)));
        out.push({ p, labels, layout });
      }
    });
  });
  return out;
}
// Two positives at each of three distances from the centre: no split into two whole-charged groups at separate
// distances gives this reading.
export function threePairs(labels) {
  let k = 0; for (let r = 1; r <= 4; r++) if (labels[4 - r] <= 3 && labels[4 - r] >= 1 && labels[4 + r] <= 3 && labels[4 + r] >= 1) k++;
  return k === 3;
}
export function means(list) {
  const m = new Array(9).fill(0);
  for (const { p, layout } of list) for (let i = 0; i < 9; i++) m[i] += p * CHARGE[layout[i]];
  return m;
}

export function mount(section, data) {
  const canvas = section.querySelector('canvas'), status = section.querySelector('#bodies-status');
  const buttons = section.querySelectorAll('[data-body]');
  const arms = { N: readings(data, 'N'), P: readings(data, 'P') };
  const exact = { N: means(arms.N), P: means(arms.P) };
  const chance = { N: arms.N.reduce((a, r) => a + (threePairs(r.labels) ? r.p : 0), 0), P: arms.P.reduce((a, r) => a + (threePairs(r.labels) ? r.p : 0), 0) };
  const cumulative = {};
  for (const k of ['N', 'P']) { let s = 0; cumulative[k] = arms[k].map((r) => (s += r.p)); }
  let arm = 'N', current = null, sum, taken, hits, clock = 0, flash = 0, burst = 0;
  const random = Math.random;

  function reset() { sum = new Array(9).fill(0); taken = 0; hits = 0; }
  function take() {
    const cum = cumulative[arm], u = random() * cum[cum.length - 1];
    let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < u) lo = m + 1; else hi = m; }
    current = arms[arm][lo]; taken++;
    current.labels.forEach((x, i) => { sum[i] += x <= 3 ? 1 / 3 : x === 4 ? 0 : -1; });
    if (threePairs(current.labels)) { hits++; flash = 1; }
  }
  function paint() {
    status.textContent = `${group(taken)} ${taken === 1 ? 'reading' : 'readings'} · two positives at each of three distances in ${pct(taken ? hits / taken : 0)} of them; the state gives ${pct(chance[arm], 2)}`;
  }

  const view = surface(canvas, () => scene.draw());
  const scene = register({
    visible: false,
    frame(dt) {
      clock += dt * (burst ? 120 : 3); flash = Math.max(0, flash - dt * 1.2);
      while (clock >= 1) { clock -= 1; take(); if (burst && !--burst) clock = 0; }
      paint(); scene.draw();
    },
    draw() {
      const { ctx, w, h } = view; if (!w || !current) return;
      ctx.clearRect(0, 0, w, h);
      const narrow = w < 560, pad = narrow ? 10 : 30, slot = (w - 2 * pad) / 9, size = Math.min(56, slot * 0.72);
      const X = (i) => pad + slot * (i + 0.5), cy = h * 0.22;
      const pairs = threePairs(current.labels) && flash > 0;
      if (pairs) {
        for (let r = 1; r <= 4; r++) {
          if (!(current.labels[4 - r] <= 3 && current.labels[4 + r] <= 3 && current.labels[4 - r] && current.labels[4 + r])) continue;
          ctx.strokeStyle = hex(C.flash, 0.35 + 0.6 * flash); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(X(4), cy - size * 0.7, r * slot, size * (0.25 + 0.12 * r), 0, Math.PI, 2 * Math.PI); ctx.stroke();
        }
        text(ctx, 'two positives at each of three distances', X(4), cy - size * 0.75 - 0.6 * size - 12, { size: 12, color: C.flash, align: 'center', mono: true });
      }
      current.labels.forEach((x, i) => card(ctx, x, X(i), cy, size));
      ['4', '3', '2', '1', '0', '1', '2', '3', '4'].forEach((s, i) => text(ctx, s, X(i), cy + size * 0.62 + 15, { size: 11, color: C.faint, align: 'center', mono: true }));
      text(ctx, 'contacts from the centre', X(4), cy + size * 0.62 + 31, { size: 11, color: C.faint, align: 'center', mono: true });
      // Average charge per home: bars from the state, dots from the readings so far.
      const zero = h * 0.69, scale = (h * 0.2) / 0.32, m = exact[arm];
      ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad, zero + 0.5); ctx.lineTo(w - pad, zero + 0.5); ctx.stroke();
      for (const v of [-0.3, 0.3]) {
        ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(pad + (narrow ? 0 : 30), zero - v * scale + 0.5); ctx.lineTo(w - pad, zero - v * scale + 0.5); ctx.stroke();
        if (!narrow) text(ctx, (v > 0 ? '+' : '−') + '0.3', pad, zero - v * scale + 4, { size: 10, color: C.faint, mono: true });
      }
      text(ctx, 'average charge of each cell', pad, zero - scale * 0.32 - 12, { size: 11, color: C.faint, mono: true });
      for (let i = 0; i < 9; i++) {
        const bw = Math.min(26, slot * 0.42), x = X(i) - bw / 2, y = zero - m[i] * scale, top = Math.min(y, zero), height = Math.abs(y - zero);
        ctx.fillStyle = m[i] >= 0 ? C.plus : C.minus;
        if (height > 0.5) { ctx.beginPath(); const r = Math.min(4, height, bw / 2);
          if (m[i] >= 0) { ctx.moveTo(x, zero); ctx.lineTo(x, top + r); ctx.arcTo(x, top, x + r, top, r); ctx.lineTo(x + bw - r, top); ctx.arcTo(x + bw, top, x + bw, top + r, r); ctx.lineTo(x + bw, zero); }
          else { ctx.moveTo(x, zero); ctx.lineTo(x, zero + height - r); ctx.arcTo(x, zero + height, x + r, zero + height, r); ctx.lineTo(x + bw - r, zero + height); ctx.arcTo(x + bw, zero + height, x + bw, zero + height - r, r); ctx.lineTo(x + bw, zero); }
          ctx.closePath(); ctx.fill(); }
        else { ctx.fillRect(x, zero - 1, bw, 2); }
        if (taken) {                      // a mean beyond the drawn range sits on its edge as an open ring
          const v = sum[i] / taken, edge = Math.abs(v) > 0.34, dy = zero - Math.max(-0.34, Math.min(0.34, v)) * scale;
          ctx.strokeStyle = edge ? C.ink : C.bg; ctx.lineWidth = 2; ctx.fillStyle = C.ink;
          ctx.beginPath(); ctx.arc(X(i), dy, 4, 0, 2 * Math.PI); ctx.stroke(); if (!edge) ctx.fill(); }
      }
      const shell = [m[4], m[3] + m[5], m[2] + m[6], m[1] + m[7], m[0] + m[8]].map((v) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(3));
      if (narrow) {
        text(ctx, `centre ${shell[0]} · rim ${shell[4]}`, w / 2, h - 30, { size: 11, color: C.soft, align: 'center', mono: true });
        text(ctx, `shells ${shell[1]}, ${shell[2]}, ${shell[3]}`, w / 2, h - 12, { size: 11, color: C.soft, align: 'center', mono: true });
      } else {
        text(ctx, `charge by shell · centre ${shell[0]} · shell 1 ${shell[1]} · shell 2 ${shell[2]} · shell 3 ${shell[3]} · rim ${shell[4]}`, w / 2, h - 14, { size: 12, color: C.soft, align: 'center', mono: true });
      }
      const lx = w - pad - (narrow ? 130 : 150), ly = zero - scale * 0.32 - 12;
      ctx.fillStyle = C.plus; ctx.fillRect(lx, ly - 8, 9, 9); ctx.fillStyle = C.minus; ctx.fillRect(lx + 11, ly - 8, 9, 9);
      text(ctx, 'state', lx + 25, ly, { size: 11 });
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(lx + 72, ly - 4, 4, 0, 2 * Math.PI); ctx.fill();
      text(ctx, 'readings', lx + 80, ly, { size: 11 });
    },
  });
  buttons.forEach((b) => b.addEventListener('click', () => {
    arm = b.dataset.body; buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); reset(); take(); paint(); scene.draw();
  }));
  section.querySelector('#bodies-many').addEventListener('click', () => { burst = 1000; wake(); if (!motion.on) { for (let k = 0; k < 1000; k++) take(); burst = 0; paint(); scene.draw(); } });
  reset(); take();
  if (!motion.on) for (let k = 0; k < 400; k++) take();
  paint(); view.fit();
  return scene;
}
