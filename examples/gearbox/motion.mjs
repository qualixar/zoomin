// motion.mjs: the numbers of the gearbox and how everything moves. Lengths in mm, angles in degrees, time in seconds of page time.
// The shafts lie along x. The engine is at -x, the wheels at +x. Inside a gear, "dir" is measured in the y-z plane: 90 is up.
import { RAD, meshed, pitchRadius, smooth, track, wrap, clamp } from '../../skills/zoomin/kit/index.mjs';

export const M = 2.8, CD = pitchRadius(54, M), IN = 22, LAY = 32, DOGS = 30;
/** teeth on the layshaft, teeth on the main shaft, where the gear starts along x, which side its dog teeth are on, its collar, which way the collar goes. */
export const GEARS = {
  1: { lay: 15, main: 39, x: 143, side: -1, set: '12', way: 1 }, 2: { lay: 22, main: 32, x: 82, side: 1, set: '12', way: -1 },
  3: { lay: 28, main: 26, x: 61, side: -1, set: '34', way: 1 }, 4: { x: 0, side: 1, set: '34', way: -1 },
  5: { lay: 35, main: 19, x: 225, side: -1, set: '5R', way: 1 }, R: { lay: 15, main: 33, idler: 18, x: 164, side: 1, set: '5R', way: -1 },
};
export const SETS = { 12: { x: 120.5, y: 18 }, 34: { x: 38.5, y: 0 }, '5R': { x: 202.5, y: -18 } };
export const TRAVEL = 10.5, TOUCH = 6.5, WAIT = 2.8; // collar: full travel, where it meets the dog teeth, where it waits against the blocker ring
export const RAIL_Z = 66, LEVER = { x: 165, z: 124, down: 45 };
const p = pitchRadius(33 + 18, M), q = pitchRadius(15 + 18, M), iz = (q * q - p * p - CD * CD) / (2 * CD);
export const IDLER = { y: -Math.sqrt(p * p - iz * iz), z: iz };
const toIdler = Math.atan2(IDLER.z + CD, IDLER.y) / RAD, fromIdler = Math.atan2(-IDLER.z, -IDLER.y) / RAD;

export const layTurn = (input) => meshed({ a: IN, b: LAY, turn: input, dir: -90 });
export const idlerTurn = (input) => meshed({ a: 15, b: 18, turn: layTurn(input), dir: toIdler });
/** Turn of any gear that sits on the main shaft. It follows the input shaft whether or not it is in use. */
export const gearTurn = (g, input) => (g === '4' ? input : g === 'R' ? meshed({ a: 18, b: 33, turn: idlerTurn(input), dir: fromIdler }) : meshed({ a: GEARS[g].lay, b: GEARS[g].main, turn: layTurn(input), dir: 90 }));
/** Turns of the input shaft for one turn of the output shaft. Reverse is negative. */
export const ratio = (g) => (g === '4' ? 1 : (LAY / IN) * (GEARS[g].main / GEARS[g].lay) * (g === 'R' ? -1 : 1));

// ---------- the drive: standing, up through five gears, stop, reverse ----------
export const D = 3.5, END = 70, IDLE = 60;
export const SHIFTS = [[4, 'N', '1'], [14, '1', '2'], [23, '2', '3'], [32, '3', '4'], [41, '4', '5'], [50, '5', 'N'], [57, 'N', 'R'], [66, 'R', 'N']].map(([t, from, to]) => ({ t, from, to }));
const top = (g) => 230 / ratio(g);
/** Speed of the output shaft, degrees a second. It is steady during a shift: the car is heavy and rolls on. */
export const outSpeed = (t) => track([[0, 0], [7.4, 0], [14, top('1')], [17.4, top('1')], [23, top('2')], [26.4, top('2')], [32, top('3')], [35.4, top('3')], [41, top('4')], [44.4, top('4')], [50, 250], [51, 248], [56.5, 0], [60.4, 0], [63.2, -42], [65.8, 0], [90, 0]], t);
const CLEAR = 0.1, SYNC = 0.5, MATCHED = 0.75, PUSH = 0.8, STEP = 0.005, N = Math.round((END * 1.15) / STEP);
export const at = (t) => { let s = null; for (const x of SHIFTS) if (t >= x.t) s = x; return s ? { ...s, f: clamp((t - s.t) / D) } : { t: -9, from: 'N', to: 'N', f: 1 }; };
/** Which gear is truly locked at time t, or null while the input side runs free. */
export const locked = (t) => { const s = at(t); return s.f < CLEAR ? (s.from === 'N' ? null : s.from) : s.f >= MATCHED - 1e-9 ? (s.to === 'N' ? null : s.to) : null; };
/** Adds up the whole drive once. While a gear is locked, the input turns at exactly ratio x output. */
const [IN_T, OUT_T] = (() => {
  const a = new Float64Array(N + 2), o = new Float64Array(N + 2); let w = IDLE, sync = null;
  for (let i = 0; i <= N; i++) {
    const t = i * STEP, n = t + STEP, v = outSpeed(t + STEP / 2); o[i + 1] = o[i] + v * STEP; const s = at(t + STEP / 2), g = locked(t + STEP / 2);
    if (g) { a[i + 1] = a[i] + ratio(g) * (o[i + 1] - o[i]); w = ratio(g) * v; sync = null; continue; }
    if (s.to !== 'N' && s.f >= SYNC && s.f < MATCHED) { // the cone rubs: speed goes smoothly to the new gear's speed, and the teeth arrive in line
      if (!sync) { const long = (MATCHED - SYNC) * D, t1 = s.t + MATCHED * D, w1 = ratio(s.to) * outSpeed(t1), free = a[i] + ((w + w1) / 2) * long; let o1 = o[i]; for (let k = i; k < Math.round(t1 / STEP); k++) o1 += outSpeed((k + 0.5) * STEP) * STEP;
        const pitch = 360 / DOGS, off = wrap(gearTurn(s.to, free) - o1 + pitch / 2, pitch) - pitch / 2, r = (gearTurn(s.to, 1) - gearTurn(s.to, 0)); sync = { t0: t, long, a0: a[i], w0: w, w1, a1: free - off / r }; while (sync.a1 < sync.a0 + (long * Math.max(w, w1)) / 3) sync.a1 += pitch / Math.abs(r); }
      const k = clamp((n - sync.t0) / sync.long), k2 = k * k, k3 = k2 * k; a[i + 1] = (2 * k3 - 3 * k2 + 1) * sync.a0 + (k3 - 2 * k2 + k) * sync.long * sync.w0 + (3 * k2 - 2 * k3) * sync.a1 + (k3 - k2) * sync.long * sync.w1; continue;
    }
    if (s.to === 'N') w += (IDLE - w) * (1 - Math.exp(-STEP * 1.6)); a[i + 1] = a[i] + w * STEP;
  } return [a, o];
})();
const read = (T, t) => { const x = clamp(t / STEP, 0, N - 1e-6), i = Math.floor(x); return T[i] + (T[i + 1] - T[i]) * (x - i); };

/** Collar positions, lever and blocker ring during the drive. */
function shifting(t) {
  const s = at(t), f = s.f, move = { 12: 0, 34: 0, '5R': 0 }, rub = {}; let y = 0;
  const out = s.from === 'N' ? 0 : 1 - smooth(0, 0.2, f), go = s.to === 'N' ? 0 : (WAIT / TRAVEL) * smooth(0.4, SYNC, f) + (1 - WAIT / TRAVEL) * smooth(PUSH, 1, f);
  if (s.from !== 'N' && out > 0) move[GEARS[s.from].set] = GEARS[s.from].way * TRAVEL * out; if (s.to !== 'N' && go > 0) move[GEARS[s.to].set] = GEARS[s.to].way * TRAVEL * go;
  const row = (g) => (g === 'N' ? 0 : SETS[GEARS[g].set].y); y = row(s.from) + (row(s.to) - row(s.from)) * smooth(0.22, 0.38, f);
  if (s.to !== 'N') rub[s.to] = smooth(0.42, 0.49, f) * (1 - smooth(MATCHED, 0.79, f)); return { move, y, rub };
}
/** Everything about one moment: u is time, choice is 'drive' or a gear held by the reader. */
export function state(u, choice = 'drive') {
  if (choice !== 'drive') { const input = 150 * u, g = choice, move = { 12: 0, 34: 0, '5R': 0 }; if (g !== 'N') move[GEARS[g].set] = GEARS[g].way * TRAVEL; return { input, output: g === 'N' ? 0 : gearTurn(g, input), inSpeed: 150, outSpeed: g === 'N' ? 0 : 150 / ratio(g), move, y: g === 'N' ? 0 : SETS[GEARS[g].set].y, rub: {}, gear: g, lock: g === 'N' ? null : g }; }
  const t = Math.max(0, u), h = 0.02, a = Math.max(0, t - h), lock = locked(t), s = at(t), input = read(IN_T, t), output = read(OUT_T, t);
  return { input, output, inSpeed: (read(IN_T, t + h) - read(IN_T, a)) / (t + h - a), outSpeed: outSpeed(t), ...shifting(t), gear: s.f >= 1 ? s.to : s.f <= 0 ? s.from : null, to: s.to, from: s.from, lock };
}
