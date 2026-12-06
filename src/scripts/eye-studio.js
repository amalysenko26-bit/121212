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

const NS = 'http://www.w3.org/2000/svg';

export function mount(root) {
  const fx = root.querySelector('[data-eye-fx]');
  const base = root.querySelector('[data-eye-natural]');
  const rv = root.querySelector('[data-eye-rv]');
  if (!fx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (base) base.setAttribute('d', pathOf(natural(), 1, 4.2));

  /* Each effect is built once, as two still paths (a soft shade and the lashes) in
     its own group. Switching only fades one group and sweeps another in from the
     inner corner — nothing is redrawn while it plays, so it stays smooth. */
  const groups = {};
  function group(name) {
    if (groups[name]) return groups[name];
    const e = EFFECTS[name];
    const d = pathOf(strokes(name), 1, e.width);
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('opacity', '0');
    const sh = document.createElementNS(NS, 'path');
    sh.setAttribute('d', d);
    sh.setAttribute('fill', '#1e100c');
    sh.setAttribute('opacity', '0.22');
    sh.setAttribute('transform', 'translate(3 7)');
    const la = document.createElementNS(NS, 'path');
    la.setAttribute('d', d);
    la.setAttribute('fill', '#0f0806');
    g.appendChild(sh);
    g.appendChild(la);
    fx.appendChild(g);
    return (groups[name] = g);
  }

  let current = 'none';
  let frame = 0;
  const ease = (x) => 1 - Math.pow(1 - x, 3);

  function go(name) {
    if (name === current) return Promise.resolve();
    const from = groups[current];
    const to = name === 'none' ? null : group(name);
    cancelAnimationFrame(frame);
    current = name;
    Object.keys(groups).forEach((k) => {
      if (groups[k] !== from && groups[k] !== to) groups[k].setAttribute('opacity', '0');
    });
    if (reduce || !rv) {
      if (from) from.setAttribute('opacity', '0');
      if (to) {
        to.removeAttribute('clip-path');
        to.setAttribute('opacity', '1');
      }
      return Promise.resolve();
    }
    return new Promise((done) => {
      const t0 = performance.now();
      const T = 900;
      if (to) {
        to.setAttribute('clip-path', 'url(#e-rv)');
        to.setAttribute('opacity', '1');
        rv.setAttribute('width', '0');
      }
      const tick = (now) => {
        const k = Math.max(0, Math.min(1, (now - t0) / T));
        if (from) from.setAttribute('opacity', String(1 - ease(Math.min(1, k * 2))));
        if (to) rv.setAttribute('width', String((ease(k) * 1240).toFixed(1)));
        if (k >= 1) {
          if (to) to.removeAttribute('clip-path');
          if (from) from.setAttribute('opacity', '0');
          return done();
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
  }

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
  /* Build the lashes ahead of the first tap, while the browser is idle. */
  const warm = () => ['classic', 'd2', 'd3', 'd4', 'd5'].forEach(group);
  if ('requestIdleCallback' in window) requestIdleCallback(warm);
  else setTimeout(warm, 600);
  return { go, effects: Object.keys(EFFECTS), look, focus };
}
