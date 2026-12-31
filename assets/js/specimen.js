/* ============================================================
   SPECIMEN.JS — la Dionaea que muerde: /labs/ y la 404
   ============================================================ */
import { Plant, STILL, ease, grow, wing } from './dionaea.js';

/* Una Dionaea que crece al verla, espera, y muerde lo que entre en su boca. */
export class Specimen extends Plant {
  /* on: { state(nombre), bite(cuántas) } */
  constructor(el, on) {
    super(el, (W, H) => ({ px: 10, floor: H - 70, u: Math.min((H - 70) / 48, W / 46) }));
    this.on = on;
    this.now = 'wait';
    this.age = STILL.matches ? 1 : 0;
    this.close = 0;
    this.catches = 0;
    this.armed = true;
    this.bug = null;
  }
  say(s) {
    if (this.now === s) return;
    this.now = s;
    this.on.state(s);
  }

  /* Qué hace en este cuadro. */
  hunt() {
    if (this.age < 1) return this.say('grow');
    if (this.bitten) return;
    const m = this.mouth,
      b = this.bug;
    if (!b || !m) return this.say('wait');
    const near = Math.hypot(b.x - m.x, b.y - m.y) / m.r;
    if (near > 0.85) this.armed = true;
    this.say(near < 1.5 ? 'fly' : 'wait');
    if (this.armed && near < 0.55) this.snap();
  }
  /* Cierra en 90 ms, aguanta 700 y tarda 2,4 s en reabrir. */
  snap() {
    if (this.bitten || this.age < 1) return;
    this.bitten = performance.now();
    this.armed = false;
    this.say('caught');
    this.on.bite(++this.catches);
    if (STILL.matches) {
      this.close = 1;
      this.paint(3.2);
      setTimeout(() => {
        this.close = 0;
        this.bitten = 0;
        this.say('wait');
        this.paint(3.2);
      }, 1400);
    }
  }
  jaws() {
    if (!this.bitten) return;
    const ms = performance.now() - this.bitten;
    if (ms < 90) this.close = Math.pow(ms / 90, 4);
    else if (ms < 790) this.close = 1;
    else if (ms < 3190) {
      this.say('reopen');
      this.close = 1 - ease((ms - 790) / 2400);
    } else {
      this.close = 0;
      this.bitten = 0;
    }
  }
  step(t) {
    this.age = Math.min(1, this.age + 0.014);
    this.jaws();
    this.hunt();
    const m = this.mouth,
      lean = this.bug && m && !this.bitten ? Math.max(-0.26, Math.min(0.26, (this.bug.x - m.x) / (this.W * 0.8))) : 0;
    this.lean += (lean - this.lean) * 0.07;
    this.paint(t);
  }
  paint(t) {
    if (!this.M) this.size();
    const g = ease(this.age),
      idle = (i) => 0.15 + 0.12 * Math.sin(t * 0.5 + i * 2.1);
    const trap = (T, close) =>
      this.trap({ ...T, y: T.y * g, x: T.x * g, c: T.c.map((v) => v * g), s: T.s * g, w: T.w * g, t: T.t * g }, close, t);
    this.clear();
    this.soil(t, 9);
    trap({ root: 0.5, x: -14, y: 17, c: [-2, 8, -14, 9], a: 2.15, s: 7, w: 1.35, t: 3.7, st: 4, ph: 1, k: 1 }, idle(1));
    trap({ root: 0.5, x: 15, y: 15, c: [3, 7, 15, 8], a: 0.95, s: 6.6, w: 1.3, t: 3.5, st: 4, ph: 2.4, k: 1 }, idle(2));
    trap({ root: 0.5, x: 7, y: 7, c: [1, 4, 7, 4], a: 1.1, s: 3, w: 0.8, t: 1.6, st: 7, ph: 5.5, k: 0.8 }, 1);
    this.mouth = trap(
      { root: 0.5, x: 0, y: 29, c: [5, 10, -7, 19], a: 1.6, s: 12, w: 2.1, t: 5.8, st: 3, ph: 0, k: 1.1, live: 1 },
      this.close
    );
    this.raster(t, this.close > 0.5 && this.close < 0.999, 0);
    const ms = this.bitten ? performance.now() - this.bitten : 1e9;
    if (ms < 1600) this.word({ w: ms < 900 ? '-o-' : '.o.', ...this.mouth });
    else if (this.bug) this.word({ w: wing(t), ...this.bug });
  }
}

/* La planta en su lienzo, con el mouse como bicho. Devuelve el espécimen. */
export function plantIn(el, on) {
  const plant = new Specimen(el, on);
  const redraw = () => {
    plant.M = null;
    plant.paint(3.2);
  };
  redraw();
  addEventListener('resize', redraw);
  if (document.fonts) document.fonts.ready.then(redraw);

  const at = (e) => {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !STILL.matches) plant.bug = at(e);
  });
  el.addEventListener('pointerleave', () => (plant.bug = null));
  el.addEventListener('click', () => plant.snap());
  grow((t) => {
    if (plant.seen()) plant.step(t);
  });
  return plant;
}
