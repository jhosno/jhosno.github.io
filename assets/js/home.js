/* ============================================================
   HOME.JS — la landing
   1 terrario · 2 el bicho como cursor · 3 fun facts ·
   4 trabajos · 5 el cepo de contacto
   ============================================================ */
import { Plant, STILL, grow, wing } from './dionaea.js';
import './lang.js';

const $ = (s, el = document) => el.querySelector(s),
  $$ = (s, el = document) => [...el.querySelectorAll(s)];
const GROUND = '#090c08',
  SCRAP = '/\\|<>+*#@%&=~^01';
const noise = (n) => Array.from({ length: n }, () => SCRAP[(Math.random() * SCRAP.length) | 0]).join('');

/* ---------- 1 · Terrario ---------- */
class Garden extends Plant {
  constructor(el) {
    super(el, (W, H) =>
      W < 1001
        ? { px: 8.5, floor: 618, u: Math.min(8.4, W / 47), small: true }
        : { px: 11.5, floor: 868, u: Math.min(W / 116, (827 - W * 0.1135) / 53.5) }
    );
    this.chips = $$('[data-state]');
    this.now = 'wait';
    this.hit = 5;
    this.close = 0;
    this.busy = false;
    this.bug = { x: -99, y: 200 };
    this.ptr = null;
  }
  /* Marca qué está haciendo la planta. */
  say(s) {
    if (this.now === s) return;
    this.now = s;
    this.chips.forEach((c) => c.classList.toggle('is-on', c.dataset.state === s));
  }

  /* Un cuadro completo: fondo, grama, raíces, seis dioneas y el bicho. */
  draw(t) {
    const u = this.u,
      W = this.W,
      F = this.floor;
    this.clear();
    if (!this.small) {
      this.fern(0.02, 9, 27, 1, t);
      this.fern(0.055, -4, 19, 4, t);
      this.fern(0.955, -13, 40, 2, t);
      this.fern(0.985, -4, 27, 5, t);
      this.fern(0.3, -5, 15, 3, t);
      this.fern(0.7, 7, 17, 6, t);
    } else {
      this.fern(0.04, 6, 20, 1, t);
      this.fern(0.96, -7, 24, 2, t);
    }
    for (let i = 0; i < W / 9; i++) {
      const x = i * 9 + this.noise(i) * 9,
        h = (1 + this.noise(i + 50) * 3.1) * u,
        s = Math.sin(t * 0.9 + i * 0.35) * u * 0.35 + (this.noise(i + 9) - 0.5) * u * 1.6;
      for (let d = 0; d <= 7; d++) {
        const f = d / 7;
        this.disc(x + s * f * f, F + u * 0.6 - h * f, u * 0.3, 0.44 - 0.12 * f, 6, 0);
      }
    }
    const half = this.small ? 15 : 30;
    for (let i = 0; i < 17; i++) {
      let x = W / 2 + ((i - 8) * u * half) / 13,
        y = F,
        a = Math.PI / 2 + (i - 8) * 0.07;
      const L = Math.min((this.H - F) / u / 0.29, (this.small ? 16 : 14) + this.noise(i + 3) * (this.small ? 24 : 26));
      for (let k = 0; k < L; k++) {
        a += (this.noise(i * 77 + k) - 0.5) * 0.55;
        a += (Math.PI / 2 - a) * 0.06;
        x += Math.cos(a) * u * 0.28;
        y += Math.sin(a) * u * 0.28;
        this.disc(x, y, u * (0.5 - (0.32 * k) / L), 0.62 - (0.3 * k) / L, 7, k / L);
      }
    }
    if (!this.small) {
      this.curl(0.905, 1, 33, 8.2, -1, 1, t);
      this.curl(0.2, -2, 15, 6.4, 1, 4, t);
    }
    const B = [
      { root: 0.5, x: -20, y: 25, c: [-2, 10, -20, 14], a: 2.05, s: 8.8, w: 1.6, t: 4.6, st: 4, ph: 1, k: 1 },
      { root: 0.505, x: 23, y: 27, c: [4, 8, 25, 13], a: 1.02, s: 9.6, w: 1.72, t: 4.9, st: 4, ph: 2.4, k: 1 },
      { root: 0.49, x: -11.5, y: 9.5, c: [-3, 6, -10, 3], a: 2.35, s: 5.4, w: 1.05, t: 2.9, st: 5, ph: 3.3, k: 0.85 },
      { root: 0.515, x: 14, y: 9, c: [3, 7, 12, 2], a: 0.72, s: 5.8, w: 1.1, t: 3.1, st: 5, ph: 4.6, k: 0.85 },
      { root: 0.5, x: 4.5, y: 13, c: [1, 5, 6, 8], a: 1.3, s: 3.3, w: 0.8, t: 1.7, st: 7, ph: 5.5, k: 0.8, bud: 1 },
      { root: 0.5, x: 1, y: 39.5, c: [7, 12, -10, 24], a: 1.62, s: 13.6, w: 2.35, t: 6.6, st: 3, ph: 0, k: 1.15, live: 1 }
    ];
    if (this.small)
      B.forEach((T) => {
        T.x *= 0.62;
        T.y *= 0.86;
        T.c = T.c.map((v, i) => v * (i % 2 ? 0.86 : 0.62));
        T.s *= 0.78;
        T.t *= 0.78;
        T.w *= 0.86;
      });
    this.mouths = [];
    B.forEach((T, i) => {
      const rest = T.bud ? 1 : T.live ? 0 : 0.14 + 0.12 * Math.sin(t * 0.5 + i * 2.1),
        m = this.trap(T, i === this.hit ? Math.max(rest, this.close) : rest, t);
      if (!T.bud) {
        m.i = i;
        this.mouths.push(m);
      }
      if (T.live) this.mouth = m;
      if (i === this.hit) this.hold = m;
    });
    this.raster(t, this.close > 0.5 && this.close < 0.999, 330);
    const g = this.g;
    const say = (w, x, y) => {
      g.font = '700 ' + (this.small ? 13 : 18) + 'px "Martian Mono", monospace';
      const n = g.measureText(w).width;
      g.fillStyle = GROUND;
      g.fillRect(x - n / 2 - 4, y - 12, n + 8, 25);
      g.fillStyle = '#ffc6e6';
      g.fillText(w, x - n / 2, y - 9);
    };
    const ago = this.busy ? performance.now() - this.at : 1e9;
    if (ago < 1600) say(ago < 900 ? '-o-' : '.o.', this.hold.x, this.hold.y);
    this.wings = ago < 1600 ? '·' : ago < 2200 ? noise(3) : wing(t);
    if (!this.ptr && ago > 1600) say(wing(t), this.bug.x, this.bug.y);
  }
  /* Mueve el bicho, decide si alguna boca lo alcanza y anima la mordida. */
  step(t) {
    const m = this.mouth || { x: 0, y: 0, r: 100 },
      b = this.bug;
    let tx, ty;
    if (this.ptr) {
      tx = this.ptr.x;
      ty = this.ptr.y;
    } else {
      const q = (t % 13) / 13,
        k = Math.max(0, (q - 0.72) / 0.28);
      tx = this.W * (0.5 + 0.36 * Math.cos(t * 0.55)) * (1 - k) + m.x * k;
      ty = (this.small ? 230 : 330 + 80 * Math.sin(t * 0.9)) * (1 - k) + m.y * k + Math.sin(t * 4) * 9;
    }
    const e2 = this.ptr ? 1 : 0.13;
    b.x += (tx - b.x) * e2;
    b.y += (ty - b.y) * e2;
    const d = Math.hypot(b.x - m.x, b.y - m.y);
    this.lean += ((this.busy ? 0 : Math.max(-0.26, Math.min(0.26, (b.x - m.x) / (this.W * 0.8)))) - this.lean) * 0.06;
    if (!this.busy && !(this.ptr && this.ptr.link)) {
      const near = (this.ptr ? this.mouths : [m])
        .map((q) => ({ q, d: Math.hypot(b.x - q.x, b.y - q.y) / q.r }))
        .sort((p, q) => p.d - q.d)[0];
      if (near.d > 0.85) this.armed = true;
      this.say(near.d < 1.5 ? 'fly' : 'wait');
      if (this.armed !== false && near.d < 0.55) this.snap(near.q.i);
    }
    if (this.tw) {
      const p = Math.min(1, (performance.now() - this.tw.t) / this.tw.ms),
        e = this.tw.to ? p * p * p * p : p < 0.5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2;
      this.close = this.tw.from + (this.tw.to - this.tw.from) * e;
      if (p >= 1) this.tw = null;
    }
    this.draw(t);
  }
  /* La mordida: cierra en 90 ms y tarda 2,4 s en reabrir. */
  snap(k) {
    if (this.busy) return;
    this.hit = k === undefined ? 5 : k;
    this.at = performance.now();
    this.busy = true;
    this.armed = false;
    this.say('caught');
    if (STILL.matches) {
      this.close = 1;
      this.draw(3.2);
      setTimeout(() => {
        this.close = 0;
        this.busy = false;
        this.say('wait');
        this.draw(3.2);
      }, 1400);
      return;
    }
    this.tw = { t: performance.now(), ms: 90, from: this.close, to: 1 };
    setTimeout(() => {
      this.say('reopen');
      if (!this.ptr) this.bug = { x: -60, y: 260 };
      this.tw = { t: performance.now(), ms: 2400, from: 1, to: 0 };
    }, 790);
    setTimeout(() => {
      this.busy = false;
      this.say('wait');
    }, 3200);
  }
}

const garden = new Garden($('[data-garden]')),
  hero = $('[data-hero]');
const redraw = () => {
  garden.size();
  garden.draw(3.2);
};
redraw();
addEventListener('resize', redraw);
if (document.fonts) document.fonts.ready.then(redraw);
$('[data-bite]').addEventListener('click', () => garden.snap());
hero.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch' && !e.target.closest('a')) garden.snap();
});

/* ---------- 2 · El bicho es el cursor ---------- */
const bug = $('#bug'),
  root = document.documentElement;
const hide = () => {
  bug.style.visibility = 'hidden';
  if (garden.ptr) garden.bug = { x: garden.ptr.x, y: garden.ptr.y };
  garden.ptr = null;
};
document.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || STILL.matches) return;
  const link = !!e.target.closest('a, button');
  root.classList.add('has-bug');
  bug.style.visibility = link ? 'hidden' : 'visible';
  bug.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
  if (hero.contains(e.target)) {
    const r = garden.el.getBoundingClientRect();
    garden.ptr = { x: e.clientX - r.left, y: e.clientY - r.top, link };
  } else if (garden.ptr) {
    garden.bug = { x: garden.ptr.x, y: garden.ptr.y };
    garden.ptr = null;
  }
});
root.addEventListener('pointerleave', hide);
STILL.addEventListener('change', () => {
  if (STILL.matches) {
    hide();
    root.classList.remove('has-bug');
    redraw();
  }
});

/* ---------- 3 · Fun facts ---------- */
const fact = $('[data-facts]'),
  facts = JSON.parse(fact.dataset.facts);
let turn = 0;
setInterval(() => {
  if (STILL.matches || document.hidden) return;
  const f = facts[(turn = (turn + 1) % facts.length)];
  let k = 0;
  const id = setInterval(() => {
    const n = Math.floor((++k / 11) * f.length);
    fact.textContent = k > 10 ? f : [...f].map((c, i) => (i < n || c === ' ' ? c : noise(1))).join('');
    if (k > 10) clearInterval(id);
  }, 50);
}, 2200);

/* ---------- 4 · Trabajos: una ficha abierta y un filtro ---------- */
const works = $$('.work'),
  kinds = $$('[data-kind]');
const open = (w) =>
  works.forEach((x) => {
    x.classList.toggle('is-open', x === w);
    $('button', x).setAttribute('aria-expanded', x === w);
  });
works.forEach((w) => $('button', w).addEventListener('click', () => open(w)));
kinds.forEach((b) =>
  b.addEventListener('click', () => {
    kinds.forEach((x) => x.setAttribute('aria-pressed', x === b));
    works.forEach((w) => {
      w.hidden = b.dataset.kind !== 'all' && !w.dataset.kinds.split(' ').includes(b.dataset.kind);
    });
    if ($('.work.is-open').hidden) open(works.find((w) => !w.hidden));
  })
);
const linked = location.hash.startsWith('#work-') && document.getElementById(location.hash.slice(1));
if (linked) open(linked);

/* ---------- 5 · El cepo ---------- */
const trap = $('[data-trap]'),
  flower = $('[data-pot="flower"]'),
  copy = $('[data-copy]'),
  moods = JSON.parse($('[data-mood]').dataset.mood);
const SKIN = [
  '%#%%*%#%%%*%#%',
  '#%%%#%%*%%#%%*',
  '%%*%%#%%%#%%%%',
  '%#%%%%*%#%%%#%',
  '*%%#%%%%%*%%#%',
  '%%%%#%*%%%%#%%',
  '#%*%%%%#%%%*%%',
  '%%%#%%%%*%#%%%',
  '%*%%%#%%%%%%*#',
  '%%%%*%%#%%*%%%'
]
  .map((s) => s.repeat(12))
  .join('\n');
[
  ['top', '\\/'],
  ['low', '/\\']
].forEach(([side, tooth]) => {
  const jaw = document.createElement('div'),
    skin = document.createElement('i'),
    teeth = document.createElement('b');
  jaw.className = `jaw jaw--${side}`;
  jaw.setAttribute('aria-hidden', 'true');
  skin.textContent = SKIN;
  teeth.textContent = tooth.repeat(130);
  jaw.append(skin, teeth);
  trap.append(jaw);
});
trap.classList.add('is-shut');
setTimeout(() => trap.classList.remove('is-shut'), 900);

let eaten = 0;
function eat() {
  if (trap.classList.contains('is-shut')) return;
  trap.classList.add('is-shut');
  eaten++;
  $('[data-catches]').textContent = eaten;
  $('[data-mood]').textContent = moods[Math.min(5, eaten)];
  const pot = pots.find((p) => p.el === flower);
  pot.fed = eaten;
  if (STILL.matches) pot.paint();
  if (eaten === 5) {
    $('[data-found]').hidden = false;
    flower.setAttribute('aria-label', flower.dataset.flowered);
    $$('[data-mail]').forEach((a) => {
      a.href = a.href.replace(/subject=.*/, 'subject=bloom');
    });
  }
  setTimeout(() => trap.classList.remove('is-shut'), 790);
}
trap.addEventListener('click', eat);
const label = copy.textContent;
let back;
copy.addEventListener('click', () => {
  if (navigator.clipboard)
    navigator.clipboard.writeText(copy.dataset.copy).then(
      () => {
        copy.textContent = copy.dataset.done;
      },
      () => {}
    );
  clearTimeout(back);
  back = setTimeout(() => {
    copy.textContent = label;
  }, 2000);
  eat();
});

/* Un solo reloj para todo lo que se mueve. */
const pots = grow((t) => {
  if (garden.seen()) garden.step(t);
  const w = garden.ptr ? garden.wings : wing(t);
  bug.textContent = w;
  bug.style.background = w === '·' ? 'transparent' : '';
});
