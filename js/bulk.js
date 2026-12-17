// From a defect to a particle, 2b · Shared reconstruction. Observers P (observer 0 of the level 202 records) and Q
// (observer B of step 6) each turn the homes they have heard of into one count and three coordinates. The coordinates
// that occur up to count T fill a ball of the count measure around the observer, ρ(v) ≤ T with
// ρ(v) = ½(max(0, v₁, v₂, v₃) − min(0, v₁, v₂, v₃)). Each ball grows with its observer's own count.
// P's count alone allows the pair anywhere in P's ball at that count. Once P and Q both hold their records of it, the
// reconstruction they share puts it at one place.
import { C, surface, register, wake, motion, text, hex, ease, group, round } from './kit.js';
import { place } from './inside.js';

// The chart has no ruler, so any linear frame of the three relative coordinates is as good as another. The picture uses
// the symmetric one: the code y, taken relative to an observer, is projected along (1, 1, 1, 1) by u = H y with the
// orthonormal rows of H below. There the ball of the count measure, the shadow of the cube |y_i| ≤ T, is a regular
// solid with twelve faces: fourteen corners, one per proper nonempty subset S of {0, 1, 2, 3} (y_i = +1 in S, −1
// outside), and an edge between S and S with one more member.
const H = [[1, -1, 1, -1], [1, 1, -1, -1], [1, -1, -1, 1]].map((r) => r.map((x) => x / 2));
export const frame = (y) => H.map((r) => r.reduce((s, x, i) => s + x * y[i], 0));
const SUBSETS = [];
for (let m = 1; m < 15; m++) SUBSETS.push(m);
export const CORNERS = SUBSETS.map((m) => frame([0, 1, 2, 3].map((i) => ((m >> i) & 1 ? 1 : -1))));
export const EDGES = [];
SUBSETS.forEach((a, i) => SUBSETS.forEach((b, j) => { if ((a & b) === a && a !== b && [1, 2, 4, 8].includes(a ^ b)) EDGES.push([i, j]); }));
export const rho = (v) => (Math.max(0, ...v) - Math.min(0, ...v)) / 2;

function pill(ctx, s, x, y, color, w) {
  ctx.font = '12px ui-monospace, "SF Mono", Menlo, monospace'; const tw = ctx.measureText(s).width;
  x = Math.max(8, Math.min(w - tw - 16, x));
  round(ctx, x - 6, y - 13, tw + 12, 19, 6); ctx.fillStyle = 'rgba(7, 11, 18, 0.9)'; ctx.fill();
  text(ctx, s, x, y + 1, { size: 12, color, mono: true });
}

export function mount(section, data) {
  const canvas = section.querySelector('canvas'), status = section.querySelector('#bulk-status');
  const sliders = { P: section.querySelector('#bulk-p'), Q: section.querySelector('#bulk-q') };
  const views = section.querySelectorAll('[data-from]');
  const OBS = { P: data.observers[0], Q: data.observers[4] };
  const pairLift = data.pair[0].lift, need = { P: data.pair[0].counts[0], Q: data.pair[0].counts[4] };
  const rel = (l) => frame(l.map((x, i) => x - OBS.P.lift[i]));
  const homes = data.homes.map((r) => { const l = r.slice(2, 6); return { v: rel(l), P: place(l, OBS.P.lift).count, Q: place(l, OBS.Q.lift).count }; });
  const at = { P: [0, 0, 0], Q: rel(OBS.Q.lift) }, pairV = rel(pairLift);
  const T = { P: 0, Q: 0 }, stop = { P: OBS.P.stop, Q: OBS.Q.stop };
  let from = 'P', was = 'P', shift = 1, yaw = 0.7, play = null, shared = 0;
  const scale = 1 / (2 * stop.P * 1.02);

  const held = () => ({ P: T.P >= need.P, Q: T.Q >= need.Q });
  function paint() {
    const both = homes.filter((h) => h.P <= T.P && h.Q <= T.Q).length, k = held();
    const pairText = k.P && k.Q ? 'the pair: one place, a fact P and Q share'
      : k.P ? "the pair: P's count alone, anywhere in P's ball at 9,154"
        : k.Q ? "the pair: Q's count alone, anywhere in Q's ball at 6,936" : 'the pair: heard of by neither';
    status.textContent = `P's count ${group(Math.round(T.P))} · Q's count ${group(Math.round(T.Q))} · ${group(both)} of ${group(homes.length)} sample homes held by both · ${pairText}`;
    sliders.P.value = String(Math.round(T.P)); sliders.Q.value = String(Math.round(T.Q));
  }

  const view = surface(canvas, () => scene.draw());
  const scene = register({
    visible: false,
    frame(dt) {
      yaw += dt * 0.14;
      if (shift < 1) shift = Math.min(1, shift + dt / 1.4);
      if (play) {
        const o = play[0]; T[o] = Math.min(stop[o], T[o] + (dt * stop[o]) / 6);
        if (T[o] >= stop[o]) { play.shift(); if (!play.length) play = null; }
        paint();
      }
      const k = held(), goal = k.P && k.Q ? 1 : 0;
      shared += Math.sign(goal - shared) * Math.min(Math.abs(goal - shared), dt / 0.9);
      scene.draw();
    },
    draw() {
      const { ctx, w, h } = view; if (!w) return;
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.46, cx = w / 2, cy = h / 2 + 12, tilt = 0.5;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw), cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      const centre = at[was].map((v, i) => v + (at[from][i] - v) * ease(shift));
      const proj = (v) => {
        const p = [(v[0] - centre[0]) * scale, (v[2] - centre[2]) * scale, (v[1] - centre[1]) * scale];
        const x1 = cosY * p[0] + sinY * p[2], z1 = -sinY * p[0] + cosY * p[2], y1 = cosT * p[1] - sinT * z1, z2 = sinT * p[1] + cosT * z1;
        const k = 1 / (1 - 0.22 * z2);
        return [cx + R * x1 * k, cy - R * y1 * k, z2];
      };
      const ball = (o, t, color, alpha, width, dash) => {
        if (t <= 0) return;
        const pts = CORNERS.map((c) => proj(c.map((x, i) => at[o][i] + x * t)));
        ctx.strokeStyle = hex(color, alpha); ctx.lineWidth = width; ctx.setLineDash(dash || []);
        ctx.beginPath(); for (const [a, b] of EDGES) { ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); } ctx.stroke();
        ctx.setLineDash([]);
      };
      // Nested balls: shells every 2,000 counts of each observer's own clock, and the ball at its count.
      for (const [o, col] of [['P', C.unread], ['Q', C.copied]]) {
        for (let s = 2000; s < T[o]; s += 2000) ball(o, s, col, 0.12, 1);
        ball(o, T[o], col, 0.6, 1.3);
      }
      // Homes heard of: by P only, by Q only, by both. Plain painting keeps a dense stretch in its own colour.
      for (const hm of homes) {
        const p = hm.P <= T.P, q = hm.Q <= T.Q; if (!p && !q) continue;
        const [x, y, z] = proj(hm.v), depth = 0.55 + 0.45 * (z + 1) / 2;
        ctx.fillStyle = p && q ? hex(C.ink, 0.5 * depth) : p ? hex(C.unreadGlow, 0.55 * depth) : hex(C.copied, 0.7 * depth);
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
      // The two observers, each at the centre of its own balls.
      for (const o of ['P', 'Q']) {
        const [x, y] = proj(at[o]), col = o === 'P' ? C.unreadGlow : C.copied;
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 6, y); ctx.closePath(); ctx.fill();
        text(ctx, o, o === 'P' ? x - 18 : x + 10, y + 4, { size: 13, color: col, weight: 700 });
      }
      // The pair: a spread over the ball of the one observer that holds a record, one place once both do.
      const k = held(), p = proj(pairV);
      if ((k.P || k.Q) && shared < 1) {
        const o = k.P ? 'P' : 'Q';
        ball(o, need[o], C.flash, 0.75 * (1 - shared), 1.4, [3, 4]);
        const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], R * 0.55 * (1 - shared) + 6);
        g.addColorStop(0, hex(C.flash, 0.22)); g.addColorStop(1, hex(C.flash, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], R * 0.55 * (1 - shared) + 6, 0, 2 * Math.PI); ctx.fill();
        if (shared < 0.3) pill(ctx, w < 560 ? `${o}'s count alone: somewhere in here` : `${o}'s count ${group(need[o])} alone: the pair is somewhere in this ball`, 14, h - 18, C.flash, w);
      }
      if (shared > 0) {
        ctx.globalAlpha = shared;
        ctx.strokeStyle = C.flash; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, 2 * Math.PI); ctx.stroke();
        ctx.fillStyle = C.flash; ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 2 * Math.PI); ctx.fill();
        pill(ctx, w < 560 ? 'the pair: one shared place' : `the pair: one place · count ${group(need.P)} for P, ${group(need.Q)} for Q`, p[0] + 14, p[1] + 22, C.flash, w);
        ctx.globalAlpha = 1;
      }
      text(ctx, w < 560 ? '2b · the shared reconstruction' : `2b · the shared reconstruction, seen from ${from}`, 14, 22, { size: 12, color: C.faint, mono: true });
      // Key to the sample homes.
      let kx = 14;
      for (const [s, col] of [['heard by P', C.unreadGlow], ['by Q', C.copied], ['by both', C.ink]]) {
        ctx.fillStyle = col; ctx.fillRect(kx, 37, 6, 6);
        text(ctx, s, kx + 11, 44, { size: 11, color: C.faint, mono: true });
        ctx.font = '11px ui-monospace, "SF Mono", Menlo, monospace'; kx += 11 + ctx.measureText(s).width + 14;
      }
    },
  });

  for (const o of ['P', 'Q']) {
    sliders[o].max = String(stop[o]);
    sliders[o].addEventListener('input', () => { T[o] = Number(sliders[o].value); play = null; paint(); scene.draw(); wake(); });
  }
  section.querySelector('#bulk-grow').addEventListener('click', () => { T.P = 0; T.Q = 0; shared = 0; play = ['P', 'Q']; paint(); wake(); });
  views.forEach((b) => b.addEventListener('click', () => {
    const next = b.dataset.from; if (next === from) return;
    was = from; from = next; shift = motion.on ? 0 : 1; views.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); paint(); scene.draw(); wake();
  }));
  scene.enter = () => { if (motion.on && !play && T.P === 0 && T.Q === 0) { play = ['P', 'Q']; wake(); } };
  if (!motion.on) { T.P = stop.P; T.Q = stop.Q; shared = 1; }
  paint(); view.fit();
  return scene;
}
