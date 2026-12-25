// mech.mjs: how common mechanisms move. All angles in degrees, turning counter-clockwise seen from the end of the axis.
// Gears start with a tooth centred on +X when turn = 0. Use these instead of guessing: teeth then always meet gaps.
import { RAD, clamp, wrap } from './path.mjs';

/** Turn of gear B, driven by gear A. `dir`: direction from A's centre to B's centre. */
export const meshed = ({ a, b, turn, dir = 0 }) => dir + 180 - 180 / b + ((dir - turn) * a) / b;
/** Turn of a small gear rolling inside a ring gear. `dir`: direction from the ring's centre to the small gear. */
export const insideRing = ({ ring, gear, turn = 0, dir = 0 }) => dir - ((dir - turn) * ring) / gear;
/** How far a rack slides (along +X) under a pinion that sits above it. */
export function rackSlide({ teeth, module, turn, rackTeeth = 2 }) {
  const pitch = Math.PI * module; return ((teeth * module) / 2) * turn * RAD + (wrap(teeth / 4, 1) + (rackTeeth % 2 ? 0.5 : 0)) * pitch;
}
/** Sun, planets and ring. hold: which one stands still ('ring', 'carrier' or 'sun'). turn: of the driver (the sun, or the carrier when the sun is held). */
export function planetary({ sun, planet, planets = 3, turn, hold = 'ring' }) {
  const ring = sun + 2 * planet; if ((sun + ring) % planets) throw new Error(`${planets} planets cannot be spaced evenly: sun + ring teeth (${sun} + ${ring}) must divide by ${planets}.`);
  const sunTurn = hold === 'sun' ? 0 : turn, carrier = hold === 'ring' ? (turn * sun) / (sun + ring) : hold === 'sun' ? turn : 0;
  const one = (k) => { const dir = carrier + (k / planets) * 360; return { dir, turn: meshed({ a: sun, b: planet, turn: sunTurn, dir }) }; }, first = one(0);
  return { ring: first.dir - ((first.dir - first.turn) * planet) / ring, sun: sunTurn, carrier, planets: Array.from({ length: planets }, (_, k) => one(k)), ringTeeth: ring, ratio: hold === 'ring' ? (sun + ring) / sun : hold === 'carrier' ? -ring / sun : ring / (sun + ring) };
}
/** Crank, rod and piston. The piston slides along `up` (here called z), the crank turns from top centre. */
export function sliderCrank({ throw: r, rod, turn, offset = 0 }) {
  const y = r * Math.sin(turn * RAD), z = r * Math.cos(turn * RAD), reach = rod * rod - (y - offset) ** 2; if (reach < 0) throw new Error('The rod is too short for this crank.');
  const slide = z + Math.sqrt(reach); return { pin: [y, z], slide, lean: Math.atan2(offset - y, slide - z) / RAD };
}
/** Four-bar linkage. Pivots at [0,0] and [ground,0]. Returns joint positions and bar angles. */
export function fourBar({ ground, crank, coupler, rocker, turn, branch = 1 }) {
  const a = [crank * Math.cos(turn * RAD), crank * Math.sin(turn * RAD)], dx = ground - a[0], dy = -a[1], d = Math.hypot(dx, dy), x = (coupler ** 2 - rocker ** 2 + d * d) / (2 * d), h2 = coupler ** 2 - x * x;
  if (h2 < 0) throw new Error(`These bars cannot join when the crank is at ${turn.toFixed(0)} degrees.`);
  const h = Math.sqrt(h2) * branch, b = [a[0] + (x * dx - h * dy) / d, a[1] + (x * dy + h * dx) / d];
  return { a, b, coupler: Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD, rocker: Math.atan2(b[1], b[0] - ground) / RAD };
}
/** Geneva drive: one steady turn of the crank moves the slotted wheel on by one slot, then holds it. Wheel centre at distance `centre` along +X. */
export function geneva({ slots, turn, centre }) {
  const step = 360 / slots, r = centre * Math.sin(Math.PI / slots), a = wrap(turn + 180) - 180, n = Math.floor((turn + 180) / 360), live = 90 - 180 / slots;
  const sway = (x) => Math.atan2(r * Math.sin(x * RAD), centre - r * Math.cos(x * RAD)) / RAD;
  return { crank: r, wheel: -(n * step + (a <= -live ? -step / 2 : a >= live ? step / 2 : sway(a))), moving: Math.abs(a) < live };
}
/** Smooth cam lift, 0 to 1, that rises, holds and falls. All in cam degrees. */
export function camLift(turn, { rise = 60, hold = 30, fall = 60, start = 0 } = {}) {
  const a = wrap(turn - start), cyc = (t) => t - Math.sin(2 * Math.PI * t) / (2 * Math.PI);
  return a < rise ? cyc(a / rise) : a < rise + hold ? 1 : a < rise + hold + fall ? 1 - cyc((a - rise - hold) / fall) : 0;
}
/** Outline of a cam that pushes a flat follower by lift(angle) above a base circle. `lift` returns a length for a cam angle in degrees. */
export function camOutline(base, lift, n = 180) {
  const h = 0.01, at = (q) => base + lift(q);
  for (let q = 0; q < 360; q += 1) if (at(q) + (at(q + 1) - 2 * at(q) + at(q - 1)) / RAD ** 2 < 0) throw new Error(`No real cam can do this with a flat follower: near ${q} degrees the outline would fold over itself. Use a bigger base circle, less lift or a slower rise.`);
  return Array.from({ length: n }, (_, i) => { const q = (i / n) * 360, r = at(q), d = (at(q + h) - at(q - h)) / (2 * h * RAD), c = Math.cos(q * RAD), s = Math.sin(q * RAD); return [r * c - d * s, r * s + d * c]; });
}
/** A weight on a spring, let go at 1 and settling to 0. t in seconds, hz: swings per second, damping: 0 rings for ever, 1 does not overshoot. */
export function settle(t, { hz = 2, damping = 0.2 } = {}) {
  if (t <= 0) return 1; const w = 2 * Math.PI * hz, z = clamp(damping, 0, 1); if (z >= 1) return Math.exp(-w * t) * (1 + w * t);
  const d = w * Math.sqrt(1 - z * z); return Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t));
}
