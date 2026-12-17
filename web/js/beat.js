// Step 4: two neighbours with charges -1 and 0 (the archived homes 1510228861 and 1510228858) trade them unread.
// Above: the pair visit by visit, left alone or with its order copied once after the first visit, and the beat drawn as
// a clock hand. Below: the simulated rates of all 352 archived pairs at the visits that were simulated.
import { swapped, swappedAfterCopy } from './law.js';
import { C, surface, register, wake, motion, text, hex, ease, pct, group, round } from './kit.js';

const Q = 3, G = Math.PI / 4, OMEGA = 2 * Math.hypot(G, (Q * Q) / 216);
const COLS = [['1', 4], ['2', 5], ['103', 6], ['257', 7], ['257', 8]];       // visit label, column in pairs.json

// A card filled from below as far as the chance f to read the charge −1 in it; the rest is the chance to read 0.
function gauge(ctx, x, y, size, f) {
  const w = size, h = size * 1.24, r = size * 0.14, top = y - h / 2;
  ctx.save(); round(ctx, x - w / 2, top, w, h, r); ctx.clip();
  ctx.fillStyle = hex(C.zero, 0.16); ctx.fillRect(x - w / 2, top, w, h);
  ctx.fillStyle = hex(C.minus, 0.8); ctx.fillRect(x - w / 2, top + h * (1 - f), w, h * f);
  ctx.restore();
  round(ctx, x - w / 2, top, w, h, r); ctx.strokeStyle = C.axis; ctx.lineWidth = 1.4; ctx.stroke();
  text(ctx, pct(f, 0), x, y, { size: Math.round(size * 0.28), color: C.ink, align: 'center', base: 'middle', weight: 600 });
}
// Visits far out are written against ten billion.
const visitLabel = (k) => (k < 1e9 ? group(k) : k === 1e10 ? '10¹⁰' : `10¹⁰${k > 1e10 ? '+' : '−'}${Math.abs(k - 1e10)}`);

export function mount(section, data) {
  const [pairCanvas, bankCanvas] = section.querySelectorAll('canvas'), status = section.querySelector('#beat-status');
  const armButtons = section.querySelectorAll('[data-arm]'), tip = section.querySelector('.tip');
  let arm = 'free', n = 0, clock = 0, late = 0;     // late: offset added to the visit count by the jumps
  const rate = (k, which = arm) => (which === 'free' ? swapped(Q, k) : swappedAfterCopy(Q, k));

  function paint() {
    const v = late + n;
    status.textContent = `Visit ${group(v)} · A finds its charge changed: ${pct(rate(v, 'free'))} left unread, ${pct(rate(v, 'copy'))} after one copy`;
  }

  const pairView = surface(pairCanvas, () => scene.draw());
  const bankView = surface(bankCanvas, () => drawBank());
  const scene = register({
    visible: false,
    frame(dt) {
      clock += dt * 1.25;
      if (clock >= 1) { clock = 0; n++; paint(); }
      scene.draw();
    },
    draw() {
      const { ctx, w, h } = pairView; if (!w) return;
      ctx.clearRect(0, 0, w, h);
      const v = late + n, prev = late + Math.max(0, n - 1), t = motion.on ? ease(Math.min(1, clock * 2.2)) : 1;
      const p = rate(prev) + (rate(v) - rate(prev)) * t;
      const narrow = w < 600, size = Math.min(72, narrow ? w * 0.15 : h * 0.16);
      // The two homes: each card is filled as far as the chance to read the charge −1 there.
      const ay = narrow ? h * 0.24 : h * 0.26, ax = narrow ? w * 0.16 : w * 0.15, bx = ax + size * 1.8;
      ctx.strokeStyle = C.grid; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax + size * 0.55, ay); ctx.lineTo(bx - size * 0.55, ay); ctx.stroke();
      gauge(ctx, ax, ay, size, 1 - p); gauge(ctx, bx, ay, size, p);
      text(ctx, 'A', ax, ay + size * 0.95, { size: 13, color: C.soft, align: 'center', weight: 600 });
      text(ctx, 'B', bx, ay + size * 0.95, { size: 13, color: C.soft, align: 'center', weight: 600 });
      const cap = ay - size * 0.98;
      ctx.fillStyle = C.minus; ctx.fillRect(ax - size / 2, cap - 9, 9, 9);
      text(ctx, 'chance to read −1', ax - size / 2 + 14, cap, { size: 12, color: C.soft });
      ctx.fillStyle = arm === 'free' ? C.unread : C.copied; ctx.beginPath(); ctx.arc(ax - size / 2 + 4, cap - 22, 4, 0, 2 * Math.PI); ctx.fill();
      text(ctx, arm === 'free' ? 'left unread' : 'order copied once after visit 1', ax - size / 2 + 14, cap - 18, { size: 12, color: C.ink, mono: true });
      // The beat as a clock hand: one visit turns it a little more than a quarter; the drop of its tip is the rate.
      const dr = Math.min(size * 1.0, narrow ? w * 0.15 : h * 0.16), dx = narrow ? w * 0.72 : w * 0.66, dy = ay;
      ctx.strokeStyle = C.axis; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(dx, dy, dr, 0, 2 * Math.PI); ctx.stroke();
      for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; ctx.beginPath(); ctx.moveTo(dx + Math.sin(a) * dr * 0.88, dy - Math.cos(a) * dr * 0.88); ctx.lineTo(dx + Math.sin(a) * dr, dy - Math.cos(a) * dr); ctx.stroke(); }
      const sx = dx + dr + 16;
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(sx, dy - dr); ctx.lineTo(sx, dy + dr); ctx.stroke();
      text(ctx, '0', sx + 7, dy - dr + 4, { size: 11, color: C.faint }); text(ctx, '1', sx + 7, dy + dr + 4, { size: 11, color: C.faint });
      if (arm === 'free') {
        const ang = (prev + (v - prev) * t) * OMEGA, hx = dx + Math.sin(ang) * dr, hy = dy - Math.cos(ang) * dr;
        ctx.strokeStyle = C.unread; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.setLineDash([2, 3]); ctx.lineWidth = 1; ctx.strokeStyle = hex(C.unread, 0.6); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(sx, hy); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.unread; ctx.beginPath(); ctx.arc(sx, hy, 4, 0, 2 * Math.PI); ctx.fill();
      } else {
        ctx.fillStyle = C.copied; ctx.beginPath(); ctx.arc(sx, dy, 4, 0, 2 * Math.PI); ctx.fill();
        text(ctx, 'no hand', dx, dy + dr * 0.5, { size: 11, color: C.soft, align: 'center', mono: true });
      }
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(dx, dy, 3, 0, 2 * Math.PI); ctx.fill();
      text(ctx, 'the beat', dx, dy + dr + 20, { size: 11, color: C.faint, align: 'center', mono: true });
      // The last visits: the chance that A finds its charge changed, in both arms.
      const top = ay + size * 1.55 + (narrow ? 34 : 30), bottom = h - 30, left = 40, right = w - 16, span = narrow ? 13 : 25;
      const first = Math.max(0, v - span + 1);
      const x = (k) => left + ((k - first) / (span - 1)) * (right - left);
      const y = (r) => bottom - r * (bottom - top);
      for (const r of [0, 0.5, 1]) {
        ctx.strokeStyle = r === 0 ? C.axis : C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, y(r) + 0.5); ctx.lineTo(right, y(r) + 0.5); ctx.stroke();
        text(ctx, r === 0.5 ? '½' : String(r), left - 8, y(r) + 4, { size: 11, color: C.faint, align: 'right' });
      }
      ctx.strokeStyle = hex(C.unread, 0.45); ctx.lineWidth = 2; ctx.beginPath();
      for (let k = first; k <= v; k++) { const fn = k === v ? p : rate(k, 'free'); k === first ? ctx.moveTo(x(k), y(fn)) : ctx.lineTo(x(k), y(fn)); }
      ctx.stroke();
      for (let k = first; k <= v; k++) {
        const b = rate(k, 'copy'), f = rate(k, 'free');
        ctx.fillStyle = C.copied; ctx.fillRect(x(k) - 4, y(b) - 4, 8, 8);
        ctx.strokeStyle = C.bg; ctx.lineWidth = 2; ctx.fillStyle = C.unread;
        ctx.beginPath(); ctx.arc(x(k), y(f), 4.5, 0, 2 * Math.PI); ctx.stroke(); ctx.fill();
        if (k % 4 === 0) text(ctx, visitLabel(k), x(k), bottom + 17, { size: 11, color: C.faint, align: 'center' });
      }
      text(ctx, 'visit', left - 8, bottom + 17, { size: 11, color: C.faint, align: 'right' });
      const ly = top - 14;
      ctx.fillStyle = C.unread; ctx.beginPath(); ctx.arc(left + 4, ly - 4, 4.5, 0, 2 * Math.PI); ctx.fill();
      text(ctx, 'left unread', left + 14, ly, { size: 12 });
      ctx.fillStyle = C.copied; ctx.fillRect(left + 100, ly - 8, 8, 8);
      text(ctx, narrow ? 'copied once' : 'copied once after visit 1', left + 114, ly, { size: 12 });
      if (!narrow) text(ctx, 'A finds its charge changed', right, ly, { size: 11, color: C.faint, align: 'right', mono: true });
    },
  });

  // The 352 archived pairs: one dot per pair, at the simulated rate, by charge difference and visit.
  const groups = [1, 3, 4].map((q) => ({ q, rows: data.rows.filter((r) => Math.abs(r[2] - r[3]) === q) }));
  let marks = [];
  function drawBank() {
    const { ctx, w, h } = bankView; if (!w) return;
    ctx.clearRect(0, 0, w, h);
    marks = [];
    const narrow = w < 600, left = 40, right = w - 12, top = narrow ? 76 : 70, bottom = h - (narrow ? 50 : 46), gw = (right - left) / 3;
    const y = (r) => bottom - r * (bottom - top);
    text(ctx, narrow ? '352 archived pairs, simulated' : '352 archived pairs · the simulated rate of each, at the visits simulated', 14, 22, { size: 12, color: C.faint, mono: true });
    for (const r of [0, 0.5, 1]) {
      ctx.strokeStyle = r === 0 ? C.axis : C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, y(r) + 0.5); ctx.lineTo(right, y(r) + 0.5); ctx.stroke();
      text(ctx, r === 0.5 ? '½' : String(r), left - 8, y(r) + 4, { size: 11, color: C.faint, align: 'right' });
    }
    groups.forEach((g, gi) => {
      const gx = left + gi * gw, cw = (gw - 14) / COLS.length;
      if (gi) { ctx.strokeStyle = C.axis; ctx.beginPath(); ctx.moveTo(gx + 0.5, top - 30); ctx.lineTo(gx + 0.5, bottom + 4); ctx.stroke(); }
      text(ctx, `${['⅓', '1', '1⅓'][gi]} apart`, gx + gw / 2, top - 30, { size: 12, color: C.ink, align: 'center', weight: 600 });
      text(ctx, `${g.rows.length} pairs`, gx + gw / 2, top - 14, { size: 11, color: C.faint, align: 'center' });
      COLS.forEach(([label, col], ci) => {
        const cx = gx + 7 + ci * cw, copied = ci === 4, colour = copied ? C.copied : C.unread;
        g.rows.forEach((r, k) => {
          const px = cx + 3 + (((k * 7919) % 97) / 97) * (cw - 6), py = y(r[col]);
          ctx.fillStyle = hex(colour, 0.6); ctx.beginPath(); ctx.arc(px, py, narrow ? 1.6 : 2.1, 0, 2 * Math.PI); ctx.fill();
          marks.push({ x: px, y: py, r, value: r[col], label, copied, q: g.q });
        });
        text(ctx, label, cx + cw / 2, bottom + 16, { size: narrow ? 9 : 11, color: copied ? C.copied : C.faint, align: 'center' });
      });
    });
    text(ctx, narrow ? 'visit · violet: copied once' : 'visit · violet column: the same pairs with the order copied once after visit 1', left, bottom + 36, { size: 11, color: C.faint });
  }
  bankCanvas.addEventListener('pointermove', (e) => {
    const r = bankCanvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, d = 24;
    for (const m of marks) { const dd = Math.hypot(m.x - x, m.y - y); if (dd < d) { d = dd; best = m; } }
    if (!best) { tip.hidden = true; return; }
    const [home, partner, a, b] = best.r, name = (c) => (c === -3 ? '−1' : c === 0 ? '0' : '+⅓'), visit = Number(best.label);
    const proved = best.copied ? swappedAfterCopy(best.q, visit) : swapped(best.q, visit);
    tip.textContent = `Visit ${best.label}${best.copied ? ', order copied once' : ', left unread'} · simulated ${pct(best.value, 4)} · proved ${pct(proved, 4)} · homes ${home} and ${partner} · charges ${name(a)} and ${name(b)}`;
    tip.hidden = false; tip.style.left = Math.max(8, Math.min(r.width - 268, x + 12)) + 'px'; tip.style.top = (bankCanvas.offsetTop + y + 12) + 'px';
  });
  bankCanvas.addEventListener('pointerleave', () => { tip.hidden = true; });

  armButtons.forEach((b) => b.addEventListener('click', () => {
    arm = b.dataset.arm; armButtons.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); scene.draw(); paint();
  }));
  section.querySelector('#beat-257').addEventListener('click', () => { late = 257 - n; paint(); scene.draw(); wake(); });
  section.querySelector('#beat-far').addEventListener('click', () => { late = 1e10 - n; paint(); scene.draw(); wake(); });
  section.querySelector('#beat-start').addEventListener('click', () => { late = 0; n = 0; clock = 0; paint(); scene.draw(); wake(); });
  if (!motion.on) n = 12;
  paint(); pairView.fit(); bankView.fit();
  return scene;
}
