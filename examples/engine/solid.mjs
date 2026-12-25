// solid.mjs: castings with real curved passages. A solid is a function (x, y, z) => distance to its skin, negative inside.
// carve() turns such a function into a closed mesh whose corners stay sharp.
export const box = (lo, hi, r = 0) => { const c = lo.map((v, i) => (v + hi[i]) / 2), h = lo.map((v, i) => (hi[i] - v) / 2 - r); return (x, y, z) => { const a = Math.abs(x - c[0]) - h[0], b = Math.abs(y - c[1]) - h[1], d = Math.abs(z - c[2]) - h[2], A = Math.max(a, 0), B = Math.max(b, 0), D = Math.max(d, 0); return Math.sqrt(A * A + B * B + D * D) + Math.min(Math.max(a, b, d), 0) - r; }; };
/** A round bar from a to b. */
export const rod = (a, b, r) => { const d = b.map((v, i) => v - a[i]), L = Math.hypot(...d), [ux, uy, uz] = d.map((v) => v / L); return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = px * ux + py * uy + pz * uz, q = Math.sqrt(Math.max(0, px * px + py * py + pz * pz - t * t)); return Math.max(q - r, -t, t - L); }; };
/** A round passage along a list of points. r: a number, or a function of [x, y, z]. */
export const pipe = (path, r) => {
  const s = path.slice(1).map((b, i) => { const a = path[i], d = b.map((v, k) => v - a[k]); return [...a, ...d, d[0] ** 2 + d[1] ** 2 + d[2] ** 2]; }), f = typeof r === 'function';
  return (x, y, z) => { let m = Infinity; for (const [a, b, c, u, v, w, l] of s) { const p = x - a, q = y - b, e = z - c, t = Math.min(1, Math.max(0, (p * u + q * v + e * w) / l)), i = p - u * t, j = q - v * t, k = e - w * t, d = i * i + j * j + k * k; if (d < m) m = d; } return Math.sqrt(m) - (f ? r(x, y, z) : r); };
};
/** Everything on the side of a plane that `n` does not point to. */
export const half = (p, n) => (x, y, z) => (x - p[0]) * n[0] + (y - p[1]) * n[1] + (z - p[2]) * n[2];
export const any = (...f) => (x, y, z) => { let m = Infinity; for (const g of f) { const d = g(x, y, z); if (d < m) m = d; } return m; };
export const all = (...f) => (x, y, z) => { let m = -Infinity; for (const g of f) { const d = g(x, y, z); if (d > m) m = d; } return m; };
export const without = (a, ...b) => { const c = any(...b); return (x, y, z) => Math.max(a(x, y, z), -c(x, y, z)); };
/** Joins two solids with a fillet of size k, as a casting has. */
export const melt = (k, ...f) => (x, y, z) => { let m = f[0](x, y, z); for (let i = 1; i < f.length; i++) { const d = f[i](x, y, z), h = Math.max(k - Math.abs(m - d), 0) / k; m = Math.min(m, d) - h * h * k * 0.25; } return m; };

/** Mesh of a solid inside the box lo..hi. cut: planes [axis, position] whose faces are painted as cut faces. */
export function carve(f, lo, hi, cell = 3, cut = []) {
  const o = lo.map((v) => v - cell * 1.637), n = hi.map((v, i) => Math.ceil((v - o[i]) / cell) + 3), [nx, ny, nz] = n, at = (i, j, k) => i + nx * (j + ny * k), D = new Float32Array(nx * ny * nz).fill(1e3), B = 6, reach = cell * B * 0.9 * 1.25;
  const P = (i, a) => o[a] + i * cell;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) { // whole blocks far from the skin are skipped
    const h = (B - 1) / 2, d = f(P(i + h, 0), P(j + h, 1), P(k + h, 2)), far = Math.abs(d) > reach + cell;
    for (let c = k; c < Math.min(k + B, nz); c++) for (let b = j; b < Math.min(j + B, ny); b++) for (let a = i; a < Math.min(i + B, nx); a++) D[at(a, b, c)] = far ? d : f(P(a, 0), P(b, 1), P(c, 2));
  }
  const id = new Map(), v = [], faces = [], g = 1e-3;
  const vertex = (i, j, k) => {
    const key = at(i, j, k); if (id.has(key)) return id.get(key); const pts = [];
    for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3; for (let e = 0; e < 4; e++) { const s = [i, j, k]; s[b] += e & 1; s[c] += e >> 1; const t = [...s]; t[a]++; let d0 = D[at(...s)], d1 = D[at(...t)]; if (d0 < 0 === d1 < 0) continue;
      const p = s.map((q, m) => P(q, m)); let x0 = 0, x1 = 1, x = d0 / (d0 - d1); for (let r = 0; r < 5; r++) { p[a] = P(s[a] + x, a); const d = f(...p); if (Math.abs(d) < 1e-5) break; if (d < 0 === d0 < 0) { x0 = x; d0 = d; } else { x1 = x; d1 = d; } x = r % 2 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * d0) / (d0 - d1); }
      p[a] = P(s[a] + x, a); const [X, Y, Z] = p, N = [f(X + g, Y, Z) - f(X - g, Y, Z), f(X, Y + g, Z) - f(X, Y - g, Z), f(X, Y, Z + g) - f(X, Y, Z - g)], l = Math.hypot(...N) || 1; pts.push([p, N.map((q) => q / l)]); } }
    const mid = [0, 1, 2].map((a) => pts.reduce((s, q) => s + q[0][a], 0) / pts.length), w = 0.04, A = [w, 0, 0, w, 0, w], R = [0, 0, 0]; // xx xy xz yy yz zz
    for (const [p, N] of pts) { const h = N[0] * (p[0] - mid[0]) + N[1] * (p[1] - mid[1]) + N[2] * (p[2] - mid[2]); A[0] += N[0] * N[0]; A[1] += N[0] * N[1]; A[2] += N[0] * N[2]; A[3] += N[1] * N[1]; A[4] += N[1] * N[2]; A[5] += N[2] * N[2]; for (let a = 0; a < 3; a++) R[a] += N[a] * h; }
    const [a, b, c, d, e, q] = A, c0 = d * q - e * e, c1 = c * e - b * q, c2 = b * e - c * d, det = a * c0 + b * c1 + c * c2, inv = [[c0, c1, c2], [c1, a * q - c * c, b * c - a * e], [c2, b * c - a * e, a * d - b * b]];
    const base = [i, j, k], out = [0, 1, 2].map((m) => { const s = (inv[m][0] * R[0] + inv[m][1] * R[1] + inv[m][2] * R[2]) / det, x = mid[m] + s; return Math.min(P(base[m] + 1, m), Math.max(P(base[m], m), x)); });
    for (const [ax, pos] of cut) if (Math.abs(out[ax] - pos) < 0.02) out[ax] = pos; id.set(key, v.length); v.push(out); return v.length - 1;
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const d = D[at(i, j, k)] < 0;
    if (d !== D[at(i + 1, j, k)] < 0) { const q = [vertex(i, j - 1, k - 1), vertex(i, j, k - 1), vertex(i, j, k), vertex(i, j - 1, k)]; faces.push(d ? q : q.reverse()); }
    if (d !== D[at(i, j + 1, k)] < 0) { const q = [vertex(i - 1, j, k - 1), vertex(i - 1, j, k), vertex(i, j, k), vertex(i, j, k - 1)]; faces.push(d ? q : q.reverse()); }
    if (d !== D[at(i, j, k + 1)] < 0) { const q = [vertex(i - 1, j - 1, k), vertex(i, j - 1, k), vertex(i, j, k), vertex(i - 1, j, k)]; faces.push(d ? q : q.reverse()); } }
  const red = []; faces.forEach((q, m) => { if (cut.some(([a, p]) => q.every((x) => Math.abs(v[x][a] - p) < 1e-6))) red.push(m); });
  return { v, f: faces, cut: red, turned: null };
}
