// thin.mjs: merges the many small flat faces of a carved casting into few large ones. No point moves further than `tol` from the skin.
export function thin(shape, tol = 0.02) {
  const V = shape.v.map((p) => [...p]), cutSet = new Set(shape.cut), T = [], tag = []; shape.f.forEach((q, i) => { const c = cutSet.has(i) ? 1 : 0, d = (a, b) => Math.hypot(...V[a].map((v, k) => v - V[b][k])); (d(q[0], q[2]) <= d(q[1], q[3]) ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]).forEach((t) => { T.push(t); tag.push(c); }); });
  const dead = new Uint8Array(T.length), at = V.map(() => new Set()); T.forEach((t, i) => t.forEach((a) => at[a].add(i)));
  const nrm = (a, b, c) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; }, size = (n) => Math.hypot(...n);
  const planes = V.map(() => []); T.forEach((t) => { const n = nrm(...t.map((i) => V[i])), l = size(n); if (l < 1e-10) return; const p = n.map((v) => v / l); p.push(-(p[0] * V[t[0]][0] + p[1] * V[t[0]][1] + p[2] * V[t[0]][2])); t.forEach((a) => planes[a].push(p)); });
  const slim = (L) => { const out = []; for (const p of L) if (!out.some((q) => q[0] * p[0] + q[1] * p[1] + q[2] * p[2] > 0.99999 && Math.abs(q[3] - p[3]) < 0.004)) out.push(p); return out; }; planes.forEach((L, i) => { planes[i] = slim(L); });
  const error = (L, p) => { let m = 0; for (const q of L) { const d = Math.abs(q[0] * p[0] + q[1] * p[1] + q[2] * p[2] + q[3]); if (d > m) m = d; } return m; };
  const ring = (a) => { const s = new Set(); for (const i of at[a]) for (const b of T[i]) if (b !== a) s.add(b); return s; };
  const tryMove = (a, b) => { // slide a onto b
    if (error(planes[a], V[b]) > tol) return false; const ra = ring(a), rb = ring(b), both = [...ra].filter((x) => rb.has(x)); if (both.length !== 2) return false;
    const tags = new Set([...at[a]].map((i) => tag[i])); if (tags.size > 1) { const tb = new Set([...at[b]].map((i) => tag[i])); if (tb.size < 2) return false; }
    for (const i of at[a]) { const t = T[i]; if (t.includes(b)) continue; const n0 = nrm(...t.map((x) => V[x])), P = t.map((x) => (x === a ? V[b] : V[x])), n1 = nrm(...P), l0 = size(n0), l1 = size(n1), long = Math.max(...P.map((p, k) => Math.hypot(...p.map((v, j) => v - P[(k + 1) % 3][j])))); if (l1 < 1e-9 || l1 / (long * long) < 0.035) return false; if (l0 > 1e-9 && (n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2]) / (l0 * l1) < 0.95) return false; }
    for (const i of [...at[a]]) { const t = T[i]; if (t.includes(b)) { dead[i] = 1; t.forEach((x) => at[x].delete(i)); } else { t[t.indexOf(a)] = b; at[b].add(i); } }
    at[a].clear(); planes[b] = slim([...planes[b], ...planes[a]]); return true;
  };
  for (let round = 0; round < 14; round++) { let n = 0; for (let a = 0; a < V.length; a++) { if (!at[a].size) continue; const near = [...ring(a)].map((b) => [Math.hypot(...V[a].map((v, k) => v - V[b][k])), b]).sort((p, q) => p[0] - q[0]); for (const [, b] of near) if (tryMove(a, b)) { n++; break; } } if (n < V.length * 0.0005) break; }
  const id = new Map(), v = [], f = [], cut = []; T.forEach((t, i) => { if (dead[i]) return; if (tag[i]) cut.push(f.length); f.push(t.map((a) => { if (!id.has(a)) { id.set(a, v.length); v.push(V[a]); } return id.get(a); })); }); return { v, f, cut, turned: null };
}
