// Step 3: a patch of cells with three neighbours each. Contacts write by the law's rule in any order, again and again.
// Every seam keeps the charge that crossed it. The outward readings around any ring add up to the charge inside.
import { draw as drawArm, CHARGE } from './law.js';
import { C, surface, register, motion, card, text, hex, ease, thirds, seeded, round } from './kit.js';

// Triangles of a flat grid inside a hexagon of n sides; every triangle has three neighbours or the exterior.
export function patch(n) {
  const h = Math.sqrt(3) / 2, key = (a, b) => (a < b ? a + ',' + b : b + ',' + a);
  const vid = new Map(), verts = [];
  const vert = (q, r) => { const k = q + ',' + r; if (!vid.has(k)) { vid.set(k, verts.length); verts.push([q + r / 2, r * h]); } return vid.get(k); };
  const inside = (q, r) => Math.abs(q) <= n && Math.abs(r) <= n && Math.abs(q + r) <= n;
  const tris = [];
  for (let q = -n; q <= n; q++) for (let r = -n; r <= n; r++) {
    if (inside(q, r) && inside(q + 1, r) && inside(q, r + 1)) tris.push([vert(q, r), vert(q + 1, r), vert(q, r + 1)]);
    if (inside(q + 1, r) && inside(q + 1, r + 1) && inside(q, r + 1)) tris.push([vert(q + 1, r), vert(q + 1, r + 1), vert(q, r + 1)]);
  }
  const edges = new Map();
  tris.forEach((t, i) => t.forEach((v, s) => { const k = key(v, t[(s + 1) % 3]); (edges.get(k) || edges.set(k, []).get(k)).push([i, s]); }));
  const peer = tris.map(() => [-1, -1, -1]), back = tris.map(() => [-1, -1, -1]);
  for (const list of edges.values()) if (list.length === 2) {
    const [[i, s], [j, t]] = list; peer[i][s] = j; back[i][s] = t; peer[j][t] = i; back[j][t] = s;
  }
  const centre = tris.map((t) => [0, 1].map((d) => (verts[t[0]][d] + verts[t[1]][d] + verts[t[2]][d]) / 3));
  return { verts, tris, peer, back, centre };
}

// Seam readings for which every cell's outward sum equals its charge: each cell sends its charge, and that of the cells
// behind it, one seam closer to the exterior.
export function balanced(P, label) {
  const n = P.tris.length, flux = P.tris.map(() => [0, 0, 0]), parent = new Array(n).fill(null), order = [];
  const seen = new Uint8Array(n), queue = [];
  for (let i = 0; i < n; i++) { const s = P.peer[i].indexOf(-1); if (s >= 0) { parent[i] = s; seen[i] = 1; queue.push(i); } }
  while (queue.length) {
    const i = queue.shift(); order.push(i);
    for (let s = 0; s < 3; s++) { const j = P.peer[i][s]; if (j >= 0 && !seen[j]) { seen[j] = 1; parent[j] = P.back[i][s]; queue.push(j); } }
  }
  const sub = Array.from(label, (x) => CHARGE[x]);
  for (const i of order.reverse()) {
    const s = parent[i], j = P.peer[i][s];
    flux[i][s] = sub[i];
    if (j >= 0) { flux[j][P.back[i][s]] = -sub[i]; sub[j] += sub[i]; }
  }
  return flux;
}

export function mount(section) {
  const canvas = section.querySelector('canvas'), rimOut = section.querySelector('#ring-rim'), inOut = section.querySelector('#ring-in');
  const small = matchMedia('(max-width: 600px)').matches, side = small ? 2 : 3;
  const P = patch(side), random = seeded(20261217), n = P.tris.length;
  const label = Uint8Array.from({ length: n }, () => Math.floor(random() * 7));
  const flux = balanced(P, label), contacts = [];
  for (let i = 0; i < n; i++) for (let s = 0; s < 3; s++) if (P.peer[i][s] > i) contacts.push([i, s]);
  let ring = { x: 0.2, y: 0.3, r: 1.45 }, clock = 0, anim = null;

  function region() { return new Set(P.centre.map((c, i) => [Math.hypot(c[0] - ring.x, c[1] - ring.y), i]).filter(([d]) => d < ring.r).map(([, i]) => i)); }
  function readings() {
    const inside = region(); let rim = 0, q = 0;
    for (const i of inside) { q += CHARGE[label[i]]; for (let s = 0; s < 3; s++) if (!inside.has(P.peer[i][s])) rim += flux[i][s]; }
    return { inside, rim, q };
  }
  function one() {
    const [i, s] = contacts[Math.floor(random() * contacts.length)], j = P.peer[i][s], t = P.back[i][s];
    const a = label[i], b = label[j], o = drawArm(a, b, flux[i][s], random);
    label[i] = o.left; label[j] = o.right; flux[i][s] = o.seam; flux[j][t] = -o.seam;
    anim = { i, j, a, b, crossed: o.left !== a, age: 0 };
  }
  function paint() { const r = readings(); rimOut.textContent = thirds(r.rim); inOut.textContent = thirds(r.q); }

  let geo = null;
  const view = surface(canvas, () => scene.draw());
  const scene = register({
    visible: false,
    frame(dt) {
      clock += dt * 2.2; if (anim) anim.age += dt * 2.2;
      while (clock >= 1) { clock -= 1; one(); }
      paint(); scene.draw();
    },
    draw() {
      const { ctx, w, h } = view; if (!w) return;
      ctx.clearRect(0, 0, w, h);
      const span = 2 * side + 1.1, k = Math.min(w / span, (h - 40) / (span * 0.9)), ox = w / 2, oy = (h - 24) / 2;
      geo = { k, ox, oy };
      const X = ([x, y]) => [ox + x * k, oy - y * k];
      const { inside } = readings();
      for (let i = 0; i < n; i++) {
        const pts = P.tris[i].map((v) => X(P.verts[v]));
        ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); ctx.lineTo(...pts[2]); ctx.closePath();
        ctx.fillStyle = inside.has(i) ? hex(C.unread, 0.10) : hex('#ffffff', 0.02); ctx.fill();
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.stroke();
      }
      // The rim of the ring: every seam that leaves it, with its outward reading.
      const notes = [];
      for (const i of inside) for (let s = 0; s < 3; s++) {
        if (inside.has(P.peer[i][s])) continue;
        const a = X(P.verts[P.tris[i][s]]), b = X(P.verts[P.tris[i][(s + 1) % 3]]), v = flux[i][s];
        ctx.strokeStyle = C.unread; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
        if (v) notes.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, thirds(v)]);
      }
      const size = k * (small ? 0.34 : 0.3);
      for (let i = 0; i < n; i++) {
        if (anim && anim.crossed && anim.age < 1 && (i === anim.i || i === anim.j)) continue;
        card(ctx, label[i], ...X(P.centre[i]), size, label[i] ? 1 : 0.5);
      }
      if (anim && anim.age < 1) {
        const a = X(P.centre[anim.i]), b = X(P.centre[anim.j]), t = ease(anim.age);
        const pa = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], pb = [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t];
        ctx.strokeStyle = hex(C.flash, 1 - anim.age); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
        if (anim.crossed) { card(ctx, label[anim.j], ...pa, size); card(ctx, label[anim.i], ...pb, size); }
      }
      const c = X([ring.x, ring.y]);
      ctx.strokeStyle = hex(C.unread, 0.55); ctx.setLineDash([4, 5]); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(c[0], c[1], ring.r * k, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.unread; ctx.beginPath(); ctx.arc(c[0] + ring.r * k, c[1], 6, 0, 2 * Math.PI); ctx.fill();
      // The notes on the rim, each on its seam.
      for (const [x, y, s] of notes) {
        ctx.font = '600 11px ui-monospace, "SF Mono", Menlo, monospace'; const tw = ctx.measureText(s).width + 8;
        round(ctx, x - tw / 2, y - 8, tw, 16, 5); ctx.fillStyle = 'rgba(7, 11, 18, 0.92)'; ctx.fill();
        ctx.strokeStyle = hex(C.unread, 0.8); ctx.lineWidth = 1; ctx.stroke();
        text(ctx, s, x, y + 0.5, { size: 11, color: C.unreadGlow, align: 'center', base: 'middle', mono: true, weight: 600 });
      }
      text(ctx, small ? 'drag the ring · pull the dot to resize' : 'drag the ring · pull its dot to resize · arrow keys and + − work too', 14, h - 14, { size: 11, color: C.faint, mono: true });
    },
  });

  // Drag the ring, or move it with the arrow keys; + and − change its size.
  let drag = null;
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - geo.ox) / geo.k, -(e.clientY - r.top - geo.oy) / geo.k]; };
  canvas.addEventListener('pointerdown', (e) => {
    if (!geo) return; const [x, y] = at(e), d = Math.hypot(x - ring.x, y - ring.y);
    drag = Math.abs(d - ring.r) < 0.35 && x > ring.x ? 'size' : 'move'; canvas.setPointerCapture(e.pointerId); move(e);
  });
  const move = (e) => {
    if (!drag) return; const [x, y] = at(e);
    if (drag === 'size') ring.r = Math.max(0.6, Math.min(side + 0.2, Math.hypot(x - ring.x, y - ring.y)));
    else { ring.x = Math.max(-side, Math.min(side, x)); ring.y = Math.max(-side * 0.87, Math.min(side * 0.87, y)); }
    paint(); scene.draw();
  };
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', () => { drag = null; });
  canvas.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 0.5], ArrowDown: [0, -0.5] }[e.key];
    if (step) { ring.x = Math.max(-side, Math.min(side, ring.x + step[0])); ring.y = Math.max(-side * 0.87, Math.min(side * 0.87, ring.y + step[1])); }
    else if (e.key === '+' || e.key === '=') ring.r = Math.min(side + 0.2, ring.r + 0.25);
    else if (e.key === '-') ring.r = Math.max(0.6, ring.r - 0.25);
    else return;
    e.preventDefault(); paint(); scene.draw();
  });
  if (!motion.on) for (let k = 0; k < 60; k++) one();
  paint(); view.fit();
  return scene;
}
