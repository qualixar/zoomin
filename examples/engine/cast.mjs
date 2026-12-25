// cast.mjs: how the castings are carved. Run `node bake.mjs` after changing anything here: the page reads the finished castings.mjs.
import * as M from './motion.mjs';
import { box, rod, pipe, half, any, all, without, melt, carve } from './solid.mjs';
const { X, FACE, HEAD, DECK, FLOOR, CAM, CROWN, INLET, PORT_EX, atValve, stem } = M;
export const make = {}, seatOut = [22, 19.3], port = [16, 14], throat = [17, 14.5];
// ---------- cylinder head, one bay per cylinder ----------
const bay = (() => {
  const cam = [-1, 1].map((e) => rod([-60, e * CAM[0], CAM[1]], [60, e * CAM[0], CAM[1]], 13.3));
  const tower = [-1, 1].flatMap((e) => [-47, 47].map((x) => box([x - 9, e * CAM[0] - 22, FLOOR - 6], [x + 9, e * CAM[0] + 22, CAM[1]], 1)));
  const boss = [-1, 1].map((e) => rod(atValve(e, 52), atValve(e, 94), 24)), up = (y) => Math.abs(y);
  const body = melt(7, any(box([-70, -100, HEAD], [70, 100, 288], 3), box([-70, -111, 282], [70, 111, FLOOR], 3)), ...boss, ...tower);
  const rail = any(box([-70, -111, 286], [70, -103, CAM[1]], 1), box([-70, 103, 286], [70, 111, CAM[1]], 1)), ribs = any(...[-30, 0, 30].flatMap((x) => [box([x - 2.5, -107, 250 + (Math.abs(x) < 9 ? 35 : 0)], [x + 2.5, -90, 290], 1), box([x - 2.5, 90, 270], [x + 2.5, 107, 290], 1)]));
  const n = [-1, 1].map((e) => half([0, e * M.SPREAD, FACE], stem(e))), chamber = all((x, y, z) => Math.hypot(x, y) - M.BORE / 2, ...n);
  const holes = [-1, 1].flatMap((e, i) => [rod(atValve(e, -4), atValve(e, 7.6), seatOut[i] + 0.1), rod(atValve(e, 2), atValve(e, 13), throat[i]), rod(atValve(e, 5), atValve(e, 80), 7), rod(atValve(e, 60), atValve(e, 130), 19.4)]);
  const water = [box([-60, -11, 262], [4, 11, 284], 5), box([-60, -90, 229], [60, -66, 236], 3), box([-60, 62, 228], [60, 90, 233], 2.4), box([-60, 70, 271], [60, 92, 284], 5), box([-60, -92, 283.5], [60, -78, 291], 3)];
  const plug = [rod([20, 0, 222], [20, 0, 264], 7.3), rod([20, 0, 262], [20, 0, 400], 13)];
  return without(any(body, rail, ribs), chamber, ...holes, ...water, ...plug, ...cam, pipe([...INLET.filter((p) => p[1] > -99), [0, -115, 276.8]].sort((a, b) => a[1] - b[1]), port[0]), pipe([...PORT_EX, [0, 120, 250.5]], port[1]));
})();
const slab = (f, a, b) => (x, y, z) => Math.max(f(x, y, z), a - x, x - b);

make.headBay = () => carve(slab(bay, -47, 47), [-47, -112, HEAD], [47, 112, CAM[1]], 2.7)
make.headCut = () => carve(slab(bay, 0, 47), [0, -112, HEAD], [47, 112, CAM[1]], 2.4, [[0, 0]]);

// ---------- block ----------
const blockBay = (() => {
  const wall = melt(14, box([-70, -57, 60], [70, 57, DECK], 3), box([-70, -92, -32], [70, 92, 84], 8), box([-70, -92, -32], [70, 92, -10], 1));
  const ribs = any(...[-31, 0, 31].map((x) => box([x - 3, -72, 76], [x + 3, 72, DECK - 12], 1.5)), box([-70, -63, DECK - 9], [70, 63, DECK], 1.5));
  const plugs = any(...[-1, 1].map((e) => rod([0, e * 70, 165], [0, e * 58, 165], 15))), dents = any(...[-1, 1].map((e) => rod([0, e * 71, 165], [0, e * 64, 165], 12)));
  const barrel = rod([0, 0, 92], [0, 0, DECK + 5], 50), hole = rod([0, 0, 20], [0, 0, DECK + 9], M.BORE / 2 + 0.35), water = without(box([-70, -51, 128], [70, 51, 207], 5), rod([0, 0, 100], [0, 0, 240], 48.4), rod([-94, 0, 100], [-94, 0, 240], 48.4), rod([94, 0, 100], [94, 0, 240], 48.4));
  const pit = without(any(box([-36, -84, -60], [36, 84, 98], 7), box([-70, -84, -60], [70, 84, 0.1], 0)), barrel), mains = rod([-70, 0, 0], [70, 0, 0], 27.2);
  return without(any(without(any(melt(5, wall, ribs), plugs), dents), all(barrel, box([-60, -57, 80], [60, 57, DECK]))), hole, water, pit, mains);
})();
const clip = (f, x0, x1, y0 = -200) => (x, y, z) => Math.max(f(x, y, z), x0 - x, x - x1, y0 - y);

make.blockBayWhole = () => carve(slab(blockBay, -47, 47), [-47, -93, -32], [47, 93, DECK], 3.1)
make.blockBayHalf = () => carve(clip(blockBay, -47, 47, 0), [-47, 0, -32], [47, 93, DECK], 2.8, [[1, 0]])
make.blockBayQuarter = () => carve(clip(blockBay, 0, 47, 0), [0, 0, -32], [47, 93, DECK], 2.6, [[1, 0], [0, 0]]);
const pan = without(any(box([-188, -90, -120], [188, 90, -39], 12), box([-188, -92, -41.5], [188, 92, -36.4], 1)), box([-183, -85, -115], [183, 85, 0], 9), rod([-195, 0, 0], [195, 0, 0], 64)), panX = (x) => (f) => (a, b, c) => Math.max(f(a, b, c), x - a, -b);

make.sumpWhole = () => carve(all(pan, box([-300, -300, -200], [300, 300, -36.4])), [-188, -92, -120], [188, 92, -36], 3.6)
make.sumpCut = () => carve(panX(X[0])(all(pan, box([-300, -300, -200], [300, 300, -36.4]))), [X[0], 0, -120], [188, 92, -36], 3.2, [[1, 0], [0, X[0]]]);

make.sumpFilm = () => carve((a, b, c) => Math.max(pan(a, b, c), c + 36.4, Math.min(a + 94, -b)), [-188, -92, -120], [188, 92, -36], 3.6, [[1, 0], [0, -94]]);
make.pistonShape = () => (() => {
  const r = 42.55, ring = (z) => (x, y, w) => Math.max(38.4 - Math.hypot(x, y), Math.abs(w - z) - 1.35), b = CROWN;
  const pockets = [-1, 1].map((e, i) => { const t = [stem(e)[1], stem(e)[2]], d = 219.1 - 220 + CROWN; return rod([0, e * (M.SPREAD + 1.5) - t[0] * 0, d - 0.1 - Math.abs(t[0]) * 0], [0, e * (M.SPREAD + 1.5) + t[0] * 40, d + t[1] * 40], [21.5, 18.5][i]); });
  const f = without(rod([0, 0, -24], [0, 0, b], r), ring(27), ring(21), ring(15.2), rod([0, 0, -40], [0, 0, 9.5], 36.5), box([-14.2, -19, -5], [14.2, 19, 17.5], 2), rod([-60, 0, 0], [60, 0, 0], 10.2), box([24.5, -23, -60], [60, 23, 9], 4), box([-60, -23, -60], [-24.5, 23, 9], 4), ...pockets), pin = without(any(box([14.5, -17, -15], [31, 17, 12], 5), box([-31, -17, -15], [-14.5, 17, 12], 5)), rod([-60, 0, 0], [60, 0, 0], 10.2));
  return carve(any(f, pin), [-43, -43, -24], [43, 43, CROWN], 1.9);
})();
const INNER = 16, runner = (() => {
  const flare = (x, y, z) => (z > 366 ? ((z - 366) / 34) ** 2 * 11 : 0), f = without(any(melt(5, pipe(INLET.filter((p) => p[1] < -96), (x, y, z) => INNER + 3.6 + flare(x, y, z)), rod([0, -232, 331], [0, -204, 331], 10.5), box([-26.6, -110.5, 246], [26.6, -101.4, 283.5], 3.5)), rod([0, -226, 393], [0, -226, 400], 32)), pipe([...INLET, atValve(-1, 0)].filter((p) => p[1] < -80), (x, y, z) => INNER + flare(x, y, z)), rod([0, -226, 398], [0, -226, 420], 27), rod([0, -260, 331], [0, -206, 331], 6.4), ...[-25, 25].map((x) => rod([x, -120, 270], [x, -90, 270], 3.4)));
  return (x0) => carve((x, y, z) => Math.max(f(x, y, z), y + 101.4, Math.min(y + 112.5, z - 277.5), z - 399, x0 - x), [Math.max(x0, -33), -260, 244], [33, -101, 399], 2.3, x0 === 0 ? [[0, 0]] : []);
})();

make.runnerWhole = () => runner(-60)
make.runnerCut = () => runner(0);
const exhaust = (() => {
  const ways = X.map((x, k) => pipe(M.branch(k), 17.6)), ins = X.map((x, k) => pipe([[x, 90, 250.5], ...M.branch(k)], 14)), out = M.OUTLET;
  const f = without(any(melt(9, ...ways, pipe(M.TAIL, 24)), ...X.map((x) => melt(4, box([x - 32, 101.4, 228], [x + 32, 109.5, 267.5], 4), pipe([[x, 104, 250.5], [x, 118, 250.5]], 18))), rod([-120, 176, 20.5], [-112, 176, 20.7], 33)), ...ins, pipe([...M.TAIL, [out[0] - 30, 176, 20]], 20), ...X.flatMap((x) => [-25, 25].map((d) => rod([x + d, 90, 250.5], [x + d, 120, 250.5], 3.4))));
  return (cut) => carve((x, y, z) => Math.max(f(x, y, z), 101.4 - y, out[0] - x, cut ? Math.min(X[0] - x, z - 200) * 1 : -1e3), [out[0], 101, -6], [175, 206, 274], 2.7, cut ? [[0, X[0]]] : []);
})();

make.exhaustWhole = () => exhaust(false)
make.exhaustCut = () => exhaust(true);
const lid = (x0, x1, y, z0, z1, r, t) => without(box([x0, -y, z0 - 40], [x1, y, z1], r), box([x0 + t, -y + t, z0 - 60], [x1 - t, y - t, z1 - t], r - t), box([-600, -600, -600], [600, 600, z0]));

make.camCover = () => carve(any(without(any(lid(-196, 227, 126, CAM[1] + 0.8, 407, 18, 4.5), ...[-108, -80, 80, 108].map((y) => box([-160, y - 1.6, 388], [190, y + 1.6, 409 - Math.max(0, Math.abs(y) - 95) * 0.5], 1.2)), rod([150, 62, 400], [150, 62, 415], 22)), ...X.map((x) => rod([x + 20, 0, 330], [x + 20, 0, 428], 13.6))), ...X.map((x) => without(rod([x + 20, 0, 388], [x + 20, 0, 406], 18), rod([x + 20, 0, 330], [x + 20, 0, 428], 13.6)))), [-198, -128, 344], [229, 128, 418], 3.4);

make.airBox = () => carve(without(any(box([-196, -290, 403], [196, -154, 496], 26), rod([-232, -222, 450], [-190, -222, 450], 38), ...[-120, -60, 0, 60, 120].map((x) => box([x - 2, -286, 440], [x + 2, -158, 499.5], 1.5))), box([-191, -285, 408], [191, -159, 491], 21), rod([-260, -222, 450], [-180, -222, 450], 30), ...X.map((x) => rod([x, -226, 390], [x, -226, 412], 33))), [-232, -292, 402], [198, -152, 500], 3.6);

/** How far a point may move when flat faces are merged, in mm. Long pipes can take more. */
export const loose = { exhaustWhole: 0.14, exhaustCut: 0.14, runnerWhole: 0.09, runnerCut: 0.07, airBox: 0.08, camCover: 0.06, headBay: 0.05, headCut: 0.04, pistonShape: 0.04 };
