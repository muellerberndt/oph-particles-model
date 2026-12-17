// The browser port of the law against the Python law: node tools/test_law.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import * as law from '../web/js/law.js';

const want = JSON.parse(readFileSync(new URL('fixtures/law.json', import.meta.url)));
const pairs = JSON.parse(readFileSync(new URL('../web/data/pairs.json', import.meta.url)));
const hash = (x) => createHash('sha256').update(new Uint8Array(x.buffer, x.byteOffset, x.byteLength)).digest('hex');

assert.equal(Buffer.from(law.sha256(new TextEncoder().encode('abc'))).toString('hex'), createHash('sha256').update('abc').digest('hex'));

// Every write: 49 pairs of stocks at 13 seam readings.
assert.equal(want.writes.length, 49 * 13);
for (const [a, b, e, arms] of want.writes) {
  const got = law.write(a, b, e).map((t) => [t.left, t.right, t.seam, t.coin, Number(t.amplitude.toFixed(12))]);
  assert.deepEqual(got.sort(), arms.sort(), `write ${a} ${b} ${e}`);
  assert.ok(Math.abs(law.write(a, b, e).reduce((s, t) => s + t.amplitude ** 2, 0) - 1) < 1e-12);
}

// One pass from the recorded start: the same spheres, stocks, coins and seam readings in every cell.
for (const [level, w] of Object.entries(want.levels)) {
  const p = law.prepare(Number(level)), { end, log } = law.pass(p), n = p.cells;
  const blank = (k) => new Uint8Array(k).fill(255), coin = blank(3 * n), incoming = blank(3 * n), outgoing = blank(3 * n), seams = new Int8Array(3 * n).fill(-128), kept = new Uint8Array(3 * n);
  for (const x of log) {
    const u = 3 * x.i + x.s, v = 3 * x.j + x.t;
    kept[u] = kept[v] = 1; incoming[u] = x.a; incoming[v] = x.b; outgoing[u] = x.left; outgoing[v] = x.right; seams[u] = x.seam; seams[v] = -x.seam;
    if (x.coin !== null) { coin[u] = x.coin; coin[v] = x.kind === 2 ? x.coin : 1 - x.coin; }
  }
  const got = { cells: n, neighbours: hash(p.peer), reverse: hash(p.back), enrolled: hash(kept), start: hash(p.start), end: hash(end),
    incoming: hash(incoming), outgoing: hash(outgoing), coin: hash(coin), seams: hash(seams),
    charge_change: hash(Int8Array.from(end, (x, i) => law.CHARGE[x] - law.CHARGE[p.start[i]])), contacts: log.length,
    equal_strict_odd: [0, 2, 1].map((k) => log.filter((x) => x.kind === k).length),
    exchanges: log.filter((x) => x.kind === 1 && x.left !== x.a).length,
    strict_left: log.filter((x) => Math.abs(law.LOAD[end[x.i]] - law.LOAD[end[x.j]]) === 2).length };
  assert.deepEqual(got, w, `level ${level}`);
  console.log(`level ${level}: ${n} cells, ${log.length} contacts, all stocks, coins and seams equal`);
}

// Two neighbours left unread, against the law's own release for 260 visits.
for (const [q, rates] of Object.entries(want.free)) rates.forEach((p, n) => assert.ok(Math.abs(law.swapped(Number(q), n) - p) < 1e-10, `q ${q} visit ${n}`));

// The 352 pairs: every simulated rate stays within 0.0000002 of the formula.
let worst = 0;
for (const [, , a, b, r1, r2, r103, r257, copied] of pairs.rows) {
  const q = Math.abs(a - b);
  for (const [n, r] of [[1, r1], [2, r2], [103, r103], [257, r257]]) worst = Math.max(worst, Math.abs(law.swapped(q, n) - r));
  worst = Math.max(worst, Math.abs(law.swappedAfterCopy(q, 257) - copied));
}
assert.equal(pairs.rows.length, 352);
assert.ok(worst < 2e-7, String(worst));
console.log(`352 pairs, five rates each: largest distance ${worst.toExponential(1)}`);

// Any start, any order, any coin: the three totals of the paper never change, and the rim reads the charge inside.
let state = 1; const random = () => (state = state * 48271 % 2147483647) / 2147483647;
for (let trial = 0; trial < 40; trial++) {
  const p = law.prepare(1, 1000 + trial), label = Uint8Array.from(p.start), flux = new Int32Array(3 * p.cells), q0 = Array.from(label, (x) => law.CHARGE[x]);
  const sum = (t) => label.reduce((s, x) => s + t[x], 0), before = [law.COLOUR, law.WEAK, law.CHARGE].map(sum);
  for (let k = 0; k < 4000; k++) {
    const i = Math.floor(random() * p.cells), s = Math.floor(random() * 3), j = p.peer[3 * i + s], t = p.back[3 * i + s];
    const o = law.draw(label[i], label[j], flux[3 * i + s], random);
    label[i] = o.left; label[j] = o.right; flux[3 * i + s] = o.seam; flux[3 * j + t] = -o.seam;
  }
  assert.deepEqual([law.COLOUR, law.WEAK, law.CHARGE].map(sum), before);
  const inside = new Set([0]); while (inside.size < 12) for (const i of [...inside]) for (let s = 0; s < 3; s++) if (inside.size < 12) inside.add(p.peer[3 * i + s]);
  let rim = 0, change = 0;
  for (const i of inside) { change += law.CHARGE[label[i]] - q0[i]; for (let s = 0; s < 3; s++) if (!inside.has(p.peer[3 * i + s])) rim += flux[3 * i + s]; }
  assert.equal(rim, change);
}
console.log('40 starts, 4,000 writes each: totals unchanged, rim equals the change inside');
