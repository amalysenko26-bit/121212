/*
 * The eye: a real photograph, with the lash extensions drawn over its upper
 * lid. One <path> holds every lash, so a frame is one write. Switching an
 * effect lets the old lashes shrink to the lid and the new ones grow out of it
 * from the inner corner to the outer one. The photograph itself is "own lashes".
 */

/* The lash line of the photograph (1200 x 851), inner corner to outer corner. */
const MARGIN = [
  [92, 462], [108, 412], [148, 334], [200, 272], [280, 240], [400, 228], [500, 228],
  [600, 238], [700, 246], [780, 264], [850, 292], [910, 332], [960, 382], [1010, 432],
  [1060, 482], [1104, 514],
];

/* Catmull-Rom through the points, then walked by arc length. */
const LINE = (() => {
  const P = MARGIN;
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let s = 0; s < 24; s++) {
      const t = s / 24, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(P[P.length - 1]);
  const acc = [0];
  for (let i = 1; i < out.length; i++) acc.push(acc[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { out, acc, total: acc[acc.length - 1] };
})();

function at(t) {
  const d = Math.min(1, Math.max(0, t)) * LINE.total;
  let i = 1;
  while (i < LINE.acc.length - 1 && LINE.acc[i] < d) i++;
  const a = LINE.out[i - 1], b = LINE.out[i];
  const k = (d - LINE.acc[i - 1]) / ((LINE.acc[i] - LINE.acc[i - 1]) || 1);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l };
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
  classic: { count: 38, fan: 1, spread: 0, length: 96, curl: 0.4, width: 4.4 },
  d2: { count: 44, fan: 2, spread: 0.17, length: 106, curl: 0.42, width: 3.8 },
  d3: { count: 48, fan: 3, spread: 0.21, length: 118, curl: 0.5, width: 3.3 },
  d4: { count: 54, fan: 4, spread: 0.25, length: 130, curl: 0.54, width: 3.0 },
  d5: { count: 58, fan: 6, spread: 0.3, length: 142, curl: 0.58, width: 2.6 },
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
    const lift = 0.1 + 0.66 * Math.pow(t, 1.1); /* leans toward the outer corner */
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

export function mount(root) {
  const lashes = root.querySelector('[data-eye-lashes]');
  const shade = root.querySelector('[data-eye-shade]');
  if (!lashes) return;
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
  return { go, effects: Object.keys(EFFECTS) };
}
