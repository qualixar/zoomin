// shapes.mjs: solid parts from plain numbers. Every shape is a closed solid { v: [[x,y,z]...], f: [[i,j,k,...]...], cut: [face numbers on a cut surface] }.
// Turning shapes are built round their own Z axis. A part's `axis: 'x'` lays that Z along X when it is placed.
import { RAD, circle, rect, area, ccw, inset, roundCorners, helix, bend, sub, add, mul, dot, cross, unit, len, hull } from './path.mjs';

const mesh = (v, f, cut = [], turned = null) => ({ v, f, cut, turned });
/** Glues shapes into one part. They may overlap. */
export const join = (...list) => { const all = list.flat(), out = all.reduce((m, s) => { const n = m.v.length, k = m.f.length; return mesh([...m.v, ...s.v], [...m.f, ...s.f.map((q) => q.map((i) => i + n))], [...m.cut, ...(s.cut ?? []).map((i) => i + k)]); }, mesh([], [])); out.turned = all.every((s) => s.turned) ? all[0].turned : null; return out; };
export const move = (s, [x = 0, y = 0, z = 0]) => mesh(s.v.map((p) => [p[0] + x, p[1] + y, p[2] + z]), s.f, s.cut, x || y ? null : s.turned);
export function spin(s, axis, deg) {
  const c = Math.cos(deg * RAD), n = Math.sin(deg * RAD), k = { x: [1, 2], y: [2, 0], z: [0, 1] }[axis];
  return mesh(s.v.map((p) => { const q = [...p]; q[k[0]] = p[k[0]] * c - p[k[1]] * n; q[k[1]] = p[k[0]] * n + p[k[1]] * c; return q; }), s.f, s.cut);
}
/** Copies of a shape round the Z axis. */
export const around = (s, count, from = 0) => join(Array.from({ length: count }, (_, i) => spin(s, 'z', from + (i / count) * 360)));
export const flip = (s, axis) => { const i = 'xyz'.indexOf(axis); return mesh(s.v.map((p) => p.map((v, j) => (j === i ? -v : v))), s.f.map((q) => [...q].reverse()), s.cut); };
/** Lays a shape built along Z along X or Y instead. An outline [a, b] becomes [y, z] for X and [z, x] for Y. */
export const lay = (s, axis) => (axis === 'x' ? mesh(s.v.map(([x, y, z]) => [z, x, y]), s.f, s.cut, s.turned && 'x') : axis === 'y' ? mesh(s.v.map(([x, y, z]) => [y, z, x]), s.f, s.cut, s.turned && 'y') : s);

/** Splits a flat outline with holes into triangles (ear clipping). Outline counter-clockwise, holes clockwise. Returns index triples into [outline, ...holes].flat(). */
export function triangulate(outline, holes = []) {
  const pts = [outline, ...holes].flat(), side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let ring = outline.map((_, i) => i), at = outline.length;
  const loops = holes.map((h) => { const r = h.map((_, i) => at + i); at += h.length; return r; }).sort((a, b) => Math.max(...b.map((i) => pts[i][0])) - Math.max(...a.map((i) => pts[i][0])));
  const crosses = (a, b, c, d) => side(a, b, c) * side(a, b, d) < -1e-14 && side(c, d, a) * side(c, d, b) < -1e-14;
  loops.forEach((loop, li) => { // bridge each hole to the ring along the shortest line that meets nothing
    const edges = [ring, ...loops.slice(li)].flatMap((r) => r.map((i, k) => [i, r[(k + 1) % r.length]])); let best = null;
    const right = loop.reduce((m, i) => (pts[i][0] > pts[m][0] ? i : m)), order = ring.map((i, k) => [k, len(sub(pts[i], pts[right]))]).sort((a, b) => a[1] - b[1]);
    for (const [k] of order) if (!edges.some(([p, q]) => crosses(pts[ring[k]], pts[right], pts[p], pts[q]))) { best = k; break; }
    if (best === null) throw new Error('A hole crosses the outline or another hole.');
    const s = loop.indexOf(right), turned = [...loop.slice(s), ...loop.slice(0, s)]; ring = [...ring.slice(0, best + 1), ...turned, right, ...ring.slice(best)];
  });
  const out = []; let guard = ring.length * ring.length;
  for (let i = 0; ring.length > 3 && guard-- > 0; ) {
    const n = ring.length, a = ring[(i + n - 1) % n], b = ring[i % n], c = ring[(i + 1) % n], A = pts[a], B = pts[b], C = pts[c], s = side(A, B, C);
    const ear = s > 1e-13 && !ring.some((q) => { if (q === a || q === b || q === c) return false; const P = pts[q]; if ([A, B, C].some((v) => v[0] === P[0] && v[1] === P[1])) return false; return side(A, B, P) >= -1e-13 && side(B, C, P) >= -1e-13 && side(C, A, P) >= -1e-13; });
    if (ear || Math.abs(s) <= 1e-13) { if (ear) out.push([a, b, c]); ring.splice(i % n, 1); i = Math.max(0, (i % n) - 1); guard = ring.length * ring.length; } else i = (i + 1) % n;
  }
  if (ring.length === 3) out.push(ring); return out;
}

/** Pushes an outline up from z = 0 to z = h. holes: list of outlines. bevel: small chamfer that catches light. twist: degrees over the height. taper: size at the top. */
export function plate(outline, h, { holes = [], bevel = Math.min(h * 0.08, 0.6), twist = 0, taper = 1, z = 0 } = {}) {
  const loops = [ccw(outline), ...holes.map((q) => [...ccw(q)].reverse())], b = Math.min(bevel, h * 0.45), small = b > 0 ? loops.map((q) => inset(q, b)) : loops;
  const cuts = Math.max(1, Math.ceil(Math.abs(twist) / 4)), rows = [...(b > 0 ? [[0, small]] : []), ...Array.from({ length: cuts + 1 }, (_, i) => [b + ((h - 2 * b) * i) / cuts, loops]), ...(b > 0 ? [[h, small]] : [])];
  const v = [], n = loops.flat().length;
  for (const [y, set] of rows) { const a = (twist * RAD * y) / h, s = 1 + (taper - 1) * (y / h), c = Math.cos(a) * s, d = Math.sin(a) * s; for (const [px, py] of set.flat()) v.push([px * c - py * d, px * d + py * c, z + y]); }
  const f = [], caps = triangulate(small[0], small.slice(1)), top = (rows.length - 1) * n;
  f.push(...caps.map((t) => [...t].reverse()), ...caps.map((t) => t.map((i) => i + top)));
  for (let r = 0; r < rows.length - 1; r++) { let at = r * n; for (const q of loops) { q.forEach((_, i) => { const j = (i + 1) % q.length; f.push([at + i, at + j, at + j + n, at + i + n]); }); at += q.length; } }
  return mesh(v, f);
}

/** Turns a half-section [[r, z], ...] round Z, like a lathe. `bore` drills a hole down the middle.
 *  `from`/`to` in degrees leave a slice open, so the inside can be seen. The cut faces are marked. */
export function lathe(section, { bore = 0, seg = 72, bevel = 0.4, from = 0, to = 360, loop = false } = {}) {
  let p = section.map(([r, z]) => [Math.max(r, bore), z]);
  if (!loop) p = [[bore, p[0][1]], ...p, [bore, p[p.length - 1][1]]];
  p = p.filter((q, i) => len(sub(q, p[(i + p.length - 1) % p.length])) > 1e-9); if (area(p) < 0) p.reverse();
  p = roundCorners(p, bevel, { n: 2, skip: (q) => q[0] < 1e-9 });
  const whole = to - from >= 360 - 1e-9, steps = whole ? seg : Math.max(3, Math.ceil((seg * (to - from)) / 360)), v = [], id = [];
  for (let i = 0; i < (whole ? steps : steps + 1); i++) { const a = (from + ((to - from) * i) / steps) * RAD; id.push(p.map(([r, z], k) => { if (r < 1e-9 && i) return id[0][k]; v.push([r * Math.cos(a), r * Math.sin(a), z]); return v.length - 1; })); }
  const f = []; for (let i = 0; i < steps; i++) { const a = id[i], b = id[(i + 1) % id.length]; p.forEach((_, k) => { const m = (k + 1) % p.length, q = [a[k], b[k], b[m], a[m]].filter((x, j, l) => l.indexOf(x) === j); if (q.length > 2) f.push(q); }); }
  const cut = []; if (!whole) { const t = triangulate(p); for (const [row, back] of [[id[0], false], [id[id.length - 1], true]]) for (const q of t) { cut.push(f.length); f.push((back ? [...q].reverse() : q).map((i) => row[i])); } }
  return mesh(v, f, cut, 'z');
}

/** Carries an outline along a path: pipes, wires, threads, springs. scale: list of sizes, one per path point. */
export function sweep(outline, path, { closed = false, scale = null, up = null } = {}) {
  const o = ccw(outline), n = o.length, P = path.filter((q, i) => !i || len(sub(q, path[i - 1])) > 1e-9), last = P.length - 1;
  const dir = P.map((q, i) => unit(sub(P[closed ? (i + 1) % P.length : Math.min(last, i + 1)], P[closed ? (i + last) % P.length : Math.max(0, i - 1)]))), v = [];
  let N = unit(cross(Math.abs(dir[0][2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], dir[0]));
  P.forEach((q, i) => { const T = dir[i]; if (up) N = unit(cross(up, T)); else N = unit(sub(N, mul(T, dot(N, T)))); const B = cross(T, N), k = scale ? scale[Math.min(i, scale.length - 1)] : 1; for (const [a, b] of o) v.push(add(q, add(mul(N, a * k), mul(B, b * k)))); });
  const f = []; for (let i = 0; i < (closed ? P.length : last); i++) { const a = i * n, b = ((i + 1) % P.length) * n; o.forEach((_, k) => { const m = (k + 1) % n; f.push([a + k, a + m, b + m, b + k]); }); }
  if (!closed) { const t = triangulate(o); f.push(...t.map((q) => [...q].reverse()), ...t.map((q) => q.map((i) => i + last * n))); }
  return mesh(v, f);
}

// ---------- soft and living shapes ----------
/** Moves every point of a shape: bumps, dents, folds. fn([x, y, z]) returns the new point. */
export const deform = (s, fn) => mesh(s.v.map(fn), s.f, s.cut);
/** A soft tube of changing thickness through a few points: a stomach, a vein, an arm, a root.
 *  radii: one for each point. wall: makes it hollow. open: degrees left out, so the inside shows (the gap faces `face`).
 *  squeeze(t, angle) returns a size, 1 for none, with t from 0 to 1 along the tube: use it for waves that travel. */
export function organ(points, radii, { wall = 0, open = 0, face = [0, -1, 0], steps = 72, seg = 48, squeeze = () => 1, cap = true } = {}) {
  const at = (list, t) => { const x = t * (list.length - 1), i = Math.min(list.length - 2, Math.floor(x)), u = x - i, g = (k) => list[Math.max(0, Math.min(list.length - 1, k))], h = (a, b, c, d) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3); const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return Array.isArray(b) ? b.map((_, k) => h(a[k], b[k], c[k], d[k])) : h(a, b, c, d); };
  const P = Array.from({ length: steps + 1 }, (_, i) => at(points, i / steps)), R = Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps, end = cap && !wall ? Math.sqrt(Math.max(1e-4, 1 - Math.max(0, 1 - Math.min(t, 1 - t) * steps / 5) ** 2)) : 1; return Math.max(1e-3, at(radii, t)) * end; });
  const T = P.map((_, i) => unit(sub(P[Math.min(steps, i + 1)], P[Math.max(0, i - 1)]))), whole = !open, n = whole ? seg : seg + 1, layers = wall ? 2 : 1, v = [], f = [], cut = []; let N = unit(sub(face, mul(T[0], dot(face, T[0]))));
  P.forEach((p, i) => { N = unit(sub(N, mul(T[i], dot(N, T[i])))); const B = cross(T[i], N); for (let l = 0; l < layers; l++) for (let k = 0; k < n; k++) { const q = ((open / 2 + ((360 - open) * k) / seg) * RAD), r = Math.max(0.2 * R[i], R[i] * squeeze(i / steps, q / RAD) - l * wall); v.push(add(p, add(mul(N, r * Math.cos(q)), mul(B, r * Math.sin(q))))); } });
  const id = (i, l, k) => (i * layers + l) * n + (whole ? k % n : k), last = whole ? n : n - 1;
  for (let i = 0; i < steps; i++) for (let k = 0; k < last; k++) { f.push([id(i, 0, k), id(i, 0, k + 1), id(i + 1, 0, k + 1), id(i + 1, 0, k)]); if (wall) f.push([id(i, 1, k), id(i + 1, 1, k), id(i + 1, 1, k + 1), id(i, 1, k + 1)]); }
  const side = (q, flip) => { cut.push(f.length); f.push(flip ? [...q].reverse() : q); };
  if (wall) { for (let k = 0; k < last; k++) { f.push([id(0, 0, k), id(0, 1, k), id(0, 1, k + 1), id(0, 0, k + 1)], [id(steps, 0, k), id(steps, 0, k + 1), id(steps, 1, k + 1), id(steps, 1, k)]); } if (!whole) for (let i = 0; i < steps; i++) { side([id(i, 0, 0), id(i + 1, 0, 0), id(i + 1, 1, 0), id(i, 1, 0)], false); side([id(i, 0, seg), id(i + 1, 0, seg), id(i + 1, 1, seg), id(i, 1, seg)], true); } }
  else for (const [i, flip] of [[0, true], [steps, false]]) { const ring = Array.from({ length: n }, (_, k) => id(i, 0, k)), c = v.length; v.push(P[i]); for (let k = 0; k < n; k++) { const q = [ring[k], ring[(k + 1) % n], c]; f.push(flip ? q.reverse() : q); } }
  if (!wall && !whole) { for (let i = 0; i < steps; i++) side([id(i, 0, 0), id(i + 1, 0, 0), id(i + 1, 0, seg), id(i, 0, seg)], false); }
  return mesh(v, f, cut);
}
/** A lumpy ball: cells, stones, fruit, organs. bumps: how deep, scale: how many. Always the same for the same seed. */
export function blob(r, { bumps = 0.08, scale = 2.2, seed = 1, stretch = [1, 1, 1], seg = 56 } = {}) {
  const w = [1, 2, 3, 4].map((k) => { const h = (n) => { const x = Math.sin(seed * 91.7 + k * 37.3 + n * 17.9) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }; return { d: unit([h(1), h(2), h(3) + 0.01]), p: h(4) * 6, s: scale * (0.6 + 0.35 * k) }; });
  return deform(ball(r, { seg, rings: Math.round(seg / 2) }), (p) => { const u = unit(p), k = 1 + bumps * w.reduce((t, { d, p: q, s }) => t + Math.sin(dot(u, d) * s * 2 + q), 0) / 2; return p.map((x, i) => x * k * stretch[i]); });
}

// ---------- everyday parts ----------
export const cyl = (r, h, { bore = 0, seg = 64, bevel = Math.min(0.5, h * 0.12, r * 0.12), z = 0, from = 0, to = 360 } = {}) => lathe([[r, z], [r, z + h]], { bore, seg, bevel, from, to });
export const box = (w, d, h, { round = 0, bevel = Math.min(w, d, h) * 0.05, z = 0, holes = [] } = {}) => plate(rect(w, d, round), h, { bevel, z, holes });
export const ball = (r, { seg = 48, rings = 24 } = {}) => lathe(Array.from({ length: rings + 1 }, (_, i) => { const a = (-90 + (180 * i) / rings) * RAD; return [i % rings ? r * Math.cos(a) : 0, r * Math.sin(a)]; }), { seg, bevel: 0 });
export const tube = (path, r, { wall = 0, seg = 20, bendR = 0, closed = false } = {}) => { const p = bendR ? bend(path, bendR) : path; return wall ? pipe(p, r, wall, seg) : sweep(circle(r, seg), p, { closed }); };
/** A hollow pipe with open ends. */
function pipe(path, r, wall, seg) {
  const a = sweep(circle(r, seg), path), b = sweep(circle(r - wall, seg), path), caps = 2 * (seg - 2), n = a.v.length, last = n - seg, keep = (m) => m.f.slice(0, m.f.length - caps), ends = [];
  for (let k = 0; k < seg; k++) { const m = (k + 1) % seg; ends.push([k, n + k, n + m, m], [last + k, last + m, n + last + m, n + last + k]); }
  return mesh([...a.v, ...b.v], [...keep(a), ...keep(b).map((q) => q.map((i) => i + n).reverse()), ...ends]);
}
export const spring = ({ r, wire, turns, length, seg = 10, start = 0 }) => sweep(circle(wire, seg), helix(r, length, turns, 28, start));
export const bolt = ({ r, length, head = r * 1.7, headH = r * 1.2, hex = true, thread = true }) => {
  const top = hex ? plate(circle(head * 1.1, 6), headH, { bevel: headH * 0.12, z: length }) : lathe([[head, length], [head, length + headH]], { seg: 40, bevel: headH * 0.15 });
  const rows = thread ? Math.max(4, Math.round(length / (r * 0.45))) : 1, shank = thread ? Array.from({ length: rows * 2 + 1 }, (_, i) => [i % 2 ? r * 0.86 : r, (i / (rows * 2)) * length]) : [[r, 0], [r, length]];
  return join(lathe(shank, { seg: 32, bevel: 0 }), top);
};
/** A flat link with a round eye at each end, `length` apart, from [0,0] to [length, 0]. */
export const link = ({ length, r1, r2 = r1, bore1 = 0, bore2 = bore1, h, waist = 0.62, bevel }) => {
  const w1 = r1 * waist, w2 = r2 * waist, a1 = Math.asin(w1 / r1) / RAD, a2 = Math.asin(w2 / r2) / RAD;
  const o = [...Array.from({ length: 41 }, (_, i) => { const a = (a1 + ((360 - 2 * a1) * i) / 40) * RAD; return [r1 * Math.cos(a), r1 * Math.sin(a)]; }), ...Array.from({ length: 41 }, (_, i) => { const a = (180 + a2 + ((360 - 2 * a2) * i) / 40) * RAD; return [length + r2 * Math.cos(a), r2 * Math.sin(a)]; })];
  return plate(o, h, { bevel, holes: [bore1 && circle(bore1, 40), bore2 && circle(bore2, 40, [length, 0])].filter(Boolean) });
};
export { hull, circle, rect };

// ---------- gears: true involute teeth ----------
/** One gear outline. A gear and its partner must share the same module. Tooth 0 is centred on +X. */
export function gearOutline({ teeth: N, module: m, pressure = 20, backlash = 0.04 * m, inside = false, steps = 6 }) {
  const rp = (N * m) / 2, a = pressure * RAD, rb = rp * Math.cos(a), tip = rp + (inside ? 1.25 : 1) * m, root = rp - (inside ? 1 : 1.25) * m, inv = (x) => Math.tan(x) - x;
  const half = (Math.PI * m) / 4 / rp + (inside ? backlash : -backlash) / (2 * rp) + inv(a), width = (r) => (r <= rb ? half : half - inv(Math.acos(rb / r)));
  const lo = Math.max(root, Math.min(rb, tip)), flank = Array.from({ length: steps + 1 }, (_, i) => { const r = lo + ((tip - lo) * i) / steps; return [r, Math.max(width(r), 0.02 / N)]; }), out = [];
  const rim = (r, from, to, n) => Array.from({ length: n }, (_, i) => [r, from + ((to - from) * (i + 1)) / (n + 1)]);
  for (let k = 0; k < N; k++) {
    const c = (k / N) * 2 * Math.PI, next = ((k + 1) / N) * 2 * Math.PI, base = flank[0][1], low = lo > root + 1e-9 ? [[root, base]] : [];
    const tooth = [...low.map(([r, w]) => [r, -w]), ...flank.map(([r, w]) => [r, -w]), ...rim(tip, -flank[steps][1], flank[steps][1], 1), ...[...flank].reverse(), ...low];
    out.push(...tooth.map(([r, w]) => [r, c + w]), ...rim(root, c + base, next - base, 2));
  }
  return out.map(([r, q]) => [r * Math.cos(q), r * Math.sin(q)]);
}
export const pitchRadius = (teeth, module) => (teeth * module) / 2;
/** A solid gear. `web` makes the disc thinner between rim and hub, `windows` cuts round holes in it, `helix` slants the teeth. */
export function gear({ teeth, module, width, bore = 0, hub = 0, hubWidth = width, windows = 0, helix: slant = 0, pressure, backlash, bevel = module * 0.12 }) {
  const rp = pitchRadius(teeth, module), root = rp - 1.25 * module, twist = slant ? (Math.tan(slant * RAD) * width) / rp / RAD : 0, holes = bore ? [circle(bore, 48)] : [];
  const inner = Math.max(hub, bore * 1.5), room = root - module - inner, wr = windows ? Math.min(room * 0.36, ((inner + room / 2) * Math.sin(Math.PI / windows)) * 0.72) : 0;
  if (wr > module * 0.4) for (let i = 0; i < windows; i++) { const q = (i / windows) * 2 * Math.PI, d = inner + room / 2 + module * 0.2; holes.push(circle(wr, 28, [d * Math.cos(q), d * Math.sin(q)])); }
  const body = plate(gearOutline({ teeth, module, pressure, backlash }), width, { holes, bevel, twist }), rise = (hubWidth - width) / 2;
  return hub && rise > 0 ? join(body, cyl(hub, rise + 0.01, { bore, z: width - 0.01, bevel: 0.2 }), cyl(hub, rise + 0.01, { bore, z: -rise, bevel: 0.2 })) : body;
}
/** A ring with teeth on the inside. rim: outer radius. */
export const ringGear = ({ teeth, module, width, rim, pressure, backlash, bevel = module * 0.12 }) => plate(circle(rim, 160), width, { bevel, holes: [gearOutline({ teeth, module, pressure, backlash, inside: true })] });
/** A straight toothed bar. Tooth spaces line up with x = 0. Pitch line at y = 0. */
export function rack({ teeth, module: m, width, back = 2.5 * m, pressure = 20, backlash = 0.04 * m }) {
  const p = Math.PI * m, t = Math.tan(pressure * RAD), w = p / 4 - backlash / 2, o = [];
  for (let i = 0; i < teeth; i++) { const c = (i - (teeth - 1) / 2) * p; o.push([c - w - 1.25 * m * t, -1.25 * m], [c - w + m * t, m], [c + w - m * t, m], [c + w + 1.25 * m * t, -1.25 * m]); }
  const x = (teeth * p) / 2; return plate([[-x, -back], ...[[x, -back], [x, -1.25 * m], ...o.reverse(), [-x, -1.25 * m]]], width, { bevel: m * 0.1 });
}
/** A cylinder with a raised spiral: screws, worms, augers. lead: how far one turn moves along. */
export function thread({ core, outer, lead, length, bore = 0, land = 0.32, seg = 36, hand = 1 }) {
  const h = outer - core, w = lead * land, turns = (length - lead * 0.9) / lead, path = helix(core, length - lead * 0.9, turns, seg).map(([x, y, z]) => [x, y * hand, z + lead * 0.45]);
  const v = [], n = 4, sizes = path.map((_, i) => Math.min(1, i / (seg / 3), (path.length - 1 - i) / (seg / 3))), f = [];
  path.forEach(([x, y, z], i) => { const u = unit([x, y, 0]), k = Math.max(0.02, sizes[i]); for (const [r, dz] of [[core - 0.3 * h, -w], [core + h * k, -w * 0.45], [core + h * k, w * 0.45], [core - 0.3 * h, w]]) v.push([u[0] * r, u[1] * r, z + dz]); });
  for (let i = 0; i < path.length - 1; i++) for (let k = 0; k < n; k++) { const m = (k + 1) % n, q = [i * n + k, (i + 1) * n + k, (i + 1) * n + m, i * n + m]; f.push(hand > 0 ? q : q.reverse()); }
  const a = [0, 1, 2, 3], b = a.map((i) => i + (path.length - 1) * n); f.push(...(hand > 0 ? [a, [...b].reverse()] : [[...a].reverse(), b]));
  return join(cyl(core, length, { bore, bevel: Math.min(0.4, core * 0.1) }), mesh(v, f));
}
