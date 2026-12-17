// Starts each step when it comes near the screen, opens the explanations and keeps the step rail and the motion switch.
import { motion, setMotion, wake, reduced } from './kit.js';

const SCENES = {
  rule: { module: './rule.js' },
  leftover: { module: './line.js' },
  charge: { module: './ring.js' },
  beat: { module: './beat.js', data: 'data/pairs.json' },
  bodies: { module: './nine.js', data: 'data/nine.json' },
  inside: { module: './inside.js', data: 'data/inside.json' },
  excite: { module: './excite.js' },
  patch: { module: './patch.js', data: 'data/inside.json' },
  bulk: { module: './bulk.js', data: 'data/inside.json' },
};
const mounted = new Map();

async function start(section) {
  if (mounted.has(section)) return mounted.get(section);
  const spec = SCENES[section.id];
  const job = (async () => {
    const [mod, data] = await Promise.all([import(spec.module), spec.data ? fetch(spec.data).then((r) => r.json()) : null]);
    const scene = mod.mount(section, data);
    scene.visible = section.dataset.visible === '1';
    if (scene.visible && scene.enter) scene.enter();
    wake();
    return scene;
  })();
  mounted.set(section, job);
  return job;
}

const near = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) start(e.target);
}, { rootMargin: '400px 0px' });
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) {
    e.target.dataset.visible = e.isIntersecting ? '1' : '0';
    const job = mounted.get(e.target);
    if (job) job.then((s) => { const was = s.visible; s.visible = e.isIntersecting; if (s.visible && !was && s.enter) s.enter(); wake(); });
  }
}, { threshold: 0.05 });
for (const id of Object.keys(SCENES)) { const s = document.getElementById(id); near.observe(s); seen.observe(s); }

// The rail marks the step that fills most of the screen.
const links = new Map([...document.querySelectorAll('.rail a')].map((a) => [a.dataset.step, a]));
const ratio = new Map();
const where = new IntersectionObserver((entries) => {
  for (const e of entries) ratio.set(e.target.id, e.intersectionRatio);
  let best = null, r = 0;
  for (const [id, v] of ratio) if (v > r) { r = v; best = id; }
  links.forEach((a, id) => a.setAttribute('aria-current', String(id === best)));
}, { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] });
document.querySelectorAll('main > section').forEach((s) => where.observe(s));

// Explanations and sources open in dialogs.
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-open]');
  if (b) { const d = document.getElementById(b.dataset.open); document.querySelectorAll('dialog[open]').forEach((x) => x.close()); d.showModal(); d.querySelector('.body').scrollTop = 0; }
});
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));
const hash = () => { const m = location.hash.match(/^#(.+)-why$/); if (m) document.getElementById(m[1] + '-why')?.showModal(); };
hash();

// Pause all motion; follows the reduced-motion setting of the device.
const button = document.getElementById('motion');
const show = () => {
  button.setAttribute('aria-pressed', String(!motion.on));
  button.setAttribute('aria-label', motion.on ? 'Pause all motion' : 'Play all motion');
  button.title = button.getAttribute('aria-label');
};
button.addEventListener('click', () => { setMotion(!motion.on); show(); });
reduced.addEventListener('change', (e) => { setMotion(!e.matches); show(); });
show();
