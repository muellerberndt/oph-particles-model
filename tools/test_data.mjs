// The pictures against the exported readings: node tools/test_data.mjs
// The nine cells, the patch of step 3, the counts of step 6 and the sphere of step 1.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });   // the scenes' modules expect a browser
const law = await import('../web/js/law.js');
const { readings, threePairs, means } = await import('../web/js/nine.js');
const { patch, balanced } = await import('../web/js/ring.js');
const { place } = await import('../web/js/inside.js');
const { seeded } = await import('../web/js/kit.js');
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const close = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} against ${b}`);

// Step 5: the readings of the nine cells. Their chances sum to one; the charge by shell and the chance of two
// positives at each of three distances are those of the receipts.
const nine = read('../web/data/nine.json');
for (const [arm, total, shell, chance] of [
  ['N', 0, [0.008564, -0.239672, -0.299705, 0.149821, 0.380992], 0.0506],
  ['P', 1, [0.152114, 0.173607, -0.03306, 0.253451, 0.453888], 0.0790],
]) {
  const list = readings(nine, arm), m = means(list);
  close(list.reduce((s, r) => s + r.p, 0), 1, 1e-6, `${arm} chances`);
  const got = [m[4], m[3] + m[5], m[2] + m[6], m[1] + m[7], m[0] + m[8]];
  got.forEach((v, k) => close(v, shell[k], 2e-6, `${arm} shell ${k}`));
  shell.forEach((v, k) => close(v, nine[arm].shell[k], 1e-12, `${arm} exported shell ${k}`));
  close(m.reduce((s, v) => s + v, 0), total, 2e-6, `${arm} total charge`);
  const pairs = list.reduce((s, r) => s + (threePairs(r.labels) ? r.p : 0), 0);
  close(pairs, nine[arm].three_pairs, 2e-6, `${arm} two positives at three distances`);
  close(pairs, chance, 5e-5, `${arm} published chance`);
}

// Step 3: the patch. Every inner seam is shared by two cells; the balanced start gives each cell an outward sum
// equal to its charge; random writes by the law keep the totals, and every ring reads the charge inside.
for (const side of [2, 3, 4]) {
  const P = patch(side), n = P.tris.length, random = seeded(20261217 + side);
  assert.equal(n, 6 * side * side, `cells on a patch of side ${side}`);
  for (let i = 0; i < n; i++) for (let s = 0; s < 3; s++) {
    const j = P.peer[i][s];
    if (j >= 0) { assert.equal(P.peer[j][P.back[i][s]], i); assert.equal(P.back[j][P.back[i][s]], s); }
  }
  const label = Uint8Array.from({ length: n }, () => Math.floor(random() * 7)), flux = balanced(P, label);
  for (let i = 0; i < n; i++) assert.equal(flux[i].reduce((a, b) => a + b, 0), law.CHARGE[label[i]], `balanced cell ${i}`);
  const sum = (t) => label.reduce((s, x) => s + t[x], 0), before = [law.LOAD, law.CHARGE, law.COLOUR, law.WEAK].map(sum);
  const contacts = [];
  for (let i = 0; i < n; i++) for (let s = 0; s < 3; s++) if (P.peer[i][s] > i) contacts.push([i, s]);
  for (let k = 0; k < 20000; k++) {
    const [i, s] = contacts[Math.floor(random() * contacts.length)], j = P.peer[i][s], t = P.back[i][s];
    const o = law.draw(label[i], label[j], flux[i][s], random);
    label[i] = o.left; label[j] = o.right; flux[i][s] = o.seam; flux[j][t] = -o.seam;
    assert.equal(flux[i].reduce((a, b) => a + b, 0) - law.CHARGE[label[i]] + (flux[j].reduce((a, b) => a + b, 0) - law.CHARGE[label[j]]), 0);
  }
  assert.deepEqual([law.LOAD, law.CHARGE, law.COLOUR, law.WEAK].map(sum), before, 'totals after the writes');
  for (let r = 0; r < 200; r++) {
    const cx = (random() * 2 - 1) * side, cy = (random() * 2 - 1) * side, rad = 0.5 + random() * side;
    const inside = new Set(P.centre.map((c, i) => [Math.hypot(c[0] - cx, c[1] - cy), i]).filter(([d]) => d < rad).map(([, i]) => i));
    let rim = 0, q = 0;
    for (const i of inside) { q += law.CHARGE[label[i]]; for (let s = 0; s < 3; s++) if (!inside.has(P.peer[i][s])) rim += flux[i][s]; }
    assert.equal(rim, q, 'ring reads the charge inside');
  }
}

// Step 6: the counts. The count of every observer to the pair is the exported one; no sample home lies beyond the
// observer's last count.
const inside = read('../web/data/inside.json');
for (const p of inside.pair) inside.observers.forEach((o, k) => assert.equal(place(p.lift, o.lift).count, p.counts[k], `pair ${p.home} for observer ${k}`));
assert.equal(place(inside.pair[0].lift, inside.observers[0].lift).count, 9154);
for (const o of inside.observers) {
  assert.equal(place(o.lift, o.lift).count, 0);
  for (const h of inside.homes) assert.ok(place(h.slice(2, 6), o.lift).count <= o.stop, 'home within the last count');
}

// Step 1: the sphere. Every cell has three neighbours, a neighbour's neighbour across the same seam is the cell, and
// the two cells drawn on the sphere share exactly two corners.
const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-9;
for (const level of [1, 2, 3]) {
  const tri = law.triangles(level), cells = tri.length;
  assert.equal(cells, 20 * 4 ** level, `cells at level ${level}`);
  for (let c = 0; c < cells; c++) for (let s = 0; s < 3; s++) {
    const [d, t] = law.across(level, c, s);
    assert.notEqual(d, c);
    assert.deepEqual(law.across(level, d, t), [c, s], `seam ${c}:${s} at level ${level}`);
    assert.equal(tri[c].filter((a) => tri[d].some((b) => same(a, b))).length, 2, `shared corners ${c}:${s}`);
  }
}
console.log('data tests pass: nine cells, patch and rings, counts, sphere seams');
