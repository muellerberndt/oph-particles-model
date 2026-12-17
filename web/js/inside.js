// Step 6: a sample of the homes that seven level 202 observers share. On the surface they lie where they are stored.
// Read inside out, each home has one count and three coordinates for each observer: news travels one contact per round,
// so the homes that observer 0 has heard of by count T form a ball that grows with T.
import { C, surface, register, wake, motion, text, hex, ease, group, round } from './kit.js';

export function place(lift, anchor) {
  const y = lift.map((v, i) => v - anchor[i]);
  return { count: Math.max(...y.map(Math.abs)), xyz: [y[1] - y[0], y[2] - y[0], y[3] - y[0]] };
}

// A label on a dark pill, so that it stays legible over the points.
function pill(ctx, s, x, y, color, align, w) {
  ctx.font = '12px ui-monospace, "SF Mono", Menlo, monospace'; const tw = ctx.measureText(s).width;
  if (align === 'left' && x + tw + 10 > w) x = w - tw - 10;
  if (align === 'right' && x - tw - 10 < 0) x = tw + 10;
  const x0 = align === 'right' ? x - tw - 8 : x - 4;
  round(ctx, x0, y - 12, tw + 12, 18, 6); ctx.fillStyle = 'rgba(7, 11, 18, 0.88)'; ctx.fill();
  text(ctx, s, align === 'right' ? x - 2 : x + 2, y + 1, { size: 12, color, mono: true, align });
}

export function mount(section, data) {
  const canvas = section.querySelector('canvas'), status = section.querySelector('#inside-status');
  const morph = section.querySelector('#inside-morph'), reach = section.querySelector('#inside-count');
  const buttons = section.querySelectorAll('[data-view]');
  const homes = data.homes.map((r) => ({ s: [r[0], r[1]], lift: r.slice(2, 6), load: r[6] }));
  const pair = data.pair.map((p) => ({ s: p.surface, lift: p.lift }));
  let who = 0, from = 0, swap = 1, m = 0, target = 1, T = data.stop, yaw = -0.5, grow = false;
  const sMax = Math.max(...homes.map((h) => Math.hypot(...h.s)));

  function frameOf(o) {
    const a = data.observers[o].lift, s0 = data.observers[o].surface;
    const list = homes.map((h) => place(h.lift, a)), max = Math.max(...list.map((p) => Math.hypot(...p.xyz)));
    return { a, s0, list, max, stop: data.observers[o].stop, pair: pair.map((p) => place(p.lift, a)), obs: data.observers.map((x) => place(x.lift, a)) };
  }
  const frames = data.observers.map((_, o) => (o === 0 || o === 4 ? frameOf(o) : null));
  const scaleIn = 1 / Math.max(frames[0].max, frames[4].max);

  function paint() {
    const f = frames[who], seen = f.list.filter((p) => p.count <= T).length;
    status.textContent = `${who ? 'Observer B' : 'Observer 0'} · count ${group(Math.round(T))} · ${group(seen)} of ${group(homes.length)} sample homes heard of · the pair at count ${group(f.pair[0].count)}`;
  }

  const view = surface(canvas, () => scene.draw());
  const scene = register({
    visible: false,
    frame(dt) {
      yaw += dt * 0.18;
      if (m !== target) { m += Math.sign(target - m) * dt / 2.2; if (Math.abs(m - target) < 0.01) m = target; morph.value = Math.round(m * 100); }
      if (swap < 1) swap = Math.min(1, swap + dt / 1.6);
      if (grow) { T = Math.min(frames[who].stop, T + dt * frames[who].stop / 7); reach.value = Math.round(T); if (T >= frames[who].stop) grow = false; paint(); }
      scene.draw();
    },
    draw() {
      const { ctx, w, h } = view; if (!w) return;
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.42, cx = w / 2, cy = h / 2 + 10, e = ease(m), tilt = 0.55 * e;
      const cosY = Math.cos(yaw * e), sinY = Math.sin(yaw * e), cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      const A = frames[from], B = frames[who], t = ease(swap);
      const proj = (sx, sy, xyz) => {
        const p = [
          (1 - e) * (sx / sMax) + e * xyz[0] * scaleIn,
          (1 - e) * (sy / sMax) + e * xyz[2] * scaleIn,
          e * xyz[1] * scaleIn,
        ];
        const x1 = cosY * p[0] + sinY * p[2], z1 = -sinY * p[0] + cosY * p[2], y1 = cosT * p[1] - sinT * z1, z2 = sinT * p[1] + cosT * z1;
        const k = 1 / (1 - 0.25 * z2);
        return [cx + R * x1 * k, cy - R * y1 * k, z2];
      };
      const sOf = (s, f) => [s[0] - f.s0[0], s[1] - f.s0[1]];
      const at = (i, list, s) => {
        const pa = A[list][i], pb = B[list][i], xyz = pa.xyz.map((v, k) => v + (pb.xyz[k] - v) * t);
        const sa = sOf(s, A), sb = sOf(s, B);
        return proj(sa[0] + (sb[0] - sa[0]) * t, sa[1] + (sb[1] - sa[1]) * t, xyz);
      };
      const stop = B.stop;
      // Three faint axes through the observer once the view is inside out, a quarter of the drawn span long.
      if (e > 0.5) {
        const L = 0.25 / scaleIn;
        ctx.lineWidth = 1; ctx.strokeStyle = hex(C.soft, 0.28 * (e - 0.5) * 2);
        for (const d of [[L, 0, 0], [0, L, 0], [0, 0, L]]) {
          const a = proj(0, 0, d), b = proj(0, 0, d.map((v) => -v));
          ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.stroke(); ctx.setLineDash([]);
        }
      }
      // Homes heard of by count T, coloured by their count: nearer is brighter.
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < homes.length; i++) {
        const c = B.list[i].count; if (c > T) continue;
        const [x, y, z] = at(i, 'list', homes[i].s), f = c / stop, front = T - c < stop * 0.04 && T < stop;
        ctx.fillStyle = front ? C.flash : hex(f < 0.5 ? C.unreadGlow : C.unread, 0.35 + 0.5 * (1 - f) * (0.6 + 0.4 * (z + 1) / 2));
        const r = front ? 2.6 : 2.1; ctx.fillRect(x - r / 2, y - r / 2, r, r);
      }
      ctx.globalCompositeOperation = 'source-over';
      // The seven observers and the pair of step 4.
      data.observers.forEach((o, k) => {
        const p = proj(...sOf(o.surface, B), B.obs[k].xyz);
        const mine = k === who; ctx.fillStyle = mine ? C.ink : hex(C.ink, 0.6);
        ctx.beginPath(); ctx.moveTo(p[0], p[1] - 5); ctx.lineTo(p[0] + 5, p[1]); ctx.lineTo(p[0], p[1] + 5); ctx.lineTo(p[0] - 5, p[1]); ctx.closePath(); ctx.fill();
        if (mine) pill(ctx, who ? 'observer B' : 'observer 0', p[0] - 12, p[1] - 18, C.ink, 'right', w);
      });
      if (B.pair[0].count <= T) {
        const p = at(0, 'pair', pair[0].s);
        ctx.strokeStyle = C.flash; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, 2 * Math.PI); ctx.stroke();
        pill(ctx, w < 560 ? `the pair · count ${group(B.pair[0].count)}` : `the pair of step 4 · count ${group(B.pair[0].count)}`, p[0] + 12, p[1] + 20, C.flash, 'left', w);
      }
      const label = e < 0.5 ? (w < 560 ? 'the surface: the stored records' : 'the surface: where the records are stored') : (w < 560 ? 'inside out: count and coordinates' : 'inside out: one count and three coordinates per home');
      text(ctx, label, 14, 22, { size: 12, color: C.faint, mono: true });
    },
  });
  morph.addEventListener('input', () => { m = target = morph.value / 100; scene.draw(); });
  reach.max = String(frames[0].stop); reach.value = String(T);
  reach.addEventListener('input', () => { T = Number(reach.value); grow = false; paint(); scene.draw(); });
  section.querySelector('#inside-grow').addEventListener('click', () => { T = 0; grow = true; target = 1; wake(); });
  buttons.forEach((b) => b.addEventListener('click', () => {
    const next = Number(b.dataset.view); if (next === who) return;
    from = who; who = next; swap = motion.on ? 0 : 1; T = Math.min(T, frames[who].stop); reach.max = String(frames[who].stop);
    buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); paint(); scene.draw(); wake();
  }));
  scene.enter = () => { if (motion.on && m === 0) target = 1; };
  if (!motion.on) { m = target = 1; morph.value = 100; }
  else target = 0;
  paint(); view.fit();
  return scene;
}
