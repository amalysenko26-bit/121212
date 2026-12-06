/*
 * The eye: a lifelike eye drawn in layers, with the lash extensions on its upper
 * lid and a gaze that follows the pointer. One <path> holds every lash, so a frame is one write. Switching an
 * effect lets the old lashes shrink to the lid and the new ones grow out of it
 * from the inner corner to the outer one. The photograph itself is "own lashes".
 */

/* The upper lid's lash line: one cubic, inner corner to outer corner. */
const LID = { p0: [150, 410], p1: [300, 190], p2: [800, 140], p3: [1060, 360] };

function at(t) {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  const x = a * LID.p0[0] + b * LID.p1[0] + c * LID.p2[0] + d * LID.p3[0];
  const y = a * LID.p0[1] + b * LID.p1[1] + c * LID.p2[1] + d * LID.p3[1];
  const tx = 3 * u * u * (LID.p1[0] - LID.p0[0]) + 6 * u * t * (LID.p2[0] - LID.p1[0]) + 3 * t * t * (LID.p3[0] - LID.p2[0]);
  const ty = 3 * u * u * (LID.p1[1] - LID.p0[1]) + 6 * u * t * (LID.p2[1] - LID.p1[1]) + 3 * t * t * (LID.p3[1] - LID.p2[1]);
  const l = Math.hypot(tx, ty) || 1;
  return { x, y, tx: tx / l, ty: ty / l };
}
function rand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* What each effect is made of: how many bases along the lid, how many lashes in
   a fan, how wide the fan opens, how long the longest lash is, how far it curls,
   and how heavy a stroke is. */
export const EFFECTS = {
  none: { count: 0, fan: 1, spread: 0, length: 0, curl: 0, width: 0 },
  classic: { count: 30, fan: 1, spread: 0, length: 120, curl: 0.42, width: 7.5 },
  d2: { count: 36, fan: 2, spread: 0.17, length: 135, curl: 0.46, width: 6.2 },
  d3: { count: 42, fan: 3, spread: 0.21, length: 150, curl: 0.5, width: 5.2 },
  d4: { count: 48, fan: 4, spread: 0.25, length: 166, curl: 0.54, width: 4.6 },
  d5: { count: 54, fan: 6, spread: 0.3, length: 182, curl: 0.58, width: 4.0 },
};

function strokes(name) {
  const e = EFFECTS[name];
  const out = [];
  if (!e.count) return out;
  const r = rand(name.length * 7919 + e.count);
  for (let i = 0; i < e.count; i++) {
    const t = 0.02 + (i / (e.count - 1)) * 0.95;
    const p = at(t);
    const bx = p.x, by = p.y, tx = p.tx, ty = p.ty;
    const nx = ty, ny = -tx; /* outward, away from the eye */
    const lift = 0.06 + 0.58 * Math.pow(t, 1.1); /* leans toward the outer corner */
    const profile = 0.42 + 0.7 * Math.sin(Math.PI * Math.pow(t, 0.8)) + 0.16 * t;
    for (let k = 0; k < e.fan; k++) {
      const off = e.fan === 1 ? 0 : (k / (e.fan - 1) - 0.5) * 2 * e.spread * (0.7 + 0.5 * t);
      const a = lift + off + (r() - 0.5) * 0.07;
      const len = e.length * profile * (0.84 + r() * 0.24) * (e.fan > 1 && (k === 0 || k === e.fan - 1) ? 0.9 : 1);
      const dx = nx * Math.cos(a) + tx * Math.sin(a);
      const dy = ny * Math.cos(a) + ty * Math.sin(a);
      const w = 0.8 + r() * 0.4;
      const ac = a - e.curl * 1.1; /* the tip curls back */
      const ex = nx * Math.cos(ac) + tx * Math.sin(ac);
      const ey = ny * Math.cos(ac) + ty * Math.sin(ac);
      out.push({ t, bx, by, dx, dy, ex, ey, len, w });
    }
  }
  return out;
}

/* A lash is a thin blade, wide at the root and tapering to a point. */
function blade(bx, by, cx, cy, x, y, w) {
  const ux = x - bx, uy = y - by;
  const l = Math.hypot(ux, uy) || 1;
  const nx = -uy / l, ny = ux / l;
  const h = w / 2;
  return (
    'M' + (bx + nx * h).toFixed(1) + ' ' + (by + ny * h).toFixed(1) +
    'Q' + (cx + nx * h * 0.35).toFixed(1) + ' ' + (cy + ny * h * 0.35).toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) +
    'Q' + (cx - nx * h * 0.35).toFixed(1) + ' ' + (cy - ny * h * 0.35).toFixed(1) + ' ' + (bx - nx * h).toFixed(1) + ' ' + (by - ny * h).toFixed(1) + 'Z'
  );
}

function pathOf(list, grow, width) {
  let d = '';
  for (const s of list) {
    /* each lash starts growing a little after the one before it, inner corner first */
    const g = Math.min(1, Math.max(0, grow * 1.7 - s.t * 0.7));
    if (g <= 0.001) continue;
    const L = s.len * g;
    const cx = s.bx + s.dx * L * 0.55;
    const cy = s.by + s.dy * L * 0.55;
    const x = s.bx + s.ex * L * 0.5 + s.dx * L * 0.5;
    const y = s.by + s.ey * L * 0.5 + s.dy * L * 0.5;
    d += blade(s.bx, s.by, cx, cy, x, y, (width || 2) * (0.7 + 0.3 * g) * (s.w || 1));
  }
  return d;
}

/* Her own lashes: always there, short and fine. */
function natural() {
  const list = [];
  const r = rand(4242);
  for (let i = 0; i < 46; i++) {
    const t = 0.03 + (i / 45) * 0.94;
    const p = at(t);
    const nx = p.ty, ny = -p.tx;
    const a = 0.05 + 0.5 * t + (r() - 0.5) * 0.12;
    const len = (36 + 40 * Math.sin(Math.PI * t)) * (0.8 + r() * 0.4);
    const dx = nx * Math.cos(a) + p.tx * Math.sin(a);
    const dy = ny * Math.cos(a) + p.ty * Math.sin(a);
    list.push({ t, bx: p.x, by: p.y, dx, dy, ex: dx, ey: dy, len, w: 0.8 + r() * 0.4 });
  }
  return list;
}

/* What makes it an eye: fibres and crypts in the iris, veins in the white,
   small lashes under the eye. Drawn once, seeded, the same every time. */
function decorate(root) {
  const r = rand(77);
  const fib = root.querySelector('[data-eye-fibres]');
  if (fib) {
    const out = ['', '', '', ''];
    for (let i = 0; i < 520; i++) {
      const ang = r() * Math.PI * 2;
      const r0 = 60 + r() * 8;
      const r1 = 96 + r() * 86;
      const wob = (r() - 0.5) * 0.07;
      const x0 = Math.cos(ang) * r0, y0 = Math.sin(ang) * r0;
      const x1 = Math.cos(ang + wob) * r1, y1 = Math.sin(ang + wob) * r1;
      const m = r1 > 150 ? 2 : r() < 0.5 ? 0 : r() < 0.6 ? 3 : 1;
      out[m] += blade(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, x1, y1, 1.4 + r() * 2.8);
    }
    ['f1', 'f2', 'f3', 'f4'].forEach((k, i) => fib.querySelector('[data-' + k + ']')?.setAttribute('d', out[i]));
  }
  const cr = root.querySelector('[data-eye-crypts]');
  if (cr) {
    let d = '';
    for (let i = 0; i < 46; i++) {
      const ang = r() * Math.PI * 2, rad = 112 + r() * 56;
      const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad;
      const l = 12 + r() * 20;
      d += blade(x, y, x + Math.cos(ang) * l * 0.5, y + Math.sin(ang) * l * 0.5, x + Math.cos(ang) * l, y + Math.sin(ang) * l, 7 + r() * 9);
    }
    cr.innerHTML = '<path d="' + d + '"></path>';
  }
  const vn = root.querySelector('[data-eye-veins]');
  if (vn) {
    let d = '';
    for (let i = 0; i < 16; i++) {
      const left = i % 2 === 0;
      const sx = left ? 170 + r() * 50 : 1030 - r() * 40;
      const sy = (left ? 420 : 370) + (r() - 0.5) * 120;
      const ex = left ? 330 + r() * 160 : 880 - r() * 150;
      const ey = sy + (r() - 0.5) * 120;
      d += 'M' + sx.toFixed(0) + ' ' + sy.toFixed(0) +
        'C' + ((sx + ex) / 2 + (r() - 0.5) * 40).toFixed(0) + ' ' + (sy + (r() - 0.5) * 50).toFixed(0) + ' ' +
        ((sx + ex) / 2 + (r() - 0.5) * 40).toFixed(0) + ' ' + (ey + (r() - 0.5) * 50).toFixed(0) + ' ' + ex.toFixed(0) + ' ' + ey.toFixed(0);
      vn.setAttribute('stroke-width', '1.3');
    }
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    vn.appendChild(p);
  }
  const low = root.querySelector('[data-eye-lower]');
  if (low) {
    let d = '';
    const P = [[1060, 360], [900, 590], [340, 640], [150, 410]];
    for (let i = 0; i < 26; i++) {
      const t = 0.1 + (i / 25) * 0.8, u = 1 - t;
      const x = u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0];
      const y = u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1];
      const len = 20 + 22 * Math.sin(Math.PI * t) + r() * 8;
      const ang = Math.PI / 2 + (t - 0.55) * 0.9 + (r() - 0.5) * 0.25;
      const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
      d += blade(x, y, x + (x1 - x) * 0.5, y + (y1 - y) * 0.5 + 2, x1, y1, 3.2);
    }
    low.setAttribute('d', d);
  }
}

export function mount(root) {
  const lashes = root.querySelector('[data-eye-lashes]');
  const shade = root.querySelector('[data-eye-shade]');
  const base = root.querySelector('[data-eye-natural]');
  if (!lashes) return;
  if (base) base.setAttribute('d', pathOf(natural(), 1, 4.2));
  decorate(root);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current = 'none';
  let list = strokes(current);
  let frame = 0;
  const cache = {};
  const get = (n) => (cache[n] = cache[n] || strokes(n));

  let wNow = EFFECTS.classic.width;
  const draw = (l, g) => {
    const d = pathOf(l, g, wNow);
    lashes.setAttribute('d', d);
    if (shade) shade.setAttribute('d', d);
  };
  const ease = (x) => 1 - Math.pow(1 - x, 3);

  function setWidth(name) {
    if (EFFECTS[name].width) wNow = EFFECTS[name].width;
  }

  function go(name) {
    if (name === current) return Promise.resolve();
    const from = list;
    const to = get(name);
    cancelAnimationFrame(frame);
    current = name;
    list = to;
    if (reduce) {
      setWidth(name);
      draw(to, 1);
      return Promise.resolve();
    }
    return new Promise((done) => {
      const t0 = performance.now();
      const out = 260, grow = 900;
      let swapped = false;
      const tick = (now) => {
        const dt = now - t0;
        if (dt < out) {
          draw(from, 1 - ease(dt / out));
        } else {
          if (!swapped) {
            swapped = true;
            setWidth(name);
          }
          const g = Math.min(1, (dt - out) / grow);
          draw(to, ease(g));
          if (g >= 1) return done();
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
  }

  setWidth('classic');

  /* The gaze: the iris and pupil slide toward the pointer, a touch ahead of the
     highlight, so the eye turns rather than the picture shifting. */
  const iris = root.querySelector('[data-eye-iris]');
  const pupil = root.querySelector('[data-eye-pupil]');
  const spec = root.querySelector('[data-eye-spec]');
  const ir = root.querySelector('[data-eye-ir]');
  let gx = 0, gy = 0, tx = 0, ty = 0, pr = 1, tp = 1, raf2 = 0;
  const loop = () => {
    gx += (tx - gx) * 0.14;
    gy += (ty - gy) * 0.14;
    pr += (tp - pr) * 0.12;
    if (iris) iris.setAttribute('transform', 'translate(' + (610 + gx * 105).toFixed(1) + ' ' + (385 + gy * 52).toFixed(1) + ')');
    if (pupil) pupil.setAttribute('transform', 'translate(' + (gx * 9).toFixed(1) + ' ' + (gy * 5).toFixed(1) + ') scale(' + pr.toFixed(3) + ')');
    if (ir) ir.setAttribute('transform', 'translate(' + (gx * -3).toFixed(1) + ' ' + (gy * -2).toFixed(1) + ')');
    if (spec) spec.setAttribute('transform', 'translate(' + (gx * -42).toFixed(1) + ' ' + (gy * -22).toFixed(1) + ')');
    if (Math.abs(tx - gx) + Math.abs(ty - gy) + Math.abs(tp - pr) > 0.002) raf2 = requestAnimationFrame(loop);
    else raf2 = 0;
  };
  const look = (x, y) => {
    tx = Math.max(-1, Math.min(1, x));
    ty = Math.max(-1, Math.min(1, y));
    if (!raf2) raf2 = requestAnimationFrame(loop);
  };
  const focus = (on) => {
    tp = on ? 0.82 : 1;
    if (!raf2) raf2 = requestAnimationFrame(loop);
  };
  return { go, effects: Object.keys(EFFECTS), look, focus };
}
