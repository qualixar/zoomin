// film.mjs: the film part of a machine: which input and which camera at each moment. Shared by the preview, the check and Blender.
import { track, add, mul, unit, sub, len } from './path.mjs';
/** Reads def.film and fills in sensible values. With no film written, the camera makes one slow turn with a push in. */
export function filmOf(m) {
  const f = m.def.film ?? {}, seconds = f.seconds ?? 10, fps = f.fps ?? 24, [a, b] = m.def.input.range, cycles = f.cycles ?? 1, size = f.size ?? [1080, 1920], loop = f.loop ?? true, tall = size[1] > size[0];
  const input = typeof f.input === 'function' ? f.input : Array.isArray(f.input) ? (t) => track(f.input, t) : (t) => a + ((b - a) * cycles * t) / seconds;
  const wide = m.size * (tall ? 3.7 : 2.1), orbit = Array.from({ length: 9 }, (_, i) => { const q = ((-50 + i * 45) * Math.PI) / 180, k = i % 8 === 4 ? 0.62 : i % 8 === 0 ? 1 : 0.82; return [(seconds * i) / 8, { eye: add(m.centre, mul([Math.cos(q), Math.sin(q), 0.45], wide * k)), to: m.centre, lens: 50 }]; });
  const keys = Array.isArray(f.camera) ? f.camera : orbit, row = ([t, k]) => [t, [...k.eye, ...(k.to ?? m.centre), k.lens ?? 50, k.roll ?? 0, k.blur ?? 0, k.lamp ?? 0]], rows = keys.map(row).sort((x, y) => x[0] - y[0]);
  if (loop && rows.length > 1 && Array.isArray(f.camera) && Math.abs(rows.at(-1)[0] - seconds) > 1e-6) rows.push([seconds, rows[0][1]]);
  const camera = typeof f.camera === 'function' ? (t) => ({ lens: 50, roll: 0, blur: 0, lamp: 0, to: m.centre, ...f.camera(t) }) : (t) => { const v = track(rows, t, loop && rows.length > 2 ? { loop: seconds } : {}); return { eye: v.slice(0, 3), to: v.slice(3, 6), lens: v[6], roll: v[7], blur: v[8], lamp: v[9] }; };
  return { seconds, fps, size, loop, frames: Math.round(seconds * fps), input, camera, controls: { ...m.start, ...f.controls }, mood: f.mood ?? m.def.mood ?? 'paper', exposure: f.exposure ?? 0, written: !!m.def.film };
}
/** Up-and-down angle of view for a lens, on a 24 mm high film. */
export const viewAngle = (lens) => (2 * Math.atan(12 / lens) * 180) / Math.PI;
export const ahead = (c) => unit(sub(c.to, c.eye)); export { len };
