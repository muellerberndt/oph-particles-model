// Step 2: a double beside a line of empty cells. The contacts are served outward, once each, by the law's own write.
// The double evens out into a pair with charges 0 and -1. The single next to the empty cells cannot be halved and
// travels by coin tosses. The histogram collects how far it went, against the proved chances 1/2, 1/4, 1/8, ...
import { draw as drawArm, LOAD, CHARGE, COLOUR, WEAK } from './law.js';
import { C, surface, register, wake, motion, card, text, hex, ease, group, thirds } from './kit.js';

const N = 9;                                   // cells on the line: the double, then eight empty cells

export function mount(section) {
  const canvas = section.querySelector('canvas'), status = section.querySelector('#leftover-status');
  const hist = new Array(N - 1).fill(0);
  let runs = 0, labels, step, phase, moving, travelled, fast = false, from = null;

  function reset() { labels = [6, ...new Array(N - 1).fill(0)]; step = 0; phase = 0; travelled = 0; moving = null; }
  function totals() {
    const sum = (t) => labels.reduce((s, x) => s + t[x], 0);
    return { load: sum(LOAD), charge: sum(CHARGE), colour: sum(COLOUR), weak: sum(WEAK) };
  }
  // One contact: cells step and step + 1, drawn with the squared amplitudes of the law's write.
  function contact() {
    const a = labels[step], b = labels[step + 1];
    const out = drawArm(a, b, 0);
    const moved = a !== out.left && LOAD[a] === 1;
    from = { a, b, kind: Math.abs(LOAD[a] - LOAD[b]) };
    if (moved) travelled++;
    labels[step] = out.left; labels[step + 1] = out.right;
    moving = { i: step, moved, split: from.kind === 2 };
    step++;
  }
  function done() { return step >= N - 1 || (step > 0 && LOAD[labels[step]] === 0); }
  function record() { hist[travelled]++; runs++; }
  function paint() {
    const t = totals();
    status.textContent = `${group(runs)} ${runs === 1 ? 'run' : 'runs'} · on the line: charge ${thirds(t.charge)}, weak number ${t.weak}, colour number ${t.colour}, before and after every write`;
  }

  const view = surface(canvas, () => scene.draw());
  const scene = register({
    visible: false,
    frame(dt) {
      phase += dt * (fast ? 40 : runs < 2 ? 1.6 : 4);         // the first runs slowly, then faster
      while (phase >= 1) {
        phase -= 1;
        if (done()) { record(); reset(); if (fast && runs % 200 === 0) fast = runs < 1000; }
        else contact();
      }
      paint(); scene.draw();
    },
    draw() {
      const { ctx, w, h } = view; if (!w || !labels) return;
      ctx.clearRect(0, 0, w, h);
      const narrow = w < 560, pad = narrow ? 14 : 34, size = Math.min(54, (w - 2 * pad) / (N * 1.32));
      const gap = (w - 2 * pad - N * size) / (N - 1), y = Math.max(size * 1.4 + 34, h * (narrow ? 0.2 : 0.21));
      const X = (i) => pad + size / 2 + i * (size + gap);
      text(ctx, 'One pass, served outward', pad, y - size * 1.25, { size: 12, color: C.faint, mono: true });
      for (let i = 0; i < N - 1; i++) {
        const active = moving && moving.i === i && phase < 0.95;
        ctx.strokeStyle = active ? hex(C.flash, 1 - phase) : C.grid; ctx.lineWidth = active ? 3 : 1.5;
        ctx.beginPath(); ctx.moveTo(X(i) + size / 2 + 2, y); ctx.lineTo(X(i + 1) - size / 2 - 2, y); ctx.stroke();
      }
      for (let i = 0; i < N; i++) {
        let x = X(i);
        if (moving && moving.moved && moving.i + 1 === i && labels[i]) x = X(i - 1) + (X(i) - X(i - 1)) * ease(phase * 1.6);
        card(ctx, labels[i], x, y, size);
      }
      if (moving && moving.split && phase < 0.9) {
        text(ctx, 'a double evens out: 0 and −1', X(0) - size / 2, y + size * 1.15, { size: 12, color: C.flash, mono: true });
      } else if (moving && !moving.split && phase < 0.9) {
        text(ctx, moving.moved ? 'coin: moved' : 'coin: stayed', X(moving.i), y + size * 1.15, { size: 12, color: C.flash, mono: true, align: 'center' });
      }
      // How far the single travelled, over all runs, against the proved chances ½, ¼, ⅛, ...
      const top = y + size * 1.9 + (narrow ? 26 : 0), bottom = h - 46, left = pad + 28, right = w - pad, bw = (right - left) / (N - 1);
      text(ctx, 'How far the single travelled', pad, top - 8, { size: 12, color: C.faint, mono: true });
      const most = Math.max(0, ...hist.map((c) => (runs ? c / runs : 0))), ymax = most > 0.5 ? 1 : 0.5;
      const H = bottom - top - 40, scale = (p) => bottom - (p / ymax) * H;
      for (const p of ymax > 0.5 ? [0.25, 0.5, 1] : [0.25, 0.5]) {
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, scale(p) + 0.5); ctx.lineTo(right, scale(p) + 0.5); ctx.stroke();
        text(ctx, p === 0.5 ? '½' : p === 1 ? '1' : '¼', left - 8, scale(p) + 4, { size: 11, color: C.faint, align: 'right' });
      }
      ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, bottom + 0.5); ctx.lineTo(right, bottom + 0.5); ctx.stroke();
      for (let k = 0; k < N - 1; k++) {
        const x = left + k * bw + bw * 0.2, bwid = bw * 0.6, f = runs ? hist[k] / runs : 0;
        if (f > 0) {
          ctx.fillStyle = C.unread; ctx.beginPath();
          const y0 = scale(f), r = Math.min(4, bwid / 2, bottom - y0);
          ctx.moveTo(x, bottom); ctx.lineTo(x, y0 + r); ctx.arcTo(x, y0, x + r, y0, r); ctx.lineTo(x + bwid - r, y0);
          ctx.arcTo(x + bwid, y0, x + bwid, y0 + r, r); ctx.lineTo(x + bwid, bottom); ctx.closePath(); ctx.fill();
        }
        const p = k < N - 2 ? 2 ** -(k + 1) : 2 ** -k, yp = scale(p);   // the last bin: reached the end of the line
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 3, yp); ctx.lineTo(x + bwid + 3, yp); ctx.stroke();
        text(ctx, k === N - 2 ? `${k}, end` : String(k), x + bwid / 2, bottom + 16, { size: 11, color: C.faint, align: 'center' });
      }
      text(ctx, 'contacts travelled', (left + right) / 2, bottom + 34, { size: 11, color: C.faint, align: 'center' });
      const ly = top + 14, lx = right - (narrow ? 160 : 210);
      ctx.fillStyle = C.unread; ctx.fillRect(lx, ly - 8, 10, 10);
      text(ctx, 'runs in your browser', lx + 16, ly + 1, { size: 12 });
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, ly + 15); ctx.lineTo(lx + 10, ly + 15); ctx.stroke();
      text(ctx, 'proved: ½, ¼, ⅛, …', lx + 16, ly + 19, { size: 12 });
    },
  });
  section.querySelector('#leftover-many').addEventListener('click', () => { fast = true; wake(); });
  reset();
  if (!motion.on) {                       // a still picture: one run to the end, then the histogram of 1,000 runs
    for (let r = 0; r < 1000; r++) { while (!done()) contact(); record(); reset(); }
    while (!done()) contact(); moving = null;
  }
  paint(); view.fit();
  return scene;
}
