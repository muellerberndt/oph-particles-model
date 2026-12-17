// The reciprocal seam law in the browser: the write of one contact, one pass over a complete sphere and the free
// evolution of one contact. A port of the specification
// github.com/FloatingPragma/observer-patch-holography/blob/main/model/candidate_laws/reciprocal_seam_v5/SPEC.md
// tools/test_law.mjs compares it with the Python law, bit for bit, on four recorded spheres.

// Labels 0 to 6: empty, three colours, upper and lower of the weak doublet, double.
export const LOAD = [0, 1, 1, 1, 1, 1, 2];
export const CHARGE = [0, 1, 1, 1, 0, -3, -3];          // in thirds
export const COLOUR = [0, 1, 1, 1, 0, 0, 0];
export const WEAK = [0, 0, 0, 0, 1, 1, 2];

// All outcomes of one contact: the labels left and right, the seam reading in thirds and the amplitude.
export function write(a, b, field = 0) {
  const d = LOAD[a] - LOAD[b];
  const arm = (left, right, coin, amplitude) => ({ left, right, coin, amplitude, seam: field + CHARGE[left] - CHARGE[a] });
  if (!d) return [arm(a, b, null, 1)];
  if (Math.abs(d) === 2) return [0, 1].flatMap((c) => [arm(4, 5, c, 0.5), arm(5, 4, c, -0.5)]);
  return [0, 1].map((c) => (c === 1) === (d > 0) ? arm(a, b, c, Math.SQRT1_2) : arm(b, a, c, Math.SQRT1_2));
}
// One outcome drawn with the squared amplitudes.
export function draw(a, b, field, random = Math.random) {
  const arms = write(a, b, field);
  return arms[Math.floor(random() * arms.length)];
}

// ---------------------------------------------------------------- the sphere of cells
const ROOTS = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
const phi = (1 + Math.sqrt(5)) / 2, unit = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
const CORNERS = [[-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0], [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
  [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]].map(unit);
const ACROSS = (() => {
  const at = new Map();
  ROOTS.forEach((f, i) => f.forEach((v, s) => at.set(v + '/' + f[(s + 1) % 3], [i, s])));
  return ROOTS.map((f) => f.map((v, s) => at.get(f[(s + 1) % 3] + '/' + v)));
})();
// The neighbour of a cell across one of its three gateways, and the gateway at the other end.
export function across(level, cell, slot) {
  if (!level) return ACROSS[cell][slot];
  const parent = cell >> 2, child = cell & 3, base = parent << 2;
  if (child === 3) return [base + (slot + 1) % 3, 1];
  if (slot === 1) return [base + 3, (child + 2) % 3];
  const [next, back] = across(level - 1, parent, slot ? (child + 2) % 3 : child);
  return [(next << 2) + (slot ? back : (back + 1) % 3), slot ? 0 : 2];
}
const mid = (a, b) => unit(a.map((x, i) => x + b[i]));
// The three corners of every cell on the unit sphere.
export function triangles(level) {
  let list = ROOTS.map((f) => f.map((i) => CORNERS[i]));
  for (let k = 0; k < level; k++) list = list.flatMap(([a, b, c]) => {
    const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
    return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]];
  });
  return list;
}

// ---------------------------------------------------------------- the published random words
const WORD = (1n << 64n) - 1n;
const mix = (x) => {
  x = (x ^ x >> 30n) * 0xbf58476d1ce4e5b9n & WORD; x = (x ^ x >> 27n) * 0x94d049bb133111ebn & WORD; return x ^ x >> 31n;
};
const streamWord = (s) => mix(s + 0xd1b54a32d192ed03n & WORD);
const owner = (id) => mix(BigInt(id) + 0x9e3779b97f4a7c15n & WORD);
function below(seed, id, stream, bound) {
  const floor = (1n << 64n) % bound;
  for (let k = 0n; ; k++) { const w = mix(seed ^ owner(id) ^ streamWord(stream + 4096n * k)); if (w >= floor) return Number(w % bound); }
}
const K = new Uint32Array(64), H0 = new Uint32Array(8);
(() => {                                                // the constants of SHA-256: roots of the first primes
  let n = 0;
  for (let p = 2; n < 64; p++) {
    let prime = true; for (let q = 2; q * q <= p; q++) if (p % q === 0) { prime = false; break; }
    if (!prime) continue;
    if (n < 8) H0[n] = (Math.sqrt(p) % 1) * 2 ** 32;
    K[n++] = (Math.cbrt(p) % 1) * 2 ** 32;
  }
})();
export function sha256(bytes) {
  const size = bytes.length, blocks = (size + 72) >> 6, data = new Uint8Array(blocks * 64), view = new DataView(data.buffer);
  data.set(bytes); data[size] = 128; view.setUint32(data.length - 4, size * 8);
  const h = Uint32Array.from(H0), w = new Uint32Array(64), r = (x, n) => x >>> n | x << 32 - n;
  for (let o = 0; o < data.length; o += 64) {
    for (let i = 0; i < 64; i++) w[i] = i < 16 ? view.getUint32(o + 4 * i)
      : w[i - 16] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 7] + (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ w[i - 2] >>> 10);
    let [a, b, c, d, e, f, g, q] = h;
    for (let i = 0; i < 64; i++) {
      const t = q + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + (e & f ^ ~e & g) + K[i] + w[i] | 0;
      const u = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
      q = g; g = f; f = e; e = d + t | 0; d = c; c = b; b = a; a = t + u | 0;
    }
    [a, b, c, d, e, f, g, q].forEach((x, i) => { h[i] += x; });
  }
  const out = new Uint8Array(32), v = new DataView(out.buffer); h.forEach((x, i) => v.setUint32(4 * i, x)); return out;
}
function bytes(tag, seed, a, b) {
  const text = new TextEncoder().encode(tag), data = new Uint8Array(text.length + 33), view = new DataView(data.buffer);
  data.set(text); [seed, 0n, BigInt(a), BigInt(b)].forEach((x, i) => view.setBigUint64(text.length + 1 + 8 * i, x, true));
  return sha256(data);
}

export const RECORDED_SEED = 2026120113;                // the seed of the recorded complete spheres

// The start of a complete sphere: stocks, kept seams and the order of the contacts.
export function prepare(level, seedNumber = RECORDED_SEED) {
  const seed = BigInt(seedNumber), n = 20 * 4 ** level;
  const peer = new Uint32Array(3 * n), back = new Uint8Array(3 * n), start = new Uint8Array(n), offer = new Uint8Array(3 * n), ballot = [];
  for (let i = 0; i < n; i++) {
    for (let s = 0; s < 3; s++) {
      [peer[3 * i + s], back[3 * i + s]] = across(level, i, s);
      offer[3 * i + s] = mix(seed ^ owner(i) ^ streamWord(BigInt(2 + s))) & 15n ? 1 : 0;       // 15 in 16
    }
    ballot.push(mix(BigInt(i) + seed & WORD));
    const basis = below(seed, i, 1n, 7n);                                                   // 1, 5, 1 in 7
    if (basis === 6) start[i] = 6;
    else if (basis) for (let t = 0; ; t++) { const b = bytes('reciprocal-seam-electric-stock', seed, i, t)[0]; if (b < 255) { start[i] = 1 + b % 5; break; } }
  }
  const contacts = [];
  for (let i = 0; i < n; i++) for (let s = 0; s < 3; s++) {
    const j = peer[3 * i + s], t = back[3 * i + s];
    if (ballot[i] > ballot[j] && offer[3 * i + s] && offer[3 * j + t]) contacts.push([i, j, s, t]);
  }
  contacts.sort((x, y) => (ballot[x[0]] < ballot[y[0]] ? 1 : ballot[x[0]] > ballot[y[0]] ? -1 : ballot[x[1]] < ballot[y[1]] ? 1 : -1));
  return { level, seed, cells: n, peer, back, start, contacts };
}

// One pass: every contact once, in order. Each entry keeps what its two cells wrote down.
export function pass({ seed, start, contacts }) {
  const label = Uint8Array.from(start), log = [];
  for (const [i, j, s, t] of contacts) {
    const a = label[i], b = label[j], d = LOAD[a] - LOAD[b], arms = write(a, b), lo = Math.min(i, j), hi = Math.max(i, j), flip = i > j ? 1 : 0;
    let out = arms[0];
    if (Math.abs(d) === 2) {
      const r = bytes('reciprocal-seam-electric', seed, lo, hi);
      out = arms.find((x) => x.left === 5 - ((r[0] & 1) ^ flip) && x.coin === (r[1] & 1));
    } else if (d) out = arms[(bytes('reciprocal-seam-v5-odd', seed, lo, hi)[0] & 1) ^ flip];
    label[i] = out.left; label[j] = out.right;
    log.push({ i, j, s, t, a, b, left: out.left, right: out.right, seam: out.seam, coin: out.coin, kind: Math.abs(d) });
  }
  return { end: label, log };
}

// ---------------------------------------------------------------- two neighbours left unread
const G = Math.PI / 4;
// The chance that the two unlike charges, q thirds apart, are found exchanged at visit n.
export function swapped(q, n) {
  const d = q * q / 216, w = Math.hypot(G, d);
  return (G * Math.sin(n * w) / w) ** 2;
}
// The same chance when the order was copied once, after the first visit, and the copy was never used.
export function swappedAfterCopy(q, n) {
  if (n < 2) return swapped(q, n);
  const first = swapped(q, 1), rest = swapped(q, n - 1);
  return (1 - rest) * first + rest * (1 - first);
}
