// motion.mjs: sizes (mm), timing and routes. Crank along x, pistons along z, inlet side is -y, exhaust side is +y.
// u is the crank angle in degrees. 0 is cylinder 1 at the top, starting to breathe in. A full cycle is 720.
import { RAD, sliderCrank, wrap, clamp, along, track, smooth, add, mul } from '../../skills/zoomin/kit/index.mjs';
export const PITCH = 94, BORE = 86, THROW = 43, ROD = 145, CROWN = 32, DECK = 220.6, HEAD = 221.8, FLOOR = 298;
export const X = [-141, -47, 47, 141], DELAY = [0, 540, 180, 360]; // cylinders 1 to 4. Firing order 1-3-4-2
export const SPARK = 345, TILT = 22, C = Math.cos(TILT * RAD), S = Math.sin(TILT * RAD), FACE = 228.4, SPREAD = 21, SPARK_AT = [20, 0, 231.6];
export const theta = (u, k) => wrap(u - DELAY[k], 720);
// ---------- valves: opened by cams with a flat follower ----------
export const LIFT = 10.5, HALF = 128, IN_PEAK = 114, EX_PEAK = 606, BASE = 19.5, QUICK = 0.2; // valve is open for 2 x HALF degrees of crank
const bump = (d) => { const t = 1 - Math.abs(d) / HALF; return t <= 0 ? 0 : LIFT * (t < QUICK ? (t * t) / QUICK : 1 - (1 - t) ** 2 / (1 - QUICK)); };
const near = (a, b) => wrap(a - b + 360, 720) - 360;
export const liftIn = (q) => bump(near(q, IN_PEAK)), liftEx = (q) => bump(near(q, EX_PEAK));
/** Point in a valve's own frame: s along the stem, r out from it, towards the cylinder's middle turned by `way` degrees round the stem. side -1 inlet, +1 exhaust. */
export const atValve = (side, s, r = 0, way = 0) => { const c = Math.cos(way * RAD), e = Math.sin(way * RAD); return [r * e, side * (SPREAD + S * s) - side * C * r * c, FACE + C * s + S * r * c]; };
export const stem = (side) => [0, side * S, C];
export const CAM_S = 105 + BASE + 0.1, CAM = [Math.abs(atValve(1, CAM_S)[1]), atValve(1, CAM_S)[2]];
// ---------- crank ----------
export const crank = (q) => sliderCrank({ throw: THROW, rod: ROD, turn: q });
export const crown = (q) => crank(q).slide + CROWN;
/** Height of the chamber roof above a point of the cylinder: two sloping faces, one for each valve. */
export const roof = (y) => Math.min(FACE + ((y + SPREAD) * S) / C, FACE + ((SPREAD - y) * S) / C);
const AREA = Math.PI * (BORE / 2) ** 2;
/** Space above the flat top of the cylinder block, in cubic mm: summed over the roof, plus the gasket gap. */
export const CHAMBER = (() => { let v = 0; const n = 86; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i - 42.5, y = j - 42.5; if (x * x + y * y < 1849) v += Math.max(roof(y), HEAD) - DECK; } return v; })();
export const volume = (q) => CHAMBER + AREA * (DECK - crown(q));
export const SQUEEZE = volume(180) / volume(0), LITRES = (AREA * 2 * THROW * 4) / 1e6;
// ---------- passages ----------
const curve = (p, n = 6) => p.slice(1).flatMap((b, i) => { const a = p[i], z = p[i - 1] ?? a, c = p[i + 2] ?? b; return Array.from({ length: n }, (_, k) => { const t = k / n; return a.map((v, j) => 0.5 * (2 * v + (b[j] - z[j]) * t + (2 * z[j] - 5 * v + 4 * b[j] - c[j]) * t * t + (3 * v - z[j] - 3 * b[j] + c[j]) * t ** 3)); }); }).concat([p.at(-1)]);
/** Middle line of the inlet passage: from the open mouth down to the valve. x is measured from the cylinder. */
export const INLET = curve([[0, -226, 400], [0, -222, 372], [0, -206, 339], [0, -178, 312], [0, -142, 290], [0, -100, 270], [0, -66, 256.5], [0, -45, 249.5], [0, -32, 244.5], atValve(-1, 7)]);
export const PORT_EX = curve([atValve(1, 7), [0, 32, 244.5], [0, 45, 248.5], [0, 66, 250.5], [0, 100, 250.5]]);
export const COLLECT = [-52, 176, 92], OUTLET = [-345, 176, 20];
export const branch = (k) => { const x = X[k], c = COLLECT[0], f = (t) => x + (c - x) * t; return curve([[x, 100, 250.5], [x, 136, 247], [f(0.12), 162, 222], [f(0.5), 173, 172], [f(0.86), 176, 132], COLLECT]); };
export const TAIL = curve([COLLECT, [-58, 176, 58], [-85, 176, 30], [-135, 176, 20], OUTLET]);
/** Exhaust line for cylinder k from the valve to the open air, in machine space. */
const OUT = X.map((x, k) => [...PORT_EX.map(([a, y, z]) => [a + x, y, z]), ...branch(k).slice(1), ...TAIL.slice(1)]);
export const INJECT = [0, -206, 331];
// How a drop slips round the open valve head. Exhaust runs the other way.
const slip = (side, seat, way, out = [3.5, 8.5, 9.2]) => [[8.6, 16], [9.5, 8], [seat - 4.4, 1.6], [seat + out[0], -4.5], [seat + out[1], -10.5], [seat + out[2], -18]].map(([r, s]) => atValve(side, s, r, way));
export const SLIP_IN = slip(-1, 17, -78), SLIP_EX = slip(1, 14.5, -78, [2.2, 6.2, 7.5]).reverse();
const cutAfter = INLET.findIndex((p) => p[1] > -206), clear = (p) => add(p, [-smooth(262, 246, p[2]) * 7.5, 0, 0]); // keeps to one side of the valve stem
export const WAY_IN = [INJECT, ...INLET.slice(cutAfter).filter((p) => p[2] > 248).map(clear), ...SLIP_IN], WAY_MOUTH = [...INLET.slice(0, cutAfter), ...WAY_IN.slice(1)];
export const WAY_OUT = [...SLIP_EX, ...PORT_EX.filter((p) => p[1] > 37).map(clear).map((p) => add(p, [X[0], 0, 0])), ...branch(0).slice(1), ...TAIL.slice(1)].map((p, i) => (i < SLIP_EX.length ? add(p, [X[0], 0, 0]) : p));
// ---------- the one drop we follow (cylinder 1) ----------
const inMachine = (p) => add(p, [X[0], 0, 0]), F_IN = [[-62, 0], [-20, 0.2], [40, 0.55], [80, 0.8], [104, 0.915], [122, 1]], F_OUT = [[584, 0], [606, 0.045], [625, 0.12], [660, 0.36], [700, 0.7], [742, 1]];
const INSIDE = [[122, inMachine(WAY_IN.at(-1))], [150, [-148, 4, 188]], [185, [-130, 14, 166]], [225, [-124, -6, 160]], [265, [-146, -12, 176]], [305, [-140, 2, 206]], [345, [-131, 0, 229]], [372, [-131, 0, 229]], [420, [-138, 0, 206]], [480, [-146, -6, 176]], [540, [-160, -4, 186]], [584, WAY_OUT[0]]];
/** Where our drop is. It is petrol until the fire reaches it, hot gas after that. n: angle, not wrapped. */
export const hero = (n) => (n < 122 ? inMachine(along(WAY_IN, track(F_IN, n))) : n < 584 ? track(INSIDE, n) : n <= 742 ? along(WAY_OUT, track(F_OUT, n)) : track([[742, WAY_OUT.at(-1)], [766, [-415, 166, 24]]], n));
export const HERO = { born: -62, burnt: 372, gone: 766 };
// ---------- the crowd: every cylinder's gas as small dots ----------
export const DOTS = 44, noise = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const seat = (i, k, q) => { const r = 36 * Math.sqrt(noise(i, 1)), a = noise(i, 2) * 6.283 + q * 0.006, x = r * Math.cos(a), y = r * Math.sin(a), lo = crown(q) + 2.5, hi = roof(y) - 5; return [X[k] + x, y, lo + Math.max(0, hi - lo) * noise(i, 3)]; };
const EXIT = OUT.map((p) => p);
/** Dots of one cylinder at its own angle q: fresh ones, then burnt ones. */
export function crowd(k, q) {
  const fresh = [], burnt = [], still = [X[k], 0, crown(q) - 14, 0.001];
  for (let i = 0; i < DOTS; i++) {
    const come = -70 + noise(i, 4) * 170, go = 500 + noise(i, 5) * 150, burn = SPARK + 6 + Math.hypot(...[0, 1].map((a) => seat(i, k, SPARK)[a] - [X[k] + SPARK_AT[0], 0][a])) * 0.55, n = q > 640 ? q - 720 : q, size = 0.75 + noise(i, 6) * 0.6;
    let f = null, b = null;
    if (n >= come && q < burn + 1 || (n < 0 && n >= come)) { const t = (n - come) / 95; if (t < 1) { const j = (noise(i, 7) - 0.5) * 14 * smooth(1, 0.7, t), p = along(WAY_MOUTH, t); f = add(p, [X[k] + j * 0.8, j * 0.3, 0]); } else { const a = add(WAY_MOUTH.at(-1), [X[k], 0, 0]), s = seat(i, k, q), m = smooth(1, 1.45, t); f = a.map((v, j) => v + (s[j] - v) * m); } }
    if (q >= burn) { const t = (q - go) / 70; if (t < 0) b = seat(i, k, q); else { const a = add(SLIP_EX[0], [X[k], 0, 0]), s = seat(i, k, Math.min(q, 719)); if (t < 0.45) { const m = smooth(0, 0.45, t); b = s.map((v, j) => v + (a[j] - v) * m); } else b = along([a, ...SLIP_EX.slice(1).map((p) => add(p, [X[k], 0, 0])), ...EXIT[k].slice(8)], (t - 0.45) / 1.6); } }
    fresh.push(f ? [...f, size] : still); burnt.push(b && q < 719 ? [...b, size * 1.25] : still);
  }
  return { fresh, burnt };
}
/** Flame in one cylinder: how bright, and how far it has spread. */
export const flame = (q) => ({ level: smooth(SPARK, SPARK + 12, q) * (1 - smooth(398, 486, q)) * 0.85, front: 0.05 + 0.95 * smooth(SPARK - 4, 392, q) });
export const STROKES = ['breathing in', 'squeezing', 'burning', 'pushing out'], stroke = (q) => STROKES[Math.min(3, Math.floor(q / 180))];
// ---------- timing chain ----------
export const TEETH = 20, LINK = 8, CHAIN_X = 208, R_CRANK = LINK / 2 / Math.sin(Math.PI / TEETH), R_CAM = LINK / 2 / Math.sin(Math.PI / TEETH / 2);
export { clamp, mul };
