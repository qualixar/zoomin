// path.mjs: small 2D and 3D helpers for outlines, curves and timing. Angles are in degrees everywhere.
export const RAD = Math.PI / 180;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t);
export const wrap = (a, n = 360) => ((a % n) + n) % n;
/** 0 before a, 1 after b, with a soft start and stop. */
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export const add = (a, b) => a.map((v, i) => v + b[i]);
export const sub = (a, b) => a.map((v, i) => v - b[i]);
export const mul = (a, s) => a.map((v) => v * s);
export const dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0);
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(...a);
export const unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };

// ---------- 2D outlines: lists of [x, y] ----------
export const circle = (r, n = 64, [cx, cy] = [0, 0]) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI)]);
export const arc = (r, from, to, n = 24, [cx, cy] = [0, 0]) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + ((to - from) * i) / n) * RAD; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
export const rect = (w, d, r = 0, [cx, cy] = [0, 0], n = 6) => {
  const x = w / 2, y = d / 2, q = Math.min(r, x, y);
  if (q <= 0) return [[cx - x, cy - y], [cx + x, cy - y], [cx + x, cy + y], [cx - x, cy + y]];
  return [[x - q, y - q, 0], [-x + q, y - q, 90], [-x + q, -y + q, 180], [x - q, -y + q, 270]].flatMap(([a, b, s]) => arc(q, s, s + 90, n, [cx + a, cy + b]));
};
export const area = (p) => p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + (x * b - a * y) / 2; }, 0);
export const ccw = (p) => (area(p) < 0 ? [...p].reverse() : p);
export const place = (p, [x, y], turn = 0) => { const c = Math.cos(turn * RAD), s = Math.sin(turn * RAD); return p.map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]); };
/** The tight outline round a set of points: good for links, levers and rods. hull([...circle(8), ...circle(4, 32, [60, 0])]) */
export function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const side = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => { const h = []; for (const q of list) { while (h.length > 1 && side(h[h.length - 2], h[h.length - 1], q) <= 1e-12) h.pop(); h.push(q); } return h.slice(0, -1); };
  return [...half(p), ...half([...p].reverse())];
}
/** Rounds the sharp corners of an outline by r. Corners flatter than `flat` degrees are left alone. */
export function roundCorners(poly, r, { n = 3, flat = 25, skip = () => false } = {}) {
  if (!(r > 0)) return poly;
  return poly.flatMap((b, i) => {
    const a = poly[(i + poly.length - 1) % poly.length], c = poly[(i + 1) % poly.length], u = sub(a, b), w = sub(c, b), lu = len(u), lw = len(w);
    if (lu < 1e-9 || lw < 1e-9 || skip(b, i)) return [b];
    const turn = 180 - Math.acos(clamp(dot(u, w) / (lu * lw), -1, 1)) / RAD; if (turn < flat) return [b];
    const d = Math.min(r, lu * 0.45, lw * 0.45), s = add(b, mul(u, d / lu)), e = add(b, mul(w, d / lw));
    return Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return b.map((v, j) => s[j] * (1 - t) ** 2 + 2 * v * t * (1 - t) + e[j] * t * t); });
  });
}
/** Moves an outline towards its inside (left of its direction) by d. */
export const inset = (poly, d) => poly.map((b, i) => {
  const a = poly[(i + poly.length - 1) % poly.length], c = poly[(i + 1) % poly.length], u = unit(sub(b, a)), w = unit(sub(c, b));
  const n1 = [-u[1], u[0]], n2 = [-w[1], w[0]], m = add(n1, n2), l = dot(m, m); if (l < 1e-6) return b;
  const k = Math.min(2 / l, 2.2); return [b[0] + m[0] * d * k, b[1] + m[1] * d * k];
});

// ---------- 3D paths ----------
/** Bends the corners of a path of points: how pipes and cables really run. */
export function bend(points, r, n = 10) {
  const out = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]], u = unit(sub(a, b)), w = unit(sub(c, b)), d = Math.min(r, len(sub(a, b)) * 0.48, len(sub(c, b)) * 0.48);
    const s = add(b, mul(u, d)), e = add(b, mul(w, d));
    for (let k = 0; k <= n; k++) { const t = k / n; out.push(b.map((v, j) => s[j] * (1 - t) ** 2 + 2 * v * t * (1 - t) + e[j] * t * t)); }
  }
  return [...out, points[points.length - 1]];
}
export const helix = (r, length, turns, n = 28, start = 0) => Array.from({ length: Math.ceil(turns * n) + 1 }, (_, i) => { const t = i / Math.ceil(turns * n), a = start * RAD + t * turns * 2 * Math.PI; return [r * Math.cos(a), r * Math.sin(a), t * length]; });
/** The point a fraction f (0 to 1) of the way along a path, measured by true length. */
export function along(path, f) {
  const seg = path.slice(1).map((p, i) => len(sub(p, path[i]))), total = seg.reduce((a, b) => a + b, 0); let d = clamp(f) * total;
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) return mix(path[i], path[i + 1], seg[i] ? clamp(d / seg[i]) : 0); d -= seg[i]; }
  return path[0];
}

// ---------- values over time ----------
/** A smooth curve through keys [[time, value or list], ...] that never overshoots a key.
 *  With `loop` (a duration), the end flows into the start with no jump. The last key must then equal the first. */
export function track(keys, t, { loop = 0 } = {}) {
  const K = keys.map(([k, v]) => [k, Array.isArray(v) ? v : [v]]), single = !Array.isArray(keys[0][1]);
  if (loop) t = K[0][0] + wrap(t - K[0][0], loop);
  let i = 0; while (i + 2 < K.length && t > K[i + 1][0]) i++;
  const [t0, a] = K[i], [t1, b] = K[i + 1] ?? K[i], h = t1 - t0; if (!(h > 0)) return single ? a[0] : a;
  const before = i ? K[i - 1] : loop ? [K[K.length - 2][0] - loop, K[K.length - 2][1]] : null, after = K[i + 2] ?? (loop ? [K[1][0] + loop, K[1][1]] : null), u = clamp((t - t0) / h);
  const gentle = (p, q) => (p * q <= 0 ? 0 : (2 * p * q) / (p + q));
  const out = a.map((v, j) => {
    const d = (b[j] - v) / h, m0 = before ? gentle((v - before[1][j]) / (t0 - before[0]), d) : 0, m1 = after ? gentle(d, (after[1][j] - b[j]) / (after[0] - t1)) : 0;
    return (2 * u ** 3 - 3 * u * u + 1) * v + (u ** 3 - 2 * u * u + u) * h * m0 + (-2 * u ** 3 + 3 * u * u) * b[j] + (u ** 3 - u * u) * h * m1;
  });
  return single ? out[0] : out;
}
