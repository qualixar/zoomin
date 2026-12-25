// clash.mjs: measures real 3D overlap between solid parts. Used by scripts/check.mjs, not by the page.
// Plain 3D arithmetic in flat number arrays, because these lines run hundreds of millions of times.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.sqrt(dot(a, a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
import { apply, times, inverse } from './machine.mjs';

const SOLIDS = new WeakMap();
/** Gets a shape ready for fast questions: triangles and edge components in flat trees of boxes. */
export function solid(shape) {
  const hit = SOLIDS.get(shape); if (hit) return hit;
  const tri = [], ends = new Map();
  for (const q of shape.f) for (let i = 1; i + 1 < q.length; i++) { const t = [shape.v[q[0]], shape.v[q[i]], shape.v[q[i + 1]]], n = cross(sub(t[1], t[0]), sub(t[2], t[0])), l = len(n); if (l < 1e-12) continue; tri.push({ a: t[0], b: t[1], c: t[2], n: mul(n, 1 / l) }); }
  shape.f.forEach((q) => { const t = tri.length && normalOf(shape, q); q.forEach((a, i) => { const b = q[(i + 1) % q.length], k = a < b ? `${a}_${b}` : `${b}_${a}`, e = ends.get(k); if (e) { e.flat = e.flat && dot(e.n, t) > 0.9999; } else ends.set(k, { a, b, n: t, flat: true }); }); });
  const rawEdges = [...ends.values()].filter((e) => !e.flat), edges = rawEdges.map((e) => [shape.v[e.a], shape.v[e.b]]), used = [...new Set(shape.f.flat())].map((i) => shape.v[i]);
  const out = { tree: packTriTree(tri), edges, parts: packEdgeComponents(shape.v, rawEdges), points: used, count: tri.length };
  SOLIDS.set(shape, out); return out;
}
const normalOf = (s, q) => { let n = [0, 0, 0]; for (let i = 1; i + 1 < q.length; i++) n = add(n, cross(sub(s.v[q[i]], s.v[q[0]]), sub(s.v[q[i + 1]], s.v[q[0]]))); const l = len(n) || 1; return mul(n, 1 / l); };

function packTriTree(list) {
  if (!list.length) return { lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity], bounds: new Float64Array(6), left: new Int32Array(1), right: new Int32Array(1), count: new Int32Array(1), tris: new Float64Array(0), triBox: new Float64Array(0), raw: [] };
  const nodes = [], ordered = [];
  function build(arr) {
    let lx = Infinity, ly = Infinity, lz = Infinity, hx = -Infinity, hy = -Infinity, hz = -Infinity;
    for (let j = 0; j < arr.length; j++) { const { a, b, c } = arr[j]; if (a[0] < lx) lx = a[0]; if (b[0] < lx) lx = b[0]; if (c[0] < lx) lx = c[0]; if (a[0] > hx) hx = a[0]; if (b[0] > hx) hx = b[0]; if (c[0] > hx) hx = c[0]; if (a[1] < ly) ly = a[1]; if (b[1] < ly) ly = b[1]; if (c[1] < ly) ly = c[1]; if (a[1] > hy) hy = a[1]; if (b[1] > hy) hy = b[1]; if (c[1] > hy) hy = c[1]; if (a[2] < lz) lz = a[2]; if (b[2] < lz) lz = b[2]; if (c[2] < lz) lz = c[2]; if (a[2] > hz) hz = a[2]; if (b[2] > hz) hz = b[2]; if (c[2] > hz) hz = c[2]; }
    const idx = nodes.length; nodes.push({ lx, ly, lz, hx, hy, hz, l: 0, r: 0, c: 0 });
    if (arr.length <= 6) { nodes[idx].l = ordered.length; nodes[idx].c = arr.length; for (const t of arr) ordered.push(t); return idx; }
    const dx = hx - lx, dy = hy - ly, dz = hz - lz, k = dx >= dy && dx >= dz ? 0 : dy >= dz ? 1 : 2;
    const s = [...arr].sort((p, q) => p.a[k] + p.b[k] + p.c[k] - q.a[k] - q.b[k] - q.c[k]), h = s.length >> 1;
    nodes[idx].l = build(s.slice(0, h)); nodes[idx].r = build(s.slice(h)); return idx;
  }
  build(list);
  const N = nodes.length, T = ordered.length, bounds = new Float64Array(N * 6), left = new Int32Array(N), right = new Int32Array(N), count = new Int32Array(N), tris = new Float64Array(T * 12), triBox = new Float64Array(T * 6);
  for (let i = 0; i < N; i++) { const n = nodes[i], o = i * 6; bounds[o] = n.lx; bounds[o + 1] = n.ly; bounds[o + 2] = n.lz; bounds[o + 3] = n.hx; bounds[o + 4] = n.hy; bounds[o + 5] = n.hz; left[i] = n.l; right[i] = n.r; count[i] = n.c; }
  for (let i = 0; i < T; i++) {
    const { a, b, c, n } = ordered[i], o = i * 12, bo = i * 6;
    tris[o] = a[0]; tris[o + 1] = a[1]; tris[o + 2] = a[2]; tris[o + 3] = b[0] - a[0]; tris[o + 4] = b[1] - a[1]; tris[o + 5] = b[2] - a[2]; tris[o + 6] = c[0] - a[0]; tris[o + 7] = c[1] - a[1]; tris[o + 8] = c[2] - a[2]; tris[o + 9] = n[0]; tris[o + 10] = n[1]; tris[o + 11] = n[2];
    triBox[bo] = Math.min(a[0], b[0], c[0]); triBox[bo + 1] = Math.min(a[1], b[1], c[1]); triBox[bo + 2] = Math.min(a[2], b[2], c[2]); triBox[bo + 3] = Math.max(a[0], b[0], c[0]); triBox[bo + 4] = Math.max(a[1], b[1], c[1]); triBox[bo + 5] = Math.max(a[2], b[2], c[2]);
  }
  return { lo: [bounds[0], bounds[1], bounds[2]], hi: [bounds[3], bounds[4], bounds[5]], bounds, left, right, count, tris, triBox, raw: ordered };
}

function packEdgeComponents(verts, rawEdges) {
  if (!rawEdges.length) return [];
  const parent = new Int32Array(verts.length).fill(-1), root = (x) => { while (parent[x] >= 0 && parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  for (const { a, b } of rawEdges) { if (parent[a] < 0) parent[a] = a; if (parent[b] < 0) parent[b] = b; const ra = root(a), rb = root(b); if (ra !== rb) parent[ra] = rb; }
  const groups = new Map();
  for (const { a, b } of rawEdges) { const r = root(a); let g = groups.get(r); if (!g) groups.set(r, (g = [])); g.push([verts[a], verts[b]]); }
  return [...groups.values()].map((list) => {
    const nodes = [], ordered = [];
    function build(arr) {
      let lx = Infinity, ly = Infinity, lz = Infinity, hx = -Infinity, hy = -Infinity, hz = -Infinity;
      for (const [p, q] of arr) { if (p[0] < lx) lx = p[0]; if (q[0] < lx) lx = q[0]; if (p[0] > hx) hx = p[0]; if (q[0] > hx) hx = q[0]; if (p[1] < ly) ly = p[1]; if (q[1] < ly) ly = q[1]; if (p[1] > hy) hy = p[1]; if (q[1] > hy) hy = q[1]; if (p[2] < lz) lz = p[2]; if (q[2] < lz) lz = q[2]; if (p[2] > hz) hz = p[2]; if (q[2] > hz) hz = q[2]; }
      const idx = nodes.length; nodes.push({ lx, ly, lz, hx, hy, hz, l: 0, r: 0, c: 0 });
      if (arr.length <= 8) { nodes[idx].l = ordered.length; nodes[idx].c = arr.length; for (const e of arr) ordered.push(e); return idx; }
      const dx = hx - lx, dy = hy - ly, dz = hz - lz, k = dx >= dy && dx >= dz ? 0 : dy >= dz ? 1 : 2;
      const s = [...arr].sort((u, v) => u[0][k] + u[1][k] - v[0][k] - v[1][k]), h = s.length >> 1;
      nodes[idx].l = build(s.slice(0, h)); nodes[idx].r = build(s.slice(h)); return idx;
    }
    build(list);
    const N = nodes.length, E = ordered.length, bounds = new Float64Array(N * 6), left = new Int32Array(N), right = new Int32Array(N), count = new Int32Array(N), segs = new Float64Array(E * 6);
    for (let i = 0; i < N; i++) { const n = nodes[i], o = i * 6; bounds[o] = n.lx; bounds[o + 1] = n.ly; bounds[o + 2] = n.lz; bounds[o + 3] = n.hx; bounds[o + 4] = n.hy; bounds[o + 5] = n.hz; left[i] = n.l; right[i] = n.r; count[i] = n.c; }
    for (let i = 0; i < E; i++) { const [p, q] = ordered[i], o = i * 6; segs[o] = p[0]; segs[o + 1] = p[1]; segs[o + 2] = p[2]; segs[o + 3] = q[0]; segs[o + 4] = q[1]; segs[o + 5] = q[2]; }
    return { bounds, left, right, count, segs, sample: ordered[0][0] };
  });
}

const STACK = new Int32Array(256), ESTACK = new Int32Array(512), TSTACK = new Int32Array(512);

/** Every place an endless ray meets the surface: fills `out` with pairs [distance, +1 leaving or -1 entering]. */
function hitsFlat(tree, ox, oy, oz, dx, dy, dz, out) {
  out.length = 0;
  const { bounds, left, right, count, tris } = tree; if (!tris.length) return out;
  const px = Math.abs(dx) < 1e-15, py = Math.abs(dy) < 1e-15, pz = Math.abs(dz) < 1e-15;
  const ix = px ? 0 : 1 / dx, iy = py ? 0 : 1 / dy, iz = pz ? 0 : 1 / dz;
  let sp = 0; STACK[sp++] = 0;
  while (sp > 0) {
    const ni = STACK[--sp], bo = ni * 6;
    let t0 = 0, t1 = Infinity;
    if (px) { if (ox < bounds[bo] || ox > bounds[bo + 3]) continue; } else { const a = (bounds[bo] - ox) * ix, b = (bounds[bo + 3] - ox) * ix; if (a < b) { if (a > t0) t0 = a; if (b < t1) t1 = b; } else { if (b > t0) t0 = b; if (a < t1) t1 = a; } }
    if (py) { if (oy < bounds[bo + 1] || oy > bounds[bo + 4]) continue; } else { const a = (bounds[bo + 1] - oy) * iy, b = (bounds[bo + 4] - oy) * iy; if (a < b) { if (a > t0) t0 = a; if (b < t1) t1 = b; } else { if (b > t0) t0 = b; if (a < t1) t1 = a; } }
    if (pz) { if (oz < bounds[bo + 2] || oz > bounds[bo + 5]) continue; } else { const a = (bounds[bo + 2] - oz) * iz, b = (bounds[bo + 5] - oz) * iz; if (a < b) { if (a > t0) t0 = a; if (b < t1) t1 = b; } else { if (b > t0) t0 = b; if (a < t1) t1 = a; } }
    if (t0 > t1 + 1e-9) continue;
    const c = count[ni];
    if (!c) { STACK[sp++] = right[ni]; STACK[sp++] = left[ni]; continue; }
    const end = (left[ni] + c) * 12;
    for (let t = left[ni] * 12; t < end; t += 12) {
      const ex = tris[t + 3], ey = tris[t + 4], ez = tris[t + 5], gx = tris[t + 6], gy = tris[t + 7], gz = tris[t + 8];
      const qx0 = dy * gz - dz * gy, qy0 = dz * gx - dx * gz, qz0 = dx * gy - dy * gx, det = ex * qx0 + ey * qy0 + ez * qz0;
      if (det > -1e-14 && det < 1e-14) continue;
      const inv = 1 / det, sx = ox - tris[t], sy = oy - tris[t + 1], sz = oz - tris[t + 2], u = (sx * qx0 + sy * qy0 + sz * qz0) * inv;
      if (u < 0 || u > 1) continue;
      const rx = sy * ez - sz * ey, ry = sz * ex - sx * ez, rz = sx * ey - sy * ex, v = (dx * rx + dy * ry + dz * rz) * inv;
      if (v < 0 || u + v > 1) continue;
      const hitT = (gx * rx + gy * ry + gz * rz) * inv;
      if (hitT > 0) out.push(hitT, dx * tris[t + 9] + dy * tris[t + 10] + dz * tris[t + 11] > 0 ? 1 : -1);
    }
  }
  return out;
}

/** Distance from a point to the surface, no further than `far`. Aborts early if a triangle closer than `floor` is found. */
export function distance(tree, p, far = Infinity, floor = 0) {
  const { bounds, left, right, count, tris } = tree; if (!tris.length) return far;
  const px = p[0], py = p[1], pz = p[2], floorSq = floor * floor;
  let farSq = far * far, sp = 0;
  const boxDistSq = (ni) => {
    const bo = ni * 6;
    const dx = bounds[bo] > px ? bounds[bo] - px : px > bounds[bo + 3] ? px - bounds[bo + 3] : 0;
    const dy = bounds[bo + 1] > py ? bounds[bo + 1] - py : py > bounds[bo + 4] ? py - bounds[bo + 4] : 0;
    const dz = bounds[bo + 2] > pz ? bounds[bo + 2] - pz : pz > bounds[bo + 5] ? pz - bounds[bo + 5] : 0;
    return dx * dx + dy * dy + dz * dz;
  };
  if (boxDistSq(0) >= farSq) return far;
  STACK[sp++] = 0;
  while (sp > 0) {
    const ni = STACK[--sp];
    if (boxDistSq(ni) >= farSq) continue;
    const c = count[ni];
    if (!c) {
      const l = left[ni], r = right[ni], dl = boxDistSq(l), dr = boxDistSq(r);
      if (dl < dr) { if (dr < farSq) STACK[sp++] = r; if (dl < farSq) STACK[sp++] = l; }
      else { if (dl < farSq) STACK[sp++] = l; if (dr < farSq) STACK[sp++] = r; }
      continue;
    }
    const end = (left[ni] + c) * 12;
    for (let t = left[ni] * 12; t < end; t += 12) {
      const dSq = toTriSq(px, py, pz, tris, t);
      if (dSq < farSq) { farSq = dSq; if (farSq <= floorSq) return Math.sqrt(farSq); }
    }
  }
  return Math.sqrt(farSq);
}

function toTriSq(px, py, pz, tris, t) {
  const ax = tris[t], ay = tris[t + 1], az = tris[t + 2], ex = tris[t + 3], ey = tris[t + 4], ez = tris[t + 5], gx = tris[t + 6], gy = tris[t + 7], gz = tris[t + 8], nx = tris[t + 9], ny = tris[t + 10], nz = tris[t + 11];
  const bx = ax + ex, by = ay + ey, bz = az + ez, cx = ax + gx, cy = ay + gy, cz = az + gz;
  const h = (px - ax) * nx + (py - ay) * ny + (pz - az) * nz, qx = px - nx * h, qy = py - ny * h, qz = pz - nz * h;
  if (((ey * (qz - az) - ez * (qy - ay)) * nx + (ez * (qx - ax) - ex * (qz - az)) * ny + (ex * (qy - ay) - ey * (qx - ax)) * nz) >= 0) {
    const e2x = cx - bx, e2y = cy - by, e2z = cz - bz;
    if (((e2y * (qz - bz) - e2z * (qy - by)) * nx + (e2z * (qx - bx) - e2x * (qz - bz)) * ny + (e2x * (qy - by) - e2y * (qx - bx)) * nz) >= 0) {
      if (((-gy * (qz - cz) + gz * (qy - cy)) * nx + (-gz * (qx - cx) + gx * (qz - cz)) * ny + (-gx * (qy - cy) + gy * (qx - cx)) * nz) >= 0) return h * h;
    }
  }
  const segSq = (sx, sy, sz, wx, wy, wz) => {
    const ww = wx * wx + wy * wy + wz * wz || 1;
    let u = ((px - sx) * wx + (py - sy) * wy + (pz - sz) * wz) / ww; if (u < 0) u = 0; else if (u > 1) u = 1;
    const dx = px - (sx + wx * u), dy = py - (sy + wy * u), dz = pz - (sz + wz * u); return dx * dx + dy * dy + dz * dz;
  };
  return Math.min(segSq(ax, ay, az, ex, ey, ez), segSq(bx, by, bz, cx - bx, cy - by, cz - bz), segSq(cx, cy, cz, -gx, -gy, -gz));
}

const DIRS = [[0.5377, 0.6121, 0.5798], [-0.7713, 0.2119, 0.6002], [0.1931, -0.8867, -0.4201]], RAY_BUF = [];
/** Is this point really inside? Three rays vote, so one ray that grazes an edge cannot decide. */
export function inside(s, p) {
  let votes = 0;
  for (let k = 0; k < 3; k++) {
    const d = DIRS[k]; hitsFlat(s.tree, p[0], p[1], p[2], d[0], d[1], d[2], RAY_BUF);
    let w = 0; for (let i = 1; i < RAY_BUF.length; i += 2) w += RAY_BUF[i];
    if (w > 0 && ++votes >= 2) return true;
  }
  return false;
}

const meet = (a, b, pad) => a.lo[0] <= b.hi[0] + pad && b.lo[0] <= a.hi[0] + pad && a.lo[1] <= b.hi[1] + pad && b.lo[1] <= a.hi[1] + pad && a.lo[2] <= b.hi[2] + pad && b.lo[2] <= a.hi[2] + pad;
export function boxOf(node, M) {
  const cx = (node.lo[0] + node.hi[0]) * 0.5, cy = (node.lo[1] + node.hi[1]) * 0.5, cz = (node.lo[2] + node.hi[2]) * 0.5;
  const ex = (node.hi[0] - node.lo[0]) * 0.5, ey = (node.hi[1] - node.lo[1]) * 0.5, ez = (node.hi[2] - node.lo[2]) * 0.5;
  const mx = M[0] * cx + M[4] * cy + M[8] * cz + M[12], my = M[1] * cx + M[5] * cy + M[9] * cz + M[13], mz = M[2] * cx + M[6] * cy + M[10] * cz + M[14];
  const rx = Math.abs(M[0]) * ex + Math.abs(M[4]) * ey + Math.abs(M[8]) * ez, ry = Math.abs(M[1]) * ex + Math.abs(M[5]) * ey + Math.abs(M[9]) * ez, rz = Math.abs(M[2]) * ex + Math.abs(M[6]) * ey + Math.abs(M[10]) * ez;
  return { lo: [mx - rx, my - ry, mz - rz], hi: [mx + rx, my + ry, mz + rz] };
}

/** Conservative dual-BVH check: can any edge in `comp` touch or cross any triangle of `Btree` under transform `M`? */
function componentTouchesSurface(comp, Btree, M) {
  const eb = comp.bounds, el = comp.left, er = comp.right, ec = comp.count, segs = comp.segs;
  const tb = Btree.bounds, tl = Btree.left, tr = Btree.right, tc = Btree.count, tris = Btree.tris, tbox = Btree.triBox;
  if (!tris.length) return false;
  const a0 = Math.abs(M[0]), a4 = Math.abs(M[4]), a8 = Math.abs(M[8]), a1 = Math.abs(M[1]), a5 = Math.abs(M[5]), a9 = Math.abs(M[9]), a2 = Math.abs(M[2]), a6 = Math.abs(M[6]), a10 = Math.abs(M[10]);
  const PAD = 1e-5;
  let sp = 0; ESTACK[0] = 0; TSTACK[0] = 0; sp = 1;
  while (sp > 0) {
    --sp; const ei = ESTACK[sp], ti = TSTACK[sp], eo = ei * 6, to = ti * 6;
    const cx = (eb[eo] + eb[eo + 3]) * 0.5, cy = (eb[eo + 1] + eb[eo + 4]) * 0.5, cz = (eb[eo + 2] + eb[eo + 5]) * 0.5;
    const hx = (eb[eo + 3] - eb[eo]) * 0.5, hy = (eb[eo + 4] - eb[eo + 1]) * 0.5, hz = (eb[eo + 5] - eb[eo + 2]) * 0.5;
    const mx = M[0] * cx + M[4] * cy + M[8] * cz + M[12], rx = a0 * hx + a4 * hy + a8 * hz + PAD;
    if (mx + rx < tb[to] || mx - rx > tb[to + 3]) continue;
    const my = M[1] * cx + M[5] * cy + M[9] * cz + M[13], ry = a1 * hx + a5 * hy + a9 * hz + PAD;
    if (my + ry < tb[to + 1] || my - ry > tb[to + 4]) continue;
    const mz = M[2] * cx + M[6] * cy + M[10] * cz + M[14], rz = a2 * hx + a6 * hy + a10 * hz + PAD;
    if (mz + rz < tb[to + 2] || mz - rz > tb[to + 5]) continue;
    const ce = ec[ei], ct = tc[ti];
    if (!ce && !ct) {
      if (rx + ry + rz >= (tb[to + 3] - tb[to]) + (tb[to + 4] - tb[to + 1]) + (tb[to + 5] - tb[to + 2])) { ESTACK[sp] = el[ei]; TSTACK[sp++] = ti; ESTACK[sp] = er[ei]; TSTACK[sp++] = ti; }
      else { ESTACK[sp] = ei; TSTACK[sp++] = tl[ti]; ESTACK[sp] = ei; TSTACK[sp++] = tr[ti]; }
      continue;
    }
    if (!ce) { ESTACK[sp] = el[ei]; TSTACK[sp++] = ti; ESTACK[sp] = er[ei]; TSTACK[sp++] = ti; continue; }
    if (!ct) { ESTACK[sp] = ei; TSTACK[sp++] = tl[ti]; ESTACK[sp] = ei; TSTACK[sp++] = tr[ti]; continue; }
    const eEnd = (el[ei] + ce) * 6, tStart = tl[ti], tEnd = tStart + ct;
    for (let s = el[ei] * 6; s < eEnd; s += 6) {
      const px = segs[s], py = segs[s + 1], pz = segs[s + 2], qx = segs[s + 3], qy = segs[s + 4], qz = segs[s + 5];
      const ax = M[0] * px + M[4] * py + M[8] * pz + M[12], ay = M[1] * px + M[5] * py + M[9] * pz + M[13], az = M[2] * px + M[6] * py + M[10] * pz + M[14];
      const bx = M[0] * qx + M[4] * qy + M[8] * qz + M[12], by = M[1] * qx + M[5] * qy + M[9] * qz + M[13], bz = M[2] * qx + M[6] * qy + M[10] * qz + M[14];
      const slx = (ax < bx ? ax : bx) - PAD, shx = (ax > bx ? ax : bx) + PAD, sly = (ay < by ? ay : by) - PAD, shy = (ay > by ? ay : by) + PAD, slz = (az < bz ? az : bz) - PAD, shz = (az > bz ? az : bz) + PAD;
      const dx = bx - ax, dy = by - ay, dz = bz - az;
      for (let k = tStart; k < tEnd; k++) {
        const bo = k * 6;
        if (shx < tbox[bo] || slx > tbox[bo + 3] || shy < tbox[bo + 1] || sly > tbox[bo + 4] || shz < tbox[bo + 2] || slz > tbox[bo + 5]) continue;
        const t = k * 12, vx = tris[t], vy = tris[t + 1], vz = tris[t + 2], nx = tris[t + 9], ny = tris[t + 10], nz = tris[t + 11];
        const da = (ax - vx) * nx + (ay - vy) * ny + (az - vz) * nz, db = (bx - vx) * nx + (by - vy) * ny + (bz - vz) * nz;
        if ((da > PAD && db > PAD) || (da < -PAD && db < -PAD)) continue;
        const ex = tris[t + 3], ey = tris[t + 4], ez = tris[t + 5], gx = tris[t + 6], gy = tris[t + 7], gz = tris[t + 8];
        const qx0 = dy * gz - dz * gy, qy0 = dz * gx - dx * gz, qz0 = dx * gy - dy * gx, det = ex * qx0 + ey * qy0 + ez * qz0;
        if (det > -1e-11 && det < 1e-11) return true;
        const inv = 1 / det, sx = ax - vx, sy = ay - vy, sz = az - vz, u = (sx * qx0 + sy * qy0 + sz * qz0) * inv;
        if (u < -PAD || u > 1 + PAD) continue;
        const rx2 = sy * ez - sz * ey, ry2 = sz * ex - sx * ez, rz2 = sx * ey - sy * ex, v = (dx * rx2 + dy * ry2 + dz * rz2) * inv;
        if (v < -PAD || u + v > 1 + 2 * PAD) continue;
        const hitT = (gx * rx2 + gy * ry2 + gz * rz2) * inv;
        if (hitT >= -PAD && hitT <= 1 + PAD) return true;
      }
    }
  }
  return false;
}

const HIT_BUF = [], PAIRS = [], FS = [0.5, 0.15, 0.85], PT = [0, 0, 0];
/** How deep the edges of A run inside B. */
function pierce(A, Ma, B, Mb, tol, M = times(inverse(Mb), Ma)) {
  const box = B.tree; let deep = 0, where = null;
  for (let ci = 0; ci < A.parts.length; ci++) {
    const comp = A.parts[ci], segs = comp.segs;
    if (!componentTouchesSurface(comp, box, M)) {
      if (!inside(B, apply(M, comp.sample))) continue;
      for (let s = 0; s < segs.length; s += 6) {
        const ax = M[0] * segs[s] + M[4] * segs[s + 1] + M[8] * segs[s + 2] + M[12], ay = M[1] * segs[s] + M[5] * segs[s + 1] + M[9] * segs[s + 2] + M[13], az = M[2] * segs[s] + M[6] * segs[s + 1] + M[10] * segs[s + 2] + M[14];
        const dx = M[0] * segs[s + 3] + M[4] * segs[s + 4] + M[8] * segs[s + 5] + M[12] - ax, dy = M[1] * segs[s + 3] + M[5] * segs[s + 4] + M[9] * segs[s + 5] + M[13] - ay, dz = M[2] * segs[s + 3] + M[6] * segs[s + 4] + M[10] * segs[s + 5] + M[14] - az;
        for (let fi = 0; fi < 3; fi++) {
          const f = FS[fi], floor = Math.max(tol, deep); PT[0] = ax + dx * f; PT[1] = ay + dy * f; PT[2] = az + dz * f;
          const h = distance(box, PT, Infinity, floor);
          if (h > floor && inside(B, PT)) { deep = h; where = apply(Mb, PT); }
        }
      }
      continue;
    }
    for (let s = 0; s < segs.length; s += 6) {
      const ax = M[0] * segs[s] + M[4] * segs[s + 1] + M[8] * segs[s + 2] + M[12], ay = M[1] * segs[s] + M[5] * segs[s + 1] + M[9] * segs[s + 2] + M[13], az = M[2] * segs[s] + M[6] * segs[s + 1] + M[10] * segs[s + 2] + M[14];
      const bx = M[0] * segs[s + 3] + M[4] * segs[s + 4] + M[8] * segs[s + 5] + M[12], by = M[1] * segs[s + 3] + M[5] * segs[s + 4] + M[9] * segs[s + 5] + M[13], bz = M[2] * segs[s + 3] + M[6] * segs[s + 4] + M[10] * segs[s + 5] + M[14];
      if ((ax > bx ? ax : bx) < box.lo[0] || (ax < bx ? ax : bx) > box.hi[0] || (ay > by ? ay : by) < box.lo[1] || (ay < by ? ay : by) > box.hi[1] || (az > bz ? az : bz) < box.lo[2] || (az < bz ? az : bz) > box.hi[2]) continue;
      const dx = bx - ax, dy = by - ay, dz = bz - az;
      hitsFlat(box, ax, ay, az, dx, dy, dz, HIT_BUF);
      const nh = HIT_BUF.length >> 1; if (!nh) continue;
      PAIRS.length = nh; let w = 0;
      for (let i = 0; i < nh; i++) { const ht = HIT_BUF[i * 2], hs = HIT_BUF[i * 2 + 1]; w += hs; PAIRS[i] = [ht, hs]; }
      PAIRS.sort((x, y) => x[0] - y[0]);
      let prevT = 0;
      for (let i = 0; i <= PAIRS.length; i++) {
        const nextT = i < PAIRS.length && PAIRS[i][0] < 1 ? PAIRS[i][0] : 1;
        if (w > 0 && nextT - prevT >= 1e-9) {
          for (let fi = 0; fi < 3; fi++) {
            const k = prevT + (nextT - prevT) * FS[fi], floor = Math.max(tol, deep);
            PT[0] = ax + dx * k; PT[1] = ay + dy * k; PT[2] = az + dz * k;
            const h = distance(box, PT, Infinity, floor);
            if (h > floor && inside(B, PT)) { deep = h; where = apply(Mb, PT); }
          }
        }
        if (i >= PAIRS.length || PAIRS[i][0] >= 1) break;
        w -= PAIRS[i][1]; prevT = PAIRS[i][0];
      }
    }
  }
  return { deep, where };
}
/** How far part A and part B run into each other. 0 means they do not. */
export function overlap(A, Ma, B, Mb, tol, boxA = boxOf(A.tree, Ma), boxB = boxOf(B.tree, Mb)) {
  if (!meet(boxA, boxB, -tol)) return { deep: 0 };
  const x = pierce(A, Ma, B, Mb, tol), y = pierce(B, Mb, A, Ma, tol); return x.deep >= y.deep ? x : y;
}
/** Two faces lying in exactly the same place and facing the same way flicker on screen. Returns one such spot, or null. */
export function flicker(A, Ma, B, Mb, eps) {
  if (!meet(boxOf(A.tree, Ma), boxOf(B.tree, Mb), eps)) return null; const M = times(inverse(Mb), Ma), big = (S) => (S.flats ??= planes(flats(S.tree)));
  for (const P of big(A)) { const o = apply(M, P.at), n = sub(apply(M, add(P.at, P.n)), o); for (const Q of big(B)) if (dot(n, Q.n) > 0.9999 && Math.abs(dot(sub(o, Q.at), Q.n)) < eps * 4) for (const f of P.faces) for (const g of Q.faces) { const p = apply(M, f.mid); if (Math.abs(dot(sub(p, g.a), g.n)) < eps) { const c = [f.a, f.b, f.c].map((v) => apply(M, v)), tri = [c[0], c[1], c[2], p]; if (tri.some((v) => within(v, g)) || [g.a, g.b, g.c, g.mid].some((v) => within(v, { a: c[0], b: c[1], c: c[2], n: g.n }))) return apply(Mb, p); } } } return null;
}
/** Faces sorted into the planes they lie on, so only planes that meet are looked at closely. */
function planes(list) { const m = new Map(); for (const f of list) { const k = `${f.n.map((v) => Math.round(v * 2000)).join()},${Math.round(dot(f.n, f.mid) * 2000)}`; const p = m.get(k); if (p) p.faces.push(f); else m.set(k, { n: f.n, at: f.mid, faces: [f] }); } return [...m.values()]; }
const flats = (tree) => tree.raw.map((t) => ({ ...t, mid: mul(add(add(t.a, t.b), t.c), 1 / 3), size: len(cross(sub(t.b, t.a), sub(t.c, t.a))) }));
const within = (p, { a, b, c, n }) => [[a, b], [b, c], [c, a]].every(([s, e]) => dot(cross(sub(e, s), sub(p, s)), n) > 1e-7);
/** Do two parts touch, or come within `gap` of touching? */
export function touching(A, Ma, B, Mb, gap) {
  const boxA = boxOf(A.tree, Ma), boxB = boxOf(B.tree, Mb);
  if (!meet(boxA, boxB, gap)) return false;
  const near = (S, Ms, T, Mt) => {
    const M = times(inverse(Mt), Ms), lo = T.tree.lo, hi = T.tree.hi;
    for (let i = 0; i < S.points.length; i++) {
      const v = S.points[i], x = M[0] * v[0] + M[4] * v[1] + M[8] * v[2] + M[12]; if (x < lo[0] - gap || x > hi[0] + gap) continue;
      const y = M[1] * v[0] + M[5] * v[1] + M[9] * v[2] + M[13]; if (y < lo[1] - gap || y > hi[1] + gap) continue;
      const z = M[2] * v[0] + M[6] * v[1] + M[10] * v[2] + M[14]; if (z < lo[2] - gap || z > hi[2] + gap) continue;
      PT[0] = x; PT[1] = y; PT[2] = z;
      if (distance(T.tree, PT, gap) < gap) return true;
    }
    return false;
  };
  return near(A, Ma, B, Mb) || near(B, Mb, A, Ma) || overlap(A, Ma, B, Mb, gap * 0.05, boxA, boxB).deep > 0;
}
