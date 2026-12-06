/*
 * The eye: an illustration of an eye whose upper lashes are drawn as strokes
 * along the lid, and redrawn for each effect — none, classic, 2D, 3D, 4D.
 * One <path> holds every stroke, so a frame is one write. Switching an effect
 * lets the old lashes shrink to the lid and the new ones grow out of it from
 * the inner corner to the outer one.
 */

const LID = { p0: [96, 214], p1: [190, 70], p2: [410, 40], p3: [548, 176] };

function bez(t) {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [
    a * LID.p0[0] + b * LID.p1[0] + c * LID.p2[0] + d * LID.p3[0],
    a * LID.p0[1] + b * LID.p1[1] + c * LID.p2[1] + d * LID.p3[1],
  ];
}
function tan(t) {
  const u = 1 - t;
  const x = 3 * u * u * (LID.p1[0] - LID.p0[0]) + 6 * u * t * (LID.p2[0] - LID.p1[0]) + 3 * t * t * (LID.p3[0] - LID.p2[0]);
  const y = 3 * u * u * (LID.p1[1] - LID.p0[1]) + 6 * u * t * (LID.p2[1] - LID.p1[1]) + 3 * t * t * (LID.p3[1] - LID.p2[1]);
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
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
  classic: { count: 34, fan: 1, spread: 0, length: 40, curl: 0.4, width: 2.3 },
  d2: { count: 40, fan: 2, spread: 0.17, length: 44, curl: 0.42, width: 2 },
  d3: { count: 44, fan: 3, spread: 0.21, length: 50, curl: 0.46, width: 1.85 },
  d4: { count: 50, fan: 5, spread: 0.26, length: 58, curl: 0.5, width: 1.65 },
};

function strokes(name) {
  const e = EFFECTS[name];
  const out = [];
  if (!e.count) return out;
  const r = rand(name.length * 7919 + e.count);
  for (let i = 0; i < e.count; i++) {
    const t = 0.03 + (i / (e.count - 1)) * 0.94;
    const [bx, by] = bez(t);
    const [tx, ty] = tan(t);
    const nx = ty, ny = -tx; /* outward, away from the eye */
    const lift = 0.1 + 0.78 * Math.pow(t, 1.15); /* turns outward toward the corner */
    const profile = 0.5 + 0.62 * Math.sin(Math.PI * Math.pow(t, 0.72)) + 0.18 * t;
    for (let k = 0; k < e.fan; k++) {
      const off = e.fan === 1 ? 0 : (k / (e.fan - 1) - 0.5) * 2 * e.spread * (0.7 + 0.5 * t);
      const a = lift + off + (r() - 0.5) * 0.06;
      const len = e.length * profile * (0.86 + r() * 0.2) * (e.fan > 1 && (k === 0 || k === e.fan - 1) ? 0.9 : 1);
      const dx = nx * Math.cos(a) + tx * Math.sin(a);
      const dy = ny * Math.cos(a) + ty * Math.sin(a);
      const ac = a - e.curl * 0.55; /* the tip turns back toward the vertical */
      const ex = nx * Math.cos(ac) + tx * Math.sin(ac);
      const ey = ny * Math.cos(ac) + ty * Math.sin(ac);
      out.push({ t, bx, by, dx, dy, ex, ey, len });
    }
  }
  return out;
}

function pathOf(list, grow) {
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
    d += 'M' + s.bx.toFixed(1) + ' ' + s.by.toFixed(1) + 'Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
}

/* The natural lower lashes and the bare upper ones: always there, small. */
function natural() {
  const list = [];
  const r = rand(4242);
  for (let i = 0; i < 26; i++) {
    const t = 0.04 + (i / 25) * 0.92;
    const [bx, by] = bez(t);
    const [tx, ty] = tan(t);
    const nx = ty, ny = -tx;
    const a = 0.1 + 0.7 * t + (r() - 0.5) * 0.08;
    const len = (9 + 11 * Math.sin(Math.PI * t)) * (0.85 + r() * 0.3);
    const dx = nx * Math.cos(a) + tx * Math.sin(a);
    const dy = ny * Math.cos(a) + ty * Math.sin(a);
    list.push({ t, bx, by, dx, dy, ex: dx, ey: dy, len });
  }
  return list;
}

export function mount(root) {
  const lashes = root.querySelector('[data-eye-lashes]');
  const base = root.querySelector('[data-eye-natural]');
  if (!lashes) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (base) base.setAttribute('d', pathOf(natural(), 1));

  let current = 'none';
  let list = strokes(current);
  let frame = 0;
  const cache = {};
  const get = (n) => (cache[n] = cache[n] || strokes(n));

  const draw = (l, g) => lashes.setAttribute('d', pathOf(l, g));
  const ease = (x) => 1 - Math.pow(1 - x, 3);

  function setWidth(name) {
    const w = EFFECTS[name].width;
    if (w) lashes.setAttribute('stroke-width', String(w));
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
