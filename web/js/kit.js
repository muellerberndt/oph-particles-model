// Shared pieces of the explainer: colours, canvases that follow their size, one clock for all scenes, a seeded
// random source and number formats.

export const C = {
  bg: '#070b12', panel: '#0c121c', grid: '#1a2333', axis: '#2c3850', ink: '#e8eef8', soft: '#a9b6cb', faint: '#6b7a93',
  unread: '#13b5a3', unreadGlow: '#5ff2dc', copied: '#9887ef',
  plus: '#338ced', minus: '#e76624', zero: '#8b95a7', double: '#9887ef', empty: '#141c2a',
  load: ['#142033', '#338ced', '#cfe3ff'], flash: '#ffc25c',
};

// Card colours by label: empty, three colour levels, upper, lower, double.
export const CARD = [C.empty, C.plus, C.plus, C.plus, C.zero, C.minus, C.minus];
export const CHARGE_TEXT = ['', '+⅓', '+⅓', '+⅓', '0', '−1', '−1'];

export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const motion = { on: !reduced.matches, listeners: new Set() };
export function setMotion(on) { motion.on = on; motion.listeners.forEach((f) => f(on)); }

// A canvas that keeps its backing store at the device's pixel ratio and redraws on resize.
export function surface(canvas, draw) {
  const ctx = canvas.getContext('2d');
  const s = { canvas, ctx, w: 0, h: 0, dpr: 1, draw };
  const fit = () => {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!r.width || !r.height) return;
    s.w = r.width; s.h = r.height; s.dpr = dpr;
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.draw();
  };
  new ResizeObserver(fit).observe(canvas);
  s.fit = fit;
  return s;
}

// One animation clock. A scene ticks only while it is on screen and motion is on.
const scenes = new Set();
let last = 0, running = false;
function tick(t) {
  const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t;
  let any = false;
  for (const s of scenes) if (s.visible && motion.on && s.frame) { s.frame(dt); any = true; }
  running = any;
  if (any) requestAnimationFrame(tick);
}
export function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
export function register(scene) { scenes.add(scene); return scene; }
motion.listeners.add((on) => { if (on) wake(); });

// Seeded random numbers in [0, 1): mulberry32.
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0; let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
export const mix = (a, b, t) => a + (b - a) * t;
export const group = (n) => n.toLocaleString('en-US');
export const pct = (x, d = 1) => (100 * x).toFixed(d) + '%';

// Thirds of the unit charge as text: -4 -> "−1⅓".
export function thirds(n) {
  if (n === 0) return '0';
  const sign = n < 0 ? '−' : '+', a = Math.abs(n), whole = Math.floor(a / 3), part = a % 3;
  return sign + (whole || !part ? String(whole) : '') + (part === 1 ? '⅓' : part === 2 ? '⅔' : '');
}

export function hex(c, alpha) {
  const n = parseInt(c.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${alpha})`;
}

// A rounded rectangle path.
export function round(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// A card: the label's charge, its colour level as the lit third of a ring, a double as two stacked cards.
export function card(ctx, label, x, y, size, alpha = 1) {
  if (!label) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.setLineDash([3, 3]); ctx.strokeStyle = C.axis; ctx.lineWidth = 1;
    round(ctx, x - size / 2, y - size * 0.62, size, size * 1.24, size * 0.14); ctx.stroke(); ctx.restore();
    return;
  }
  ctx.save(); ctx.globalAlpha = alpha;
  const w = size, h = size * 1.24, r = size * 0.14, col = CARD[label];
  if (label === 6) {
    round(ctx, x - w / 2 + size * 0.12, y - h / 2 - size * 0.12, w, h, r);
    ctx.fillStyle = hex(col, 0.16); ctx.fill(); ctx.strokeStyle = hex(col, 0.7); ctx.lineWidth = 1.2; ctx.stroke();
  }
  round(ctx, x - w / 2, y - h / 2, w, h, r);
  ctx.fillStyle = hex(col, 0.2); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.max(9, Math.round(size * 0.36))}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  const ring = label <= 3 && size >= 26;            // the colour ring is left out on small cards
  ctx.fillText(CHARGE_TEXT[label], x, y + (ring ? size * 0.12 : 0));
  if (ring) {
    const cy = y - size * 0.28, rr = size * 0.13;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.arc(x, cy, rr, -Math.PI / 2 + (k * 2 * Math.PI) / 3 + 0.18, -Math.PI / 2 + ((k + 1) * 2 * Math.PI) / 3 - 0.18);
      ctx.strokeStyle = k === label - 1 ? C.ink : hex(C.ink, 0.22); ctx.lineWidth = size * 0.07; ctx.stroke();
    }
  }
  ctx.restore();
}

export function text(ctx, s, x, y, { size = 12, color = C.soft, align = 'left', base = 'alphabetic', weight = 400, mono = false } = {}) {
  ctx.font = `${weight} ${size}px ${mono ? 'ui-monospace, "SF Mono", Menlo, monospace' : 'system-ui, -apple-system, "Segoe UI", sans-serif'}`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base; ctx.fillText(s, x, y);
}
