#!/usr/bin/env node
// check.mjs FOLDER [--poses 16] [--offline] [--json]: measures a machine before anything is drawn. Exits 1 if it is wrong.
import { load, options, run, say } from './lib.mjs'; import { poseAt, times, inverse, apply, boundsOf, filmOf, viewAngle, sub, dot, cross, unit, len } from '../kit/index.mjs'; import { solid, boxOf, overlap, touching, flicker, distance, inside } from '../kit/clash.mjs';

/** Every setting of the controls worth testing: the start, then each choice or end of each control in turn. */
export function settings(m) {
  const list = [m.start]; for (const c of m.controls) { const v = c.options ? c.options.map((o) => o.value ?? o) : c.range ?? [false, true]; for (const x of v) if (x !== m.start[c.id]) list.push({ ...m.start, [c.id]: x }); } return list;
}
export const cycle = (m, n) => { const [a, b] = m.def.input.range; return Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.37)) / n); };
const key = (M) => M.map((v) => Math.round(v * 1e4) + 0).join();

/** Pairs that run into each other anywhere in the cycle. */
export function clashes(m, { poses = 16, tol = m.def.tolerance ?? m.size * 0.0012 } = {}) {
  const S = Object.fromEntries(m.parts.filter((p) => !p.swarm && !p.effect && !p.ghost).map((p) => [p.id, solid(p.shape)])), ids = Object.keys(S), tags = new Map(), tag = (s) => { let t = tags.get(s); if (!t) tags.set(s, (t = `|${tags.size}`)); return t; }, form = (id, P) => solid(P[id].shape), seen = new Map(), worst = new Map(), rigid = new Map();
  const fixed = new Set(m.parts.flatMap((p) => (p.joined ?? []).map((q) => [p.id, q].sort().join(' + '))));
  const pairs = []; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const name = [ids[i], ids[j]].sort().join(' + '); pairs.push([i, j, name, fixed.has(name)]); }
  settings(m).forEach((c, ci) => { for (const u of cycle(m, ci ? Math.ceil(poses / 2) : poses)) {
    const P = poseAt(m, u, c), forms = ids.map((id) => (P[id].show ? form(id, P) : null)), mats = ids.map((id) => P[id].matrix), invs = mats.map((M, i) => (forms[i] ? inverse(M) : null)), boxes = forms.map((F, i) => (F ? boxOf(F.tree, mats[i]) : null)), stags = ids.map((id, i) => (forms[i] ? tag(P[id].shape) : ''));
    for (let pi = 0; pi < pairs.length; pi++) {
      const [i, j, name, isFixed] = pairs[pi], A = forms[i], B = forms[j]; if (!A || !B) continue;
      const place = key(times(invs[i], mats[j]));
      if (isFixed) { if (rigid.has(name) && rigid.get(name) !== place) worst.set(name, { name, u, c, deep: Infinity, why: 'are declared joined, but they move against each other' }); rigid.set(name, place); continue; }
      const k = `${name}|${place}${stags[i]}${stags[j]}`; if (seen.has(k)) continue; seen.set(k, 1);
      const r = overlap(A, mats[i], B, mats[j], tol, boxes[i], boxes[j]);
      if (r.deep > tol && r.deep > (worst.get(name)?.deep ?? 0)) worst.set(name, { name, u, c, deep: r.deep, where: r.where });
    } } }); return { list: [...worst.values()].sort((a, b) => b.deep - a.deep), tol, pairs: seen.size, solids: S };
}
/** Faces that share a plane fight for the same pixels. */
export function flickers(m, S) { const P = poseAt(m, cycle(m, 3)[1]), ids = Object.keys(S).filter((i) => P[i].show && S[i].count < 9000), out = []; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const at = flicker(S[ids[i]], P[ids[i]].matrix, S[ids[j]], P[ids[j]].matrix, m.size * 2e-5); if (at) out.push(`${ids[i]} + ${ids[j]} near [${at.map((v) => v.toFixed(1)).join(', ')}]`); } return out; }
/** Parts that nothing holds. */
export function loose(m, S, gap = m.def.gap ?? m.size * 0.006) {
  const P = poseAt(m, m.def.input.start ?? m.def.input.range[0]), ids = Object.keys(S).filter((i) => P[i].show), up = Object.fromEntries(ids.map((i) => [i, i])), root = (i) => (up[i] === i ? i : (up[i] = root(up[i])));
  for (const p of m.parts) for (const q of p.joined ?? []) if (up[p.id] && up[q]) up[root(p.id)] = root(q);
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (root(ids[i]) !== root(ids[j]) && touching(S[ids[i]], P[ids[i]].matrix, S[ids[j]], P[ids[j]].matrix, gap)) up[root(ids[i])] = root(ids[j]);
  const groups = {}; for (const i of ids) (groups[root(i)] ??= []).push(i); const main = Object.values(groups).sort((a, b) => (b.some((i) => m.byId[i].base) ? 1e6 : 0) + b.length - (a.some((i) => m.byId[i].base) ? 1e6 : 0) - a.length)[0] ?? [];
  return ids.filter((i) => !main.includes(i) && !m.byId[i].floating);
}
/** Does the end of the cycle look exactly like the start? */
export function seam(m) {
  if (m.def.input.once) return []; const [a, b] = m.def.input.range, A = poseAt(m, a), B = poseAt(m, b), bad = [];
  for (const p of m.parts) { if (p.symmetry) { const D = times(inverse(A[p.id].matrix), B[p.id].matrix), axis = 'xyz'.indexOf(p.axis), k = (axis + 1) % 3, l = (axis + 2) % 3, turn = (Math.atan2(D[k * 4 + l], D[k * 4 + k]) * 180) / Math.PI, step = 360 / p.symmetry, off = Math.abs(turn - Math.round(turn / step) * step), slid = Math.hypot(D[12], D[13], D[14]); if (off > 0.05 || slid > m.size * 1e-4) bad.push(`${p.id} (${off.toFixed(2)} degrees out)`); continue; }
    const s = A[p.id].shape, t = B[p.id].shape; if (A[p.id].matrix.some((v, i) => Math.abs(v - B[p.id].matrix[i]) > m.size * 1e-4 + 1e-6) || (s !== t && (s.v.length !== t.v.length || s.v.some((q, i) => q.some((x, k) => Math.abs(x - t.v[i][k]) > m.size * 1e-3))))) bad.push(p.id); } return bad;
}
export function sources(def) { const bad = [], F = def.facts ?? []; if (!F.length) bad.push('no facts listed'); for (const f of F) if (!f.claim || !(f.source || f.derived || f.assumed)) bad.push(`"${f.claim ?? '?'}" has no source, derivation or stated assumption`); else if (f.source && !/^https?:\/\/[^\s]+\.[^\s]+/.test(f.source)) bad.push(`"${f.claim}" has a source that is not a web address`); return bad; }

/** Flies the film's camera and looks for the faults that ruin a long render. */
export function flight(m, S, perSecond = 6) {
  const F = filmOf(m), bad = [], n = Math.ceil(F.seconds * perSecond), wide = F.size[0] / F.size[1], room = m.size * 0.0025; let empty = null, hit = null;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * F.seconds, c = F.camera(t), P = poseAt(m, F.input(t), F.controls); if (![...c.eye, ...c.to, c.lens].every(Number.isFinite)) { bad.push(`the camera has no real position at ${t.toFixed(1)} s`); break; } if (len(sub(c.to, c.eye)) < 1e-6) { bad.push(`the camera looks at itself at ${t.toFixed(1)} s`); break; }
    const f = unit(sub(c.to, c.eye)), r = unit(cross(f, Math.abs(f[2]) > 0.999 ? [0, 1, 0] : [0, 0, 1])), up = cross(r, f), h = Math.tan((viewAngle(c.lens) * Math.PI) / 360); let seen = false;
    for (const p of m.parts) { if (!P[p.id].show || p.backdrop) continue; const b = boundsOf({ v: p.shape.v.length > 400 ? p.shape.v.filter((_, k) => k % 9 === 0) : p.shape.v }, P[p.id].matrix); if (!seen) for (let k = 0; k < 27 && !seen; k++) { const q = sub([0, 1, 2].map((a) => { const w = [0, 0.5, 1][Math.floor(k / 3 ** a) % 3]; return b.lo[a] + (b.hi[a] - b.lo[a]) * w; }), c.eye), z = dot(q, f); if (z > 0 && Math.abs(dot(q, up)) < z * h && Math.abs(dot(q, r)) < z * h * wide) seen = true; }
      if (!hit && S[p.id] && [0, 1, 2].every((a) => c.eye[a] > b.lo[a] - room && c.eye[a] < b.hi[a] + room)) { const q = apply(inverse(P[p.id].matrix), c.eye); if (inside(S[p.id], q) || distance(S[p.id].tree, q, room) < room) hit = `the camera goes into "${p.id}" at ${t.toFixed(1)} s`; } }
    if (!seen && empty === null) empty = t;
  }
  if (hit) bad.push(hit); if (empty !== null) bad.push(`nothing is in the picture at ${empty.toFixed(1)} s`);
  if (F.loop) { const a = F.camera(0), b = F.camera(F.seconds - 1e-4), jump = len(sub(a.eye, b.eye)); if (jump > m.size * 0.01) bad.push(`the camera jumps by ${jump.toPrecision(2)} where the film loops`); const A = poseAt(m, F.input(0), F.controls), B = poseAt(m, F.input(F.seconds), F.controls), off = m.parts.filter((p) => !p.symmetry && !p.swarm && A[p.id].matrix.some((v, i) => Math.abs(v - B[p.id].matrix[i]) > m.size * 1e-3)).map((p) => p.id); if (off.length) bad.push(`these parts jump where the film loops: ${off.slice(0, 5).join(', ')}. Let the film cover whole cycles, or set loop: false`); }
  return bad;
}

/** Opens every source. A page that is missing is a fault; no internet is only a note. */
export async function dead(def) {
  const list = [...new Set((def.facts ?? []).map((f) => f.source).filter(Boolean))], got = await Promise.all(list.map(async (url) => { try { const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(9000), headers: { 'user-agent': 'Mozilla/5.0 (source check)' } }); return [url, r.status]; } catch { return [url, 0]; } }));
  return { gone: got.filter(([, s]) => s === 404 || s === 410).map(([u]) => u), unknown: got.filter(([, s]) => s === 0 || (s >= 400 && s !== 404 && s !== 410)).map(([u]) => u), total: list.length };
}

export function check(m, opt = {}) {
  const out = [], put = (name, ok, text = '') => out.push({ name, ok, text }), d = m.def;
  if (m.parts.length) {
    const S = seam(m); put('The cycle joins up', !S.length, S.length ? `these parts jump at the end: ${S.slice(0, 6).join(', ')}. If a part looks the same after part of a turn, say so with symmetry: (number of teeth).` : 'the end matches the start');
    const c = clashes(m, opt); put('Nothing passes through anything', !c.list.length, c.list.length ? `${c.list.length} pair(s)` : `${c.pairs} pair positions measured, tolerance ${c.tol.toPrecision(2)}`);
    for (const x of c.list.slice(0, 12)) put(`  ${x.name}`, false, x.why ?? `${x.deep.toPrecision(3)} deep near [${x.where.map((v) => v.toFixed(1)).join(', ')}] when ${d.input.name} is ${x.u.toFixed(1)}${Object.keys(x.c).length ? ` and ${JSON.stringify(x.c)}` : ''}`);
    const L = loose(m, c.solids); put('Every part is held by something', !L.length, L.length ? `floating: ${L.join(', ')}. Add what holds them, or floating: 'reason' if that is true in real life.` : `${m.parts.length} parts`);
    const F = flickers(m, c.solids); put('No two faces share a plane', !F.length, F.length ? `these will flicker: ${F.slice(0, 5).join('; ')}. Make one end a little higher than the other.` : '');
    if (d.film) { const X = flight(m, c.solids); put('The film camera flies clean', !X.length, X.join('; ') || `${filmOf(m).seconds} s`); }
    const joined = m.parts.filter((p) => p.joined?.length); if (joined.length) put('Declared joints', null, `${joined.length} part(s) are fixed into another and were not measured there: ${joined.map((p) => p.id).slice(0, 8).join(', ')}`);
  }
  for (const [name, fn] of Object.entries(d.rules ?? {})) { let r; try { r = fn({ m, poseAt: (u, c) => poseAt(m, u, c), cycle: cycle(m, 90) }); } catch (e) { r = e.message; } put(`Rule: ${name}`, r === true, r === true ? '' : String(r)); }
  if (!Object.keys(d.rules ?? {}).length) put('The machine has its own rules', false, 'add rules: { "what must always be true": ({ cycle, poseAt }) => true or "what went wrong" }');
  const bad = sources(d); put('Every claim has a source', !bad.length, bad.join('; ') || `${d.facts.length} fact(s)`); if (!d.simplified?.length) put('Simplifications are stated', false, 'list what is left out or exaggerated in simplified: []');
  for (const c of settings(m)) for (const u of [d.input.range[0], ...cycle(m, 5)]) for (const r of d.readouts?.(u, c) ?? []) if (r.value === undefined || Number.isNaN(r.value)) put(`Readout "${r.label}"`, false, `has no value when ${d.input.name} is ${u}`);
  return out;
}
if (process.argv[1]?.endsWith('check.mjs')) run(async () => {
  const o = options(undefined, ['json', 'offline']), t = performance.now(), { m } = await load(o._[0]), r = check(m, { poses: +(o.poses ?? 16) }), D = o.offline ? null : await dead(m.def); if (D?.total) r.push({ name: 'Every source opens', ok: D.gone.length ? false : D.unknown.length ? null : true, text: D.gone.length ? `these pages do not exist: ${D.gone.join(', ')}` : D.unknown.length ? `could not be opened from here, look at them yourself: ${D.unknown.join(', ')}` : `${D.total} page(s)` }); const failed = r.filter((x) => x.ok === false).length;
  if (o.json) console.log(JSON.stringify(r, null, 1)); else { console.log(`\n${m.def.title}: ${m.parts.length} parts\n`); r.forEach((x) => say(x.ok, x.name, x.text)); console.log(`\n${failed ? `${failed} thing(s) to fix` : 'Checks passed'} in ${((performance.now() - t) / 1000).toFixed(1)} s`); } process.exit(failed ? 1 : 0);
});
