// normals.mjs: turns a shape into triangles with good shading. Used by the page and by the Blender export, so both look alike.
import { cross, sub, len, dot } from './path.mjs';
/** crease: edges sharper than this many degrees stay sharp. Big flat faces win over thin bevels, so bevels read as round edges. */
export function shade(shape, crease = 50) {
  const { v, f } = shape, n = [], size = [], limit = Math.cos((crease * Math.PI) / 180), cut = new Set(shape.cut ?? []);
  for (const q of f) { let s = [0, 0, 0]; for (let i = 1; i + 1 < q.length; i++) { const c = cross(sub(v[q[i]], v[q[0]]), sub(v[q[i + 1]], v[q[0]])); s = [s[0] + c[0], s[1] + c[1], s[2] + c[2]]; } const l = len(s); size.push(l / 2); n.push(l > 1e-14 ? s.map((x) => x / l) : [0, 0, 0]); }
  const up = f.map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, edge = new Map(), at = v.map(() => []);
  f.forEach((q, i) => q.forEach((a, k) => { at[a].push(i); const b = q[(k + 1) % q.length], id = a < b ? a * v.length + b : b * v.length + a, o = edge.get(id); if (o === undefined) edge.set(id, i); else if (dot(n[i], n[o]) > 0.9998) up[root(i)] = root(o); }));
  const region = new Float64Array(f.length); f.forEach((_, i) => { region[root(i)] += size[i]; });
  const corner = f.map((q, i) => q.map((a) => { const s = [0, 0, 0], seen = new Set(); for (const j of at[a]) { const r = root(j); if (seen.has(r) || dot(n[i], n[j]) < limit || cut.has(i) !== cut.has(j)) continue; seen.add(r); const w = region[r]; for (let k = 0; k < 3; k++) s[k] += n[j][k] * w; } const l = len(s); return l > 1e-14 ? s.map((x) => x / l) : n[i]; }));
  return { corner, face: n };
}
/** Flat arrays for the graphics card. Cut faces come last, from `cutFrom`. */
export function triangles(shape, crease) {
  const { corner } = shade(shape, crease), cut = new Set(shape.cut ?? []), pos = [], nor = []; let cutFrom = 0;
  for (const pass of [false, true]) { if (pass) cutFrom = pos.length / 3; shape.f.forEach((q, i) => { if (cut.has(i) !== pass) return; for (let k = 1; k + 1 < q.length; k++) for (const j of [0, k, k + 1]) { pos.push(...shape.v[q[j]]); nor.push(...corner[i][j]); } }); }
  return { position: new Float32Array(pos), normal: new Float32Array(nor), cutFrom };
}
/** Every edge of the surface except the ones inside a flat face. */
export const mesh = (shape) => creases(shape, 0.6);
export function creasePairs(shape, angle = 0.6) {
  const { face } = shade(shape, 1), m = new Map(), out = [], limit = Math.cos((angle * Math.PI) / 180), n = shape.v.length;
  shape.f.forEach((q, i) => q.forEach((a, k) => { const b = q[(k + 1) % q.length], id = a < b ? a * n + b : b * n + a, o = m.get(id); if (o) o.push(i); else m.set(id, [a, b, i]); }));
  for (const [a, b, i, j] of m.values()) if (j === undefined || dot(face[i], face[j]) < limit) out.push(a, b); return out;
}
/** The edges a draughtsman would draw. */
export function creases(shape, angle = 28) {
  const { face } = shade(shape, 1), m = new Map(), out = [], limit = Math.cos((angle * Math.PI) / 180), n = shape.v.length;
  shape.f.forEach((q, i) => q.forEach((a, k) => { const b = q[(k + 1) % q.length], id = a < b ? a * n + b : b * n + a, o = m.get(id); if (o) o.push(i); else m.set(id, [a, b, i]); }));
  for (const [a, b, i, j] of m.values()) if (j === undefined || dot(face[i], face[j]) < limit) out.push(...shape.v[a], ...shape.v[b]); return new Float32Array(out);
}
