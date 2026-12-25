// machine.mjs (kit): reads a machine description, checks it is complete, and works out where every part is.
import { RAD, unit, cross } from './path.mjs';
import { lay } from './shapes.mjs';
import { material } from './materials.mjs';

// ---------- 4x4 matrices, column by column ----------
export const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export const times = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
export const apply = (m, [x, y, z]) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
export const shift = ([x, y, z]) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
export function turnAbout([x, y, z], deg) { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), t = 1 - c; return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1]; }
const aimed = (dir) => { const z = unit(dir), x = unit(cross(Math.abs(z[2]) < 0.99 ? [0, 0, 1] : [0, 1, 0], z)), y = cross(z, x); return [...x, 0, ...y, 0, ...z, 0, 0, 0, 0, 1]; };
const euler = ([x = 0, y = 0, z = 0]) => times(turnAbout([0, 0, 1], z), times(turnAbout([0, 1, 0], y), turnAbout([1, 0, 0], x)));
/** Undoes a matrix made of moves, turns and scales. */
export function inverse(m) {
  const [a, b, c, , d, e, f, , g, h, i, , x, y, z] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C || 1e-30;
  const r = [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map((v) => v / det);
  return [r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, -(r[0] * x + r[3] * y + r[6] * z), -(r[1] * x + r[4] * y + r[7] * z), -(r[2] * x + r[5] * y + r[8] * z), 1];
}
const AXES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

const need = (ok, text) => { if (!ok) throw new Error(text); };
/** Checks a machine description and gets its parts ready. Errors say what to change. */
export function prepare(def) {
  need(def && typeof def === 'object', 'machine.mjs must export default { ... }.');
  for (const k of ['title', 'question', 'input']) need(def[k], `The machine needs "${k}".`);
  need(Array.isArray(def.input.range) && def.input.range.length === 2, 'input.range must be [from, to]: one full cycle.');
  need(def.field || def.parts?.length, 'The machine needs parts, or a field for a picture made of light.');
  const seen = new Set(), laid = new WeakMap(), layCached = (s, a) => { if (a === 'z') return s; let by = laid.get(s); if (!by) laid.set(s, (by = {})); return (by[a] ??= lay(s, a)); };
  const parts = (def.parts ?? []).map((p, i) => {
    need(p.id, `Part ${i} has no id.`); need(!seen.has(p.id), `Two parts are called "${p.id}".`); seen.add(p.id); need(p.shape?.v?.length, `Part "${p.id}" has no shape.`);
    need(!p.shape.v.some((q) => q.some((n) => !Number.isFinite(n))), `Part "${p.id}" has a point that is not a number.`);
    const axis = p.axis ?? 'z'; need(AXES[axis], `Part "${p.id}": axis must be 'x', 'y' or 'z'.`);
    return { ...p, name: p.name ?? p.id, axis, shape: layCached(p.shape, axis), material: material(p.material ?? 'steel'), cutMaterial: material(p.cutMaterial ?? 'cutface') };
  });
  for (const p of parts) for (const id of [p.within, ...(p.joined ?? [])].filter(Boolean)) need(seen.has(id), `Part "${p.id}" refers to "${id}", which does not exist.`);
  const controls = def.controls ?? [], start = Object.fromEntries(controls.map((c) => [c.id, c.value]));
  const m = { def, parts, controls, start, byId: Object.fromEntries(parts.map((p) => [p.id, p])) }; Object.assign(m, extent(m)); return m;
}
/** Where every part is when the input is u and the controls are c. Returns { id: { matrix, show, glow, fire } }. */
export function poseAt(m, u, c = m.start) {
  const moves = m.def.pose?.(u, c) ?? {}, out = {}, doing = new Set();
  for (const id of Object.keys(moves)) need(m.byId[id], `pose() moves "${id}", but there is no such part.`);
  const solve = (id) => {
    if (out[id]) return out[id]; need(!doing.has(id), `Parts carry each other in a circle at "${id}".`); doing.add(id);
    const p = m.byId[id], q = moves[id] ?? {}, at = q.at ?? p.at ?? [0, 0, 0], by = q.move ?? [0, 0, 0];
    let M = shift([0, 1, 2].map((i) => at[i] + by[i])); if (q.aim) M = times(M, aimed(q.aim)); const rot = q.rot ?? p.rot; if (rot) M = times(M, euler(rot));
    if (q.turn ?? p.turn) M = times(M, turnAbout(AXES[p.axis], q.turn ?? p.turn)); if (q.scale) { const s = Array.isArray(q.scale) ? q.scale : [q.scale, q.scale, q.scale]; M = times(M, [s[0], 0, 0, 0, 0, s[1], 0, 0, 0, 0, s[2], 0, 0, 0, 0, 1]); }
    if (p.within) M = times(solve(p.within).matrix, M);
    need(M.every(Number.isFinite), `pose() gives "${id}" a place that is not a number when the input is ${u}.`);
    return (out[id] = { matrix: M, show: q.show ?? true, glow: q.glow ?? null, fire: q.fire ?? null, points: q.points ?? null, shape: q.shape ? lay(q.shape, p.axis) : p.shape });
  };
  for (const p of m.parts) solve(p.id); return out;
}
/** Box round one part, in the machine's own space. */
export function boundsOf(shape, matrix = IDENTITY) { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const v of shape.v) { const p = apply(matrix, v); for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); } } return { lo, hi }; }
function extent(m) {
  if (!m.parts.length) return { size: m.def.field.size ?? 10, centre: [0, 0, 0], lo: [-5, -5, -5], hi: [5, 5, 5] };
  const P = poseAt(m, m.def.input.start ?? m.def.input.range[0]), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const p of m.parts) { if (p.backdrop || p.swarm) continue; const b = boundsOf(P[p.id].shape, P[p.id].matrix); for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], b.lo[i]); hi[i] = Math.max(hi[i], b.hi[i]); } }
  return { lo, hi, size: Math.hypot(...hi.map((v, i) => v - lo[i])), centre: hi.map((v, i) => (v + lo[i]) / 2) };
}
