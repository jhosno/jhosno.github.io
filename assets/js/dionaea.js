/* ============================================================
   DIONAEA.JS — la planta ASCII
   Dibuja discos sobre una rejilla de caracteres y los convierte en
   texto dentro de un <canvas>. La usan la landing (home.js) y los
   casos (case-plants.js).

   u      unidad de la planta en píxeles; todas las medidas la usan
   floor  altura del suelo, en píxeles
   M K D  por celda: cuánta masa hay, de qué material y su distancia
   ============================================================ */
export const STILL = matchMedia('(prefers-reduced-motion: reduce)');

const RAMP = ' .:-=+*#%@';
/* Un material por índice: 1 tallo, 2 boca, 3 dientes, 4 glándulas,
   5 helecho, 6 grama, 7 raíz, 8 pétalo. De oscuro a claro. */

const INK = {
  1: ['#3d6f22', '#6caa30', '#a3d648', '#d6f882'],
  2: ['#8a1a5e', '#d42a92', '#ff3dae', '#ff8fd0'],
  3: ['#6caa30', '#a3d648', '#d6f882', '#f4ffd0'],
  4: ['#ff3dae', '#ff3dae', '#ff7cc6', '#ffc6e6'],
  5: ['#1d3517', '#27491d', '#325e24', '#325e24'],
  6: ['#27491d', '#3d6f22', '#4f8a29', '#6caa30'],
  8: ['#ff3dae', '#ff7cc6', '#ffb0de', '#ffe3f3'],
  7: ['#3a3f22', '#5d6b34', '#8b9a52', '#a9b86a']
};
const GROUND = '#090c08';

export class Plant {
  constructor(el, layout) {
    this.el = el;
    this.layout = layout;
    this.lean = 0;
  }

  /* ¿Está en pantalla? Lo que no se ve no se dibuja. */
  seen() {
    const b = this.el.getBoundingClientRect();
    return b.bottom > -50 && b.top < (window.innerHeight || 900) + 50;
  }

  /* Mide el lienzo y prepara la rejilla. */
  size() {
    const c = this.el,
      W = c.offsetWidth || 1440,
      H = c.offsetHeight || 1010,
      d = Math.min(2, window.devicePixelRatio || 1),
      o = this.layout(W, H);
    c.width = W * d;
    c.height = H * d;
    const g = (this.g = c.getContext('2d'));
    g.setTransform(d, 0, 0, d, 0, 0);
    this.px = o.px;
    this.floor = o.floor;
    this.u = o.u;
    this.small = !!o.small;
    g.font = '700 ' + this.px + 'px "Martian Mono", monospace';
    g.textBaseline = 'top';
    this.cw = g.measureText('0000000000').width / 10;
    this.ch = this.px * 1.08;
    this.ar = this.cw / this.ch;
    this.W = W;
    this.H = H;
    this.pc = Math.ceil(W / this.cw);
    this.pr = Math.ceil(H / this.ch);
    const n = this.pc * this.pr;
    this.M = new Float32Array(n);
    this.K = new Uint8Array(n);
    this.D = new Float32Array(n);
  }

  /* Ruido fijo: el mismo número da siempre el mismo valor. */
  noise(i) {
    const n = Math.sin(i * 12.9898) * 43758.5453;
    return n - Math.floor(n);
  }

  /* La única primitiva: un disco de masa m y material k. */
  disc(x, y, r, m, k, dist) {
    const cx = x / this.cw,
      cy = y / this.ch,
      rg = Math.max(0.45, r / this.ch),
      rx = rg / this.ar;
    const x0 = Math.max(0, Math.ceil(cx - rx)),
      x1 = Math.min(this.pc - 1, Math.floor(cx + rx)),
      y0 = Math.max(0, Math.ceil(cy - rg)),
      y1 = Math.min(this.pr - 1, Math.floor(cy + rg));
    for (let yy = y0; yy <= y1; yy++)
      for (let xx = x0; xx <= x1; xx++) {
        const dx = (xx - cx) * this.ar,
          dy = yy - cy,
          d2 = (dx * dx + dy * dy) / (rg * rg);
        if (d2 > 1) continue;
        const j = yy * this.pc + xx,
          v = m * (1 - d2 * 0.45);
        if (v > this.M[j]) {
          this.M[j] = v;
          this.K[j] = k;
          this.D[j] = dist || 0;
        }
      }
  }

  /* Bézier cúbica en una dimensión. */
  bez(t, a, b, c, d) {
    const u = 1 - t;
    return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  }

  /* Una dionea: tallo, boca y dos valvas con dientes. close va de 0 a 1. */
  trap(T, close, t) {
    const u = this.u,
      bx = T.root * this.W,
      by = this.floor,
      s = Math.sin(t * 0.41 + T.ph) * 0.6 + Math.sin(t * 0.83 + T.ph * 2) * 0.3,
      amp = s * (0.5 + T.y * 0.035);
    const hx = bx + (T.x + amp) * u,
      hy = by - (T.y + amp * 0.25 * Math.sign(-T.x || 1)) * u,
      ang = T.a - s * 0.07 + (T.live ? -this.lean : 0),
      open = 1 - close;
    const N = Math.round(T.y * 4 + 40),
      c1x = bx + T.c[0] * u,
      c1y = by - T.c[1] * u,
      c2x = bx + (T.c[2] + amp * 0.7) * u,
      c2y = by - T.c[3] * u;
    for (let i = 0; i <= N; i++) {
      const q = i / N;
      this.disc(this.bez(q, bx, c1x, c2x, hx), this.bez(q, by, c1y, c2y, hy), (0.78 - 0.3 * q) * u * T.k, 0.84, 1, q * 2);
    }
    const S = T.s * u,
      w = T.w * u,
      tooth = T.t * u,
      alpha = 0.02 + 0.6 * open,
      beta = 0.62;
    if (open > 0.1)
      for (let q = 1; q <= 14; q++) {
        const f = q / 14;
        this.disc(
          hx + Math.cos(ang) * f * S * 0.8,
          hy - Math.sin(ang) * f * S * 0.8,
          w * (1.0 + 1.5 * f * open) * (1 - f * f * 0.35),
          0.5,
          2,
          0
        );
      }
    for (let sg = -1; sg <= 1; sg += 2) {
      let a = ang + sg * (alpha + beta),
        X = hx,
        Y = hy;
      const n = 44,
        arc = (S * beta) / Math.sin(beta),
        ds = arc / n,
        cv = (-sg * 2 * beta) / arc;
      for (let i = 0; i <= n; i++) {
        const f = i / n;
        a += cv * ds;
        X += Math.cos(a) * ds;
        Y -= Math.sin(a) * ds;
        this.disc(X, Y, w * (0.3 + 0.8 * Math.sin(Math.pow(f, 0.75) * Math.PI)), 0.95, 1, 2 + f);
        if (f > 0.2 && i % T.st === 0) {
          const tl = tooth * Math.min(1, (f - 0.2) / 0.2) * (1 - 0.28 * f) * (0.86 + 0.28 * this.noise(i + T.ph * 9)),
            na = a + sg * (Math.PI / 2 - 0.4 * f),
            nt = Math.max(6, Math.round((tl / this.ch) * 3));
          for (let d = 1; d <= nt; d++) {
            const g = d / nt,
              b = na - sg * g * 0.42 + Math.sin(t * 0.9 + i) * 0.03;
            this.disc(X + Math.cos(b) * tl * g, Y - Math.sin(b) * tl * g, 0.44 * u * T.k * (1 - g * 0.5), 0.93 - 0.13 * g, 3, 0);
          }
        }
      }
    }
    return { x: hx + Math.cos(ang) * S * 0.55, y: hy - Math.sin(ang) * S * 0.55, r: S };
  }

  /* Una drosera enrollada, con sus gotas. */
  curl(r, x, y, R, flip, ph, t) {
    const u = this.u,
      bx = r * this.W,
      s = Math.sin(t * 0.5 + ph) * 0.7,
      cx = bx + (x + s) * u,
      cy = this.floor - y * u,
      P = [];
    const sx = cx + flip * R * u,
      sy = cy;
    for (let i = 0; i <= 60; i++) {
      const q = i / 60;
      P.push([this.bez(q, bx, bx, sx + flip * u * 0.6, sx), this.bez(q, this.floor, this.floor - y * u * 0.5, cy + y * u * 0.45, sy)]);
    }
    for (let i = 1; i <= 110; i++) {
      const q = i / 110,
        a = q * Math.PI * (3.1 + Math.sin(t * 0.3 + ph) * 0.15),
        rad = R * u * (1 - q * 0.86);
      P.push([cx + flip * Math.cos(a) * rad, cy - Math.sin(a) * rad]);
    }
    P.forEach((p, i) => {
      const f = i / P.length;
      this.disc(p[0], p[1], u * (0.62 - 0.25 * f), 0.8, 1, f * 2);
      if (i > 26 && i % 9 === 0) {
        const q = P[i - 1],
          dx = p[0] - q[0],
          dy = p[1] - q[1],
          l = Math.hypot(dx, dy) || 1;
        for (const sg of [-1, 1]) {
          const L = u * (sg * flip > 0 ? 1.5 : 1.9);
          this.disc(p[0] + (dy / l) * L * sg, p[1] - (dx / l) * L * sg, u * 0.42, 0.98, 4, 0);
        }
      }
    });
  }

  /* Helecho del fondo. */
  fern(r, x, y, ph, t) {
    const u = this.u,
      bx = r * this.W,
      s = Math.sin(t * 0.37 + ph) * 0.9,
      ex = bx + (x + s) * u,
      ey = this.floor - y * u * 0.86,
      mx = bx + x * u * 0.12,
      my = this.floor - y * u * 1.05;
    for (let i = 0; i <= 46; i++) {
      const q = i / 46,
        X = this.bez(q, bx, bx, mx, ex),
        Y = this.bez(q, this.floor, this.floor - y * u * 0.6, my, ey);
      this.disc(X, Y, u * 0.3, 0.4, 5, 0);
      if (i > 6 && i % 5 === 0) {
        const X2 = this.bez(q + 0.02, bx, bx, mx, ex),
          Y2 = this.bez(q + 0.02, this.floor, this.floor - y * u * 0.6, my, ey),
          a = Math.atan2(Y2 - Y, X2 - X),
          L = u * 5.6 * Math.sin(Math.PI * (q * 0.85 + 0.1));
        for (const sg of [-1, 1])
          for (let d = 1; d <= 14; d++) {
            const f = d / 14,
              b = a + sg * (0.95 - f * 0.5);
            this.disc(X + Math.cos(b) * L * f, Y + Math.sin(b) * L * f + f * f * u * 0.5, u * 0.3 * (1 - f * 0.6), 0.42, 5, 0);
          }
      }
    }
  }

  /* Un tallo desde el centro del suelo. */
  stem(x0, y0, c, x1, y1, r, k) {
    const u = this.u,
      b = this.W / 2,
      F = this.floor;
    for (let i = 0; i <= 90; i++) {
      const q = i / 90;
      this.disc(
        b + this.bez(q, x0, c[0], c[2], x1) * u,
        F - this.bez(q, y0, c[1], c[3], y1) * u,
        u * (r - r * 0.4 * q),
        0.84,
        k || 1,
        q * 2
      );
    }
  }

  /* Grama y raíces para las macetas. */
  soil(t, roots) {
    const u = this.u,
      W = this.W,
      F = this.floor;
    for (let i = 0; i < W / 8; i++) {
      const x = i * 8 + this.noise(i + 5) * 8,
        h = (1 + this.noise(i + 50) * 3) * u,
        s = Math.sin(t * 0.9 + i * 0.35) * u * 0.35;
      for (let d = 0; d <= 7; d++) {
        const f = d / 7;
        this.disc(x + s * f * f, F + u * 0.4 - h * f, u * 0.3, 0.44 - 0.12 * f, 6, 0);
      }
    }
    for (let i = 0; i < roots; i++) {
      let x = W / 2 + (i - (roots - 1) / 2) * u * 1.7,
        y = F + u * 0.8,
        a = Math.PI / 2 + (i - (roots - 1) / 2) * 0.16;
      const L = 12 + this.noise(i + 3) * 14;
      for (let k = 0; k < L; k++) {
        a += (this.noise(i * 77 + k) - 0.5) * 0.55;
        a += (Math.PI / 2 - a) * 0.06;
        x += Math.cos(a) * u * 0.3;
        y += Math.sin(a) * u * 0.3;
        this.disc(x, y, u * (0.5 - (0.3 * k) / L), 0.62 - (0.3 * k) / L, 7, k / L);
      }
    }
  }

  /* Pasa la rejilla a texto. gl: glitch; cut: hasta dónde tapa lo que hay detrás. */
  raster(t, gl, cut) {
    const g = this.g,
      W = this.W;
    const tri = (x) => {
      x -= Math.floor(x);
      return x < 0.5 ? x * 2 : 2 - 2 * x;
    };
    g.clearRect(0, 0, W, this.H);
    g.font = '700 ' + this.px + 'px "Martian Mono", monospace';
    for (let y = 0; y < this.pr; y++) {
      const sh = gl && this.noise(y * 7.3) > 0.7 ? ((this.noise(y * 3.1) * 7) | 0) - 3 : 0;
      for (let x = 0; x < this.pc; x++) {
        const j = y * this.pc + x + sh;
        let m = this.M[j];
        if (!(m > 0.02)) continue;
        const k = this.K[j];
        let v = k < 4 ? 0.12 + 0.74 * m + 0.16 * tri(this.D[j] * 1.6 - t * 0.5) * m : m;
        v += (this.noise(j) - 0.5) * 0.28 * m;
        if (k === 2) v = 0.22 + (m - 0.2) * 0.75 + (this.noise(j) - 0.5) * 0.3;
        if (v < 0.1) continue;
        v = Math.min(0.999, v);
        const X = x * this.cw,
          Y = y * this.ch;
        if (k !== 5 && Y < cut) {
          g.fillStyle = GROUND;
          g.fillRect(X - 1, Y - 1, this.cw + 2, this.ch + 2);
        }
        g.fillStyle = INK[k][Math.min(3, (v * 4) | 0)];
        g.fillText(RAMP[Math.max(1, (v * 10) | 0)], X, Y);
      }
    }
  }

  /* Una palabra encima del dibujo: el bicho. */
  word({ w, x, y }) {
    const g = this.g;
    g.font = '700 15px "Martian Mono", monospace';
    const n = g.measureText(w).width;
    g.fillStyle = GROUND;
    g.fillRect(x - n / 2 - 3, y - 10, n + 6, 21);
    g.fillStyle = '#ffc6e6';
    g.fillText(w, x - n / 2, y - 7);
  }
  clear() {
    this.M.fill(0);
  }
  /* Vacía un rectángulo de lo ya dibujado. */
  hole(x, y, w, h) {
    for (let r = Math.ceil(y / this.ch); r < (y + h) / this.ch; r++) {
      const i = r * this.pc;
      this.M.fill(0, i + Math.ceil(x / this.cw), i + Math.ceil((x + w) / this.cw));
    }
  }
}

/* ---------- Macetas: plantas sueltas, una por <canvas data-pot> ---------- */
export const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(2 - 2 * x, 2) / 2);
const big = (p, shut, t) =>
  p.trap({ root: 0.5, x: 1, y: 23, c: [4, 8, -6, 15], a: 1.6, s: 10.5, w: 1.9, t: 5, st: 4, ph: 0, k: 1.1 }, shut, t);
const WINGS = ['\\#/', '-#-', '/#\\', '-#-'];
export const wing = (t) => WINGS[((t * 11) | 0) & 3];

export class Pot extends Plant {
  constructor(el) {
    const kind = el.dataset.pot;
    super(el, (W, H) =>
      kind === 'flower'
        ? { px: 9.5, floor: H - 4, u: H / 47 }
        : kind in STATES
          ? { px: 9.5, floor: H - 48, u: Math.min((H - 48) / 40, W / 26) }
          : { px: 9.5, floor: H - 74, u: Math.min((H - 74) / 44, W / 28) }
    );
    this.kind = kind;
    this.fed = 0;
    this.fl = 0;
    this.bl = 0;
  }
  paint(t = 3.2) {
    if (!this.M) this.size();
    this.clear();
    const bug = this.kind in STATES ? this.state(t) : this[this.kind](t);
    this.raster(t, false, 0);
    if (bug) this.word(bug);
  }
  /* Los cuatro momentos de un caso: espera, vuela, atrapa y reabre. */
  state(t) {
    const k = this.kind;
    this.soil(t, 6);
    const m = big(this, STATES[k](t % 6), k === 'caught' ? t * 0.5 : t);
    if (k === 'fly') return { w: wing(t), x: m.x + Math.cos(t * 1.3) * m.r * 1.25, y: m.y - m.r * 0.35 + Math.sin(t * 2.1) * m.r * 0.5 };
    if (k === 'caught') return { w: '-o-', x: m.x, y: m.y };
  }

  dionaea(t) {
    const c = t % 6.5,
      shut = STILL.matches ? 0 : c < 0.09 ? c / 0.09 : c < 0.8 ? 1 : c < 3.2 ? 1 - ease((c - 0.8) / 2.4) : 0;
    this.soil(t, 7);
    this.trap(
      { root: 0.5, x: -7, y: 11, c: [-2, 7, -7, 5], a: 2.2, s: 5, w: 1, t: 2.7, st: 5, ph: 3.3, k: 0.9 },
      0.15 + 0.1 * Math.sin(t * 0.5),
      t
    );
    this.trap({ root: 0.5, x: 1, y: 27, c: [4, 9, -6, 17], a: 1.6, s: 10.5, w: 1.9, t: 5, st: 4, ph: 0, k: 1.1 }, shut, t);
  }

  clio(t) {
    this.soil(t, 6);
    const u = this.u,
      s = Math.sin(t * 0.45) * 0.7,
      cx = this.W / 2 + s * u,
      cy = this.floor - 28 * u;
    this.stem(0, 0, [-4, 8, 5, 15], s, 23, 0.95);
    for (const sg of [-1, 1]) {
      for (let i = 0; i <= 12; i++) {
        const q = i / 12;
        this.disc(
          this.W / 2 + sg * q * 6 * u * 0.9,
          this.floor - (7 + Math.sin(q * 2.6) * 3.4) * u,
          u * (1.1 * Math.sin(q * Math.PI) + 0.3),
          0.7,
          1,
          q
        );
      }
    }
    const page = (x, y) => {
      const q = Math.abs(x) / 9;
      return cy + (y - Math.sin(q * Math.PI * 0.8) * 1.9 - q * 1.2) * u;
    };
    for (let x = -9; x <= 9; x += 0.35) for (let y = 0; y <= 11; y += 0.55) this.disc(cx + x * u, page(x, y - 5), u * 0.42, 0.34, 1, 0.2);
    for (let x = -9; x <= 9; x += 0.25) {
      this.disc(cx + x * u, page(x, -5.4), u * 0.42, 0.95, 3, 0);
      this.disc(cx + x * u, page(x, 6.2), u * 0.55, 0.95, 3, 0);
    }
    for (let y = -5.4; y <= 6.6; y += 0.3) {
      this.disc(cx, page(0, y), u * 0.4, 0.9, 3, 0);
      for (const sg of [-9, 9]) this.disc(cx + sg * u, page(sg, y), u * 0.4, 0.95, 3, 0);
    }
    for (let l = 0; l < 4; l++)
      for (const sg of [-1, 1]) {
        const n = 5.6 - this.noise(l * 3 + sg) * 2.4;
        for (let x = 1.8; x <= 1.8 + n; x += 0.3)
          this.disc(cx + sg * (sg > 0 ? x : 9.2 - x) * u, page(x, -3 + l * 2.3), u * 0.32, sg > 0 && l === 1 ? 0.99 : 0.8, 2, 0);
      }
    const f = (t * 0.22) % 1,
      a = Math.min(1, f * 1.7) * Math.PI;
    if (a > 0.05 && a < 3.1)
      for (let y = -5; y <= 6; y += 0.4)
        for (const q of [1, 0.97]) {
          const x = Math.cos(a) * 9 * q;
          this.disc(cx + x * u, page(x, y) - Math.sin(a) * 3.6 * u, u * 0.42, 0.95, 3, 0);
        }
    if (a > 0.05 && a < 3.1)
      for (let q = 0; q <= 1; q += 0.04) {
        const x = Math.cos(a) * 9 * q;
        this.disc(cx + x * u, page(x, -5.4) - Math.sin(a) * 3.6 * u * q, u * 0.36, 0.9, 3, 0);
      }
  }

  /* El mini juego: un brote cuya flor es una consola de mano. En la pantalla, un bicho salta. */
  game(t) {
    this.soil(t, 5);
    const u = this.u,
      s = Math.sin(t * 0.5) * 0.6,
      cx = this.W / 2 + (1 + s) * u,
      cy = this.floor - 21 * u,
      dot = (x, y, r, m, k) => this.disc(cx + x * u, cy + y * u, u * r, m, k, 0);
    this.stem(0, 0, [-3, 5, 4, 10], 1 + s, 16, 0.9);
    for (const sg of [-1, 1])
      for (let i = 0; i <= 16; i++) {
        const q = i / 16;
        this.disc(
          this.W / 2 + sg * q * 5.6 * u,
          this.floor - (5 + Math.sin(q * 2.4) * 3) * u,
          u * (1.1 * Math.sin(q * Math.PI) + 0.25),
          0.8,
          1,
          q
        );
      }
    for (let x = -10; x <= 10; x += 0.4) for (let y = -4.6; y <= 4.6; y += 0.6) dot(x, y, 0.45, 0.24, 1);
    for (let x = -10; x <= 10; x += 0.25) for (const y of [-5.2, 5.2]) dot(x, y, 0.5, 0.95, 3);
    for (let y = -5.2; y <= 5.2; y += 0.3) for (const x of [-10.4, 10.4]) dot(x, y, 0.45, 0.95, 3);
    /* pantalla: se apaga el fondo y pasan el suelo y los obstáculos */
    this.hole(cx - 5 * u, cy - 3.8 * u, 10 * u, 7.6 * u);
    const run = STILL.matches ? 0.2 : t * 0.45,
      hop = Math.max(0, Math.sin(run * Math.PI * 2)) * 3;
    for (let x = -4.4; x <= 4.4; x += 0.3) dot(x, 2.9, 0.35, 0.7, 6);
    for (const o of [0, 1]) {
      const x = 4.4 - ((run + o) % 2) * 5.4;
      if (x > -4.4) for (let y = 1; y <= 2.6; y += 0.4) dot(x, y, 0.45, 0.85, 1);
    }
    for (let y = 0; y <= 1; y += 0.5) for (let x = -0.6; x <= 0.6; x += 0.4) dot(-1.6 + x, 1.6 + y * 0.8 - hop, 0.42, 0.99, 4);
    /* cruceta y dos botones */
    for (let q = -1.3; q <= 1.3; q += 0.3) {
      dot(-7.7 + q, 0, 0.42, 0.95, 3);
      dot(-7.7, q, 0.42, 0.95, 3);
    }
    dot(7, 1, 0.85, 0.99, 4);
    dot(8.6, -1, 0.85, 0.99, 4);
  }

  sprout(t) {
    this.soil(t, 4);
    const u = this.u,
      s = Math.sin(t * 0.7) * 0.5;
    this.stem(0, 0, [-2, 4, 2, 8], 1 + s, 12, 0.8);
    for (const sg of [-1, 1])
      for (let i = 0; i <= 16; i++) {
        const q = i / 16;
        this.disc(
          this.W / 2 + (0.3 + sg * q * 5.4) * u,
          this.floor - (5 + Math.sin(q * 2.4) * 3) * u,
          u * (1.1 * Math.sin(q * Math.PI) + 0.25),
          0.85,
          1,
          q
        );
      }
    this.trap({ root: 0.5, x: 1, y: 12, c: [-2, 4, 2, 8], a: 1.35, s: 4.4, w: 1, t: 1.8, st: 6, ph: 5.5, k: 0.8 }, 0.92, t);
  }

  seed(t) {
    this.soil(t, 0);
    const u = this.u,
      x = this.W / 2,
      y = this.floor + 3.6 * u,
      b = 0.5 + 0.5 * Math.sin(t * 1.6);
    this.disc(x, y, u * (1.7 + 0.25 * b), 0.99, 4, 0);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      this.disc(x + Math.cos(a) * u * 3.2, y + Math.sin(a) * u * 2.7, u * 0.3, 0.5, 7, 0);
    }
    this.disc(x + 0.4 * u, this.floor - 0.9 * u, u * 0.5, 0.9, 3, 0);
  }

  flower(t) {
    const n = Math.min(5, this.fed),
      still = STILL.matches;
    this.fl = still ? n : this.fl + (n - this.fl) * 0.05;
    this.bl = still ? +(n > 4) : this.bl + ((n > 4 ? 1 : 0) - this.bl) * 0.03;
    const u = this.u,
      y = 9 + this.fl * 4.4,
      s = Math.sin(t * 0.5) * (0.4 + y * 0.03),
      B = this.bl,
      X = this.W / 2 + (1 + s) * u,
      Y = this.floor - (y + 2) * u;
    this.stem(0, 0, [-3, y * 0.4, 4, y * 0.7], 1 + s, y, 0.9);
    for (const sg of [-1, 1])
      for (let i = 0; i <= 14; i++) {
        const q = i / 14;
        this.disc(
          this.W / 2 + sg * q * 5 * u,
          this.floor - (2 + Math.sin(q * 2.4) * 3) * u,
          u * (1.1 * Math.sin(q * Math.PI) + 0.25),
          0.8,
          1,
          q
        );
      }
    if (B < 0.9)
      for (let i = 0; i <= 10; i++) {
        const q = i / 10;
        this.disc(
          X,
          Y - (q * 4.2 - 1.6) * u,
          u * (1.9 * Math.sin(Math.PI * (0.2 + q * 0.75)) + 0.2) * (1 - B * 0.6),
          0.9,
          q > 0.62 - this.fl * 0.07 ? 8 : 1,
          q
        );
      }
    if (B > 0.03) {
      for (let p = 0; p < 5; p++) {
        const a = -Math.PI / 2 + p * Math.PI * 0.4 + Math.sin(t * 0.3) * 0.08;
        for (let i = 0; i <= 22; i++) {
          const q = i / 22,
            R = q * 11 * B;
          for (let w = -1; w <= 1; w += 0.25) {
            const h = w * 2.9 * Math.pow(Math.sin(Math.PI * Math.pow(q, 1.5) * 0.9), 1.1) * B;
            this.disc(
              X + (Math.cos(a) * R - Math.sin(a) * h) * u,
              Y + (Math.sin(a) * R + Math.cos(a) * h) * u,
              u * 0.5,
              0.42 + 0.5 * q * (1 - Math.abs(w) * 0.25) - (Math.abs(w) < 0.1 ? 0.3 : 0),
              8,
              0
            );
          }
        }
      }
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + t * 0.1;
        this.disc(X + Math.cos(a) * 2.4 * B * u, Y + Math.sin(a) * 2.4 * B * u, u * 0.45, 0.99, 3, 0);
      }
      this.disc(X, Y, u * 1.1 * B, 0.95, 1, 0);
    }
  }
}
const STATES = {
  wait: () => 0,
  fly: () => 0,
  caught: () => 1,
  reopen: (c) => (STILL.matches ? 0.45 : c < 0.6 ? 1 : c < 3 ? 1 - ease((c - 0.6) / 2.4) : c < 5.6 ? 0 : (c - 5.6) / 0.4)
};

/* Pone en marcha todas las macetas de la página. each(t) corre en cada cuadro. */
export function grow(each) {
  const pots = [...document.querySelectorAll('[data-pot]')].map((el) => new Pot(el)),
    t0 = performance.now();
  const still = () =>
    pots.forEach((p) => {
      p.M = null;
      p.paint();
    });
  let last = 0;
  const loop = (n) => {
    requestAnimationFrame(loop);
    if (n - last < 33 || document.hidden || STILL.matches) return;
    last = n;
    const t = (n - t0) / 1000;
    if (each) each(t);
    pots.forEach((p) => {
      if (p.seen()) p.paint(t);
    });
  };
  still();
  addEventListener('resize', still);
  if (document.fonts) document.fonts.ready.then(still);
  requestAnimationFrame(loop);
  return pots;
}
