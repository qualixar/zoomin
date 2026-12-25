// flight.mjs: the film. One camera, no cuts, behind one drop of petrol. Everything is a function of the crank angle n, which here runs on past 720.
import { RAD, along, track, add, sub, mul, unit, len, smooth, mix } from '../../skills/zoomin/kit/index.mjs';
import { X, WAY_IN, WAY_MOUTH, WAY_OUT, SPARK_AT, hero } from './motion.mjs';
const long = (p) => p.slice(1).reduce((s, q, i) => s + len(sub(q, p[i])), 0), here = (p) => add(p, [X[0], 0, 0]);
const whole = long(WAY_MOUTH), after = long(WAY_IN), f = (x) => (whole - after + x * after) / whole;
/** Seconds against crank angle. Slow at the drop, the valve and the spark. */
export const PACE = [[0, -340], [2.1, -78], [3.2, -48], [6.6, 95], [7.7, 135], [10.2, 310], [11.4, 344], [13.4, 380], [15.6, 505], [17.2, 590], [18.6, 640], [20.8, 752], [26, 1100]], SECONDS = 26;
const IN = [[-78, 0], [-62, f(-0.13)], [-20, f(0.07)], [40, f(0.42)], [80, f(0.68)], [106, f(0.84)], [120, f(0.915)], [138, 1]];
const INSIDE = [[138, here(WAY_IN.at(-1))], [165, [-168, -14, 203]], [205, [-170, -16, 188]], [260, [-172, -13, 198]], [310, [-172, -7, 217]], [345, [-171, 0, 227.6]], [372, [-171, 0, 228.4]], [412, [-171, 0, 213]], [480, [-168, 2, 192]], [550, [-168, 5, 198]], [596, WAY_OUT[0]]];
const OUT = [[596, 0], [618, 0.035], [638, 0.09], [668, 0.27], [708, 0.6], [752, 1]];
const START = [-50, -345, 512], BEFORE = [[-340, START], [-230, [-85, -300, 500]], [-130, [-139, -230, 452]], [-78, here(WAY_MOUTH[0])]];
const AFTER = [[752, WAY_OUT.at(-1)], [800, [-520, 172, 48]], [860, [-760, 20, 150]], [930, [-780, -380, 250]], [1000, [-500, -690, 330]], [1060, [-190, -520, 460]], [1100, START]];
export const eyeAt = (n) => (n < -78 ? track(BEFORE, n) : n < 138 ? here(along(WAY_MOUTH, track(IN, n))) : n < 596 ? track(INSIDE, n) : n < 752 ? along(WAY_OUT, track(OUT, n)) : track(AFTER, n));
const way = (yaw, pitch) => [Math.cos(yaw * RAD) * Math.cos(pitch * RAD), Math.sin(yaw * RAD) * Math.cos(pitch * RAD), Math.sin(pitch * RAD)];
const TURN = [[744, [180, 0]], [752, [275, 5]], [770, [318, 6]], [815, [342, 3]], [870, [362, 0]], [930, [385, -6]], [1000, [414, -14]], [1060, [445, -24]], [1100, [464, -29]]], FIRST = [[-340, [104, -29]], [-230, [100, -40]], [-140, [94, -68]], [-78, [90, -80]]];
const ahead = (path, k, d) => along(path, Math.min(1, k + d));
/** Which way the camera looks. */
const look = (n) => {
  if (n >= 752) return way(...track(TURN, n)); const e = eyeAt(n);
  const pass = (n < 138 ? sub(here(ahead(WAY_MOUTH, track(IN, Math.max(n, -78)), 0.075)), e) : n >= 590 ? sub(ahead(WAY_OUT, track(OUT, Math.max(596, n)), 0.05), e) : null), to = (p) => unit(sub(p, e)), chase = n > -58 && n < 735 ? to(hero(n)) : null;
  if (n < -58) return unit(mix(way(...track(FIRST, Math.min(n, -78))), unit(pass), smooth(-95, -60, n)));
  if (n < 138) { const m = smooth(-58, -30, n) * 0.6 + 0.4 * smooth(100, 138, n); return unit(mix(unit(pass), chase, m)); }
  if (n < 596) { const spark = to([X[0] + SPARK_AT[0], SPARK_AT[1], SPARK_AT[2] - 1]), a = smooth(300, 340, n) * (1 - smooth(372, 440, n)), out = to(WAY_OUT[3]), b = smooth(500, 580, n); return unit(mix(unit(mix(chase, spark, a)), out, b)); }
  const straight = len(pass) > 1 ? unit(pass) : [-1, 0, 0]; return unit(mix(mix(to(WAY_OUT[5]), straight, smooth(596, 622, n)), way(...track(TURN, Math.max(743, n))), smooth(743, 752, n)));
};
const LENS = [[-340, 30], [-110, 24], [-60, 15], [100, 14], [140, 14], [345, 15], [600, 13], [720, 16], [800, 22], [900, 27], [1000, 28], [1100, 30]], ROLL = [[-340, 0], [-60, 0], [60, 10], [130, -6], [345, 0], [600, 0], [680, -14], [752, 0], [1100, 0]];
export const crankAt = (t) => track(PACE, t);
export const camera = (t) => { const n = crankAt(t), eye = eyeAt(n), d = look(n); return { eye, to: add(eye, mul(d, n < -90 || n > 760 ? 320 : 40)), lens: track(LENS, n), roll: track(ROLL, n), blur: 0, lamp: 0 }; };
/** A small lamp just behind the lens, for Blender: inside a pipe there is no other light. */
export const headlamp = (n) => { const e = eyeAt(n), d = look(n); return { at: add(sub(e, mul(d, 4.5)), [0, 0, 0]), glow: track([[-90, 0], [-60, 22], [100, 22], [150, 150], [330, 60], [350, 25], [470, 120], [580, 90], [625, 22], [740, 14], [756, 0]], Math.min(756, Math.max(-90, n))), show: n > -80 && n < 752 }; };
