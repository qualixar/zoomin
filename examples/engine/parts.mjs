// parts.mjs: the shapes. Sizes come from motion.mjs, so the castings always fit the moving parts.
import { RAD, cyl, plate, lathe, ball, tube, spring, bolt, join, move, spin, lay, around, circle, rect, arc, hull, gearOutline, camOutline, roundCorners } from '../../skills/zoomin/kit/index.mjs';
import { blockBayQuarter, blockBayHalf, blockBayWhole, headCut, headBay } from './castings.mjs';
export * from './castings.mjs';
import * as M from './motion.mjs';
const { X, TILT, S, C, FACE, HEAD, DECK, FLOOR, CAM, CROWN, THROW, ROD, INLET, PORT_EX, atValve, stem } = M;
export const AL = { base: 'aluminium', color: '#b9bec4', rough: 0.46 }, IRON = { base: 'castiron', color: '#5a6470' }, HOT = { base: 'steel', color: '#9a7a62', rough: 0.42 };

const seatOut = [22, 19.3], throat = [17, 14.5];
const deckHoles = X.map((x) => circle(M.BORE / 2 + 0.6, 64, [x, 0]));
export const gasketWhole = plate(rect(375.6, 118, 6), 0.9, { holes: deckHoles, bevel: 0, z: DECK + 0.15 });
export const gasketCut = plate([[X[0] + 43.9, 0.35], ...arc(43.6, 0.5, 90, 20, [X[0], 0]).slice(1), [X[0], 58], [187.6, 58], [187.6, 0.35], ...[3, 2, 1].flatMap((k) => arc(43.6, 0.5, 179.5, 40, [X[k], 0]))], 0.9, { bevel: 0, z: DECK + 0.15 });
export const blockCutAll = join(move(blockBayQuarter, [X[0], 0, 0]), ...[1, 2, 3].map((k) => move(blockBayHalf, [X[k], 0, 0])));
export const blockFlyAll = join(move(blockBayWhole, [X[0], 0, 0]), ...[1, 2, 3].map((k) => move(blockBayHalf, [X[k], 0, 0])));
export const blockWholeAll = join(...[0, 1, 2, 3].map((k) => move(blockBayWhole, [X[k], 0, 0])));
export const headCutAll = join(move(headCut, [X[0], 0, 0]), ...[1, 2, 3].map((k) => move(headBay, [X[k], 0, 0])));
export const headWholeAll = join(...[0, 1, 2, 3].map((k) => move(headBay, [X[k], 0, 0])));

// ---------- what goes round ----------
const web = plate(roundCorners([...arc(62, 205, 335, 40), [27, 8], ...arc(28, 0, 180, 24, [0, THROW]), [-27, 8]], 4), 18.6, { bevel: 1.4 });
const throwAt = (x, up) => { const w = up ? web : spin(web, 'z', 180), p = up ? THROW : -THROW; return [move(w, [0, 0, x - 33.8]), move(w, [0, 0, x + 15.2]), move(cyl(22, 31.4, { bevel: 0, seg: 72 }), [0, p, x - 15.7])]; };
export const crankShape = join(X.flatMap((x, k) => throwAt(x, k === 0 || k === 3)), [-188, -94, 0, 94, 188].map((x) => cyl(25, 27.4, { z: x - 13.7, bevel: 0, seg: 72 })), cyl(16, 36, { z: -236 }), cyl(20, 40, { z: 201, bevel: 0.6 }), cyl(20, 12, { z: 194.5, bevel: 0 }), cyl(34, 9, { z: 229 }));
export const shells = join(...[-94, 0, 94].map((x) => cyl(27.1, 21, { bore: 25.25, z: x - 10.5, bevel: 0.2 })), cyl(27.1, 12, { bore: 25.25, z: 176, bevel: 0.2 })), shellFront = cyl(27.1, 12, { bore: 25.25, z: -188, bevel: 0.2 });
const cap = (w = 21) => plate(roundCorners([[-47, -0.3], ...arc(27.3, 180, 360, 30), [47, -0.3], [47, -36], [40, -46], [-40, -46], [-47, -36]], 3, { skip: (p) => Math.hypot(...p) < 28 }), w, { bevel: 1 });
export const caps = join(...[-94, 0, 94].map((x) => move(cap(21), [0, 0, x - 10.5])), move(cap(12), [0, 0, 176])), capFront = move(cap(12), [0, 0, -188]);
export const capScrews = (() => { const one = bolt({ r: 4.2, length: 23, head: 6.4, headH: 4.8 }); return join([-94, 0, 94, 183].flatMap((x) => [-37, 37].map((y) => { const s = spin(one, 'x', 180); return move(s, [x, y * 0.95, -20.2]); }))); })();
const eyeR = 31, small = 15.5, shank = (w0, w1, h) => plate([[-w0, 24], [w0, 24], [w1, ROD - 10], [-w1, ROD - 10]], h, { bevel: 0.8, z: -h / 2 });
const strip = (e) => plate([[e * 13.5 - 2.6, 24], [e * 13.5 + 2.6, 24], [e * 8.8 + 2.4, ROD - 11], [e * 8.8 - 2.4, ROD - 11]], 18, { bevel: 0.8, z: -9 });
export const rodShape = join(plate(circle(eyeR, 72), 25, { holes: [circle(22.5, 64)], bevel: 1, z: -12.5 }), plate(circle(small, 48, [0, ROD]), 25, { holes: [circle(10.3, 40, [0, ROD])], bevel: 0.8, z: -12.5 }), shank(13, 8.6, 7), strip(1), strip(-1), ...[-1, 1].flatMap((e) => [plate(rect(13, 20, 3, [e * 32, 7]), 21, { bevel: 1, z: -10.5 }), plate(rect(13, 18, 3, [e * 32, -12.6]), 21, { bevel: 1, z: -10.5 })]));
export const rodBolts = join([-1, 1].map((e) => move(spin(bolt({ r: 3.8, length: 15, head: 5.5, headH: 4 }), 'x', 180), [0, e * 31.2, -3.5])));
export const rings = join([27, 21, 15.2].map((z) => lathe([[42.95, z - 1.05], [42.95, z + 1.05]], { bore: 39.4, bevel: 0.15, seg: 96 })));
export const wrist = cyl(10, 58, { bore: 5.5, z: -29, bevel: 0.6 });

// ---------- valves, cams ----------
export const valve = [20, 17].map((r, i) => { const t = throat[i]; return join(lathe([[0, 0], [r, 0], [r, 1], [t - 0.4, 4.6], [t * 0.66, 6.8], [t * 0.42, 10.5], [4.3, 17], [3.5, 24], [3.5, 100.8]], { bevel: 0.25, seg: 72 }), lathe([[6, 91], [13.4, 97.2], [13.4, 99.6], [6, 100]], { bevel: 0.4, seg: 48 })); });
export const seats = [20, 17].map((r, i) => (from, to) => lathe([[r + 0.45, 0.25], [seatOut[i], 0.25], [seatOut[i], 7.5], [throat[i], 7.5], [throat[i], 4.0]], { loop: true, bevel: 0.15, from, to, seg: 72 }));
export const guide = (from, to) => lathe([[6.9, 26], [6.9, 68]], { bore: 3.75, from, to, bevel: 0.5, seg: 40 });
export const coil = move(spring({ r: 11.4, wire: 1.75, turns: 6, length: 30.4, seg: 10 }), [0, 0, 1.75]); // free height 33.9: from the floor to the plate on the stem
export const COIL = 33.9;
export const bucket = lathe([[0, 105], [18.8, 105], [18.8, 85], [16.9, 85], [16.9, 101], [0, 101]], { loop: true, bevel: 0.4, seg: 72 });
const camAngle = (side) => (side < 0 ? -90 + TILT : -90 - TILT);
export const camShape = (side) => { const lift = side < 0 ? M.liftIn : M.liftEx; return join(cyl(11, 396, { z: -187.5, seg: 48 }), ...[-94, 0, 94].map((x) => cyl(13, 19, { z: x - 9.5, bevel: 0.4, seg: 56 })), cyl(13, 15, { z: -187.5, bevel: 0.4, seg: 56 }), cyl(13, 15, { z: 173, bevel: 0.4, seg: 56 }), X.map((x, k) => plate(camOutline(M.BASE, (q) => lift(2 * (q - camAngle(side)) - M.DELAY[k]), 160), 17, { bevel: 0.7, z: x - 8.5 }))); };
const arch = plate(roundCorners([[-21.5, 0.3], ...arc(13.3, 180, 0, 24), [21.5, 0.3], [21.5, 12], [11, 23], [-11, 23], [-21.5, 12]], 2, { skip: (p) => Math.hypot(...p) < 14 }), 16, { bevel: 0.8, z: -8 });
export const camCaps = (xs) => join(xs.flatMap((x) => [-1, 1].map((e) => move(lay(arch, 'x'), [x, e * CAM[0], CAM[1]])))), camCapBolts = (xs) => join(xs.flatMap((x) => [-1, 1].flatMap((e) => [-16.6, 16.6].map((d) => move(join(cyl(4.4, 1.4, { bevel: 0.2, seg: 28 }), cyl(3.9, 5, { z: 1.2, seg: 6, bevel: 0.5 }), cyl(2, 18, { z: -14, seg: 16 })), [x, e * CAM[0] + d, CAM[1] + 17.3])))));
export const headBolts = join([-94, 0, 94, 187.5].slice(0, 3).flatMap((x) => [-32, 32].map((y) => move(join(cyl(10, 2.4, { bevel: 0.4 }), cyl(8, 8, { z: 2.2, seg: 6, bevel: 0.8 }), cyl(4.4, 4, { z: 9.6, bevel: 0.6, seg: 24 })), [x, y, FLOOR + 0.05]))));

// ---------- timing drive ----------
const wheel = (n, r, turn, hub, bore, windows) => { const rr = 2.55, tip = r + 2.2, out = []; for (let i = 0; i < n; i++) { const a = turn + (i / n) * 360, c = [r * Math.cos(a * RAD), r * Math.sin(a * RAD)], half = 180 / n; out.push(...arc(rr, a + 180 + 82, a + 180 - 82, 8, c), ...[half * 0.82, half, half * 1.18].map((d) => { const q = (a + d) * RAD; return [tip * Math.cos(q), tip * Math.sin(q)]; })); } const w = windows ? Array.from({ length: windows }, (_, i) => circle(r * 0.17, 28, [r * 0.6 * Math.cos((i / windows) * 6.2832), r * 0.6 * Math.sin((i / windows) * 6.2832)])) : []; return join(plate(out, 4, { holes: [circle(bore, 40), ...w], bevel: 0.4, z: M.CHAIN_X - 2 }), cyl(hub, 11, { bore, z: M.CHAIN_X - 5.5, bevel: 0.6 })); };
const rounds = [[0, 0, M.R_CRANK], [CAM[0], CAM[1], M.R_CAM], [-CAM[0], CAM[1], M.R_CAM]], loopAt = (d) => hull(rounds.flatMap(([y, z, r]) => circle(r + d, 240, [y, z]))), line = loopAt(0), legs = line.map((p, i) => { const q = line[(i + 1) % line.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), whole = legs.reduce((a, b) => a + b, 0);
export const ROLLERS = Math.round(whole / M.LINK), PACE = whole / ROLLERS;
const placeOf = (p) => { let s = 0, best = [1e9, 0]; line.forEach((q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < best[0]) best = [d, s]; s += legs[i]; }); return best[1]; };
const start = placeOf([0, -M.R_CRANK]), phase = (y) => ((((start - placeOf([y, CAM[1] + M.R_CAM])) % PACE) + PACE) % PACE) / M.R_CAM / RAD;
/** Where every roller of the chain is. */
export function chain(u) { const out = [], go = start - u * RAD * M.R_CRANK * (PACE / M.LINK); let i = 0, s = 0; for (let k = 0, a = ((go % PACE) + PACE) % PACE; k < ROLLERS; k++, a += PACE) { while (i < legs.length - 1 && s + legs[i] < a) s += legs[i++]; const p = line[i], q = line[(i + 1) % line.length], t = Math.min(1, (a - s) / (legs[i] || 1)); out.push([M.CHAIN_X, p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, 1]); } return out; }
export const roller = cyl(2.45, 9.4, { z: -4.7, seg: 12, bevel: 0.2 });
const side = (z) => plate(loopAt(3.4), 1.1, { holes: [loopAt(-3.4)], bevel: 0.2, z }); export const links = join(side(M.CHAIN_X - 4.4), side(M.CHAIN_X + 3.3));
export const crankWheel = wheel(M.TEETH, M.R_CRANK, -90, 21.5, 20.1, 0), camWheel = (e) => wheel(2 * M.TEETH, M.R_CAM, 90 + phase(e * CAM[0]), 17, 11.1, 5);
export const flywheel = join(lathe([[34, 238.4], [60, 238.4], [66, 242], [100, 242], [106, 238.4], [123, 238.4], [123, 258], [106, 258], [100, 253], [40, 253], [40, 258]], { bore: 12, seg: 120, bevel: 1 }), plate(gearOutline({ teeth: 126, module: 2 }), 10, { holes: [circle(121, 120)], bevel: 0.4, z: 243 }));
export const flyBolts = around(move(join(cyl(5.4, 6, { seg: 6, bevel: 0.6, z: 257.6 }), cyl(6.6, 1.2, { z: 257.2, seg: 28 })), [26, 0, 0]), 6);
export const pulley = lathe([[24, -231], [24, -207], [50, -207], [62, -208], [62, -210.5], [55, -213], [62, -215.5], [62, -217], [55, -219.5], [62, -222], [62, -223.5], [55, -226], [62, -228.5], [62, -231], [54, -231], [50, -222], [30, -222], [28, -231]], { bore: 16.2, seg: 120, bevel: 0.5 });
export const noseBolt = join(cyl(23, 3, { z: -239, bevel: 0.6 }), cyl(13, 9, { z: -247.6, seg: 6, bevel: 1 }));

// ---------- breathing: pipes ----------
export const nuts = join(X.flatMap((x) => [-25, 25].flatMap((d) => [[-1, 270], [1, 250.5]].map(([e, z]) => { const n = join(cyl(6.4, 1.4, { seg: 24, bevel: 0.2 }), cyl(5.6, 6, { z: 1.2, seg: 6, bevel: 0.6 }), cyl(3.1, 12, { z: 0, seg: 20 })); return move(spin(n, 'x', e < 0 ? 90 : -90), [x + d, e * 109.65, z]); }))));
export const injector = lay(lathe([[3, -205.5], [5.8, -207], [5.8, -236], [8.6, -237], [8.6, -262], [5.5, -264], [5.5, -278]], { bevel: 0.5, seg: 36 }), 'y'), injectorPlug = join(move(plate(rect(13, 15, 2), 13, { bevel: 0.8 }), [0, -250, 338]));
export const rail = join(lay(cyl(9.5, 336, { z: -168, bevel: 1 }), 'x')), railHolders = X;
export const plugShape = join(lathe([[1.3, -5], [1.3, 0], [4.4, 1], [7, 2], [7, 24], [9.8, 25], [9.8, 34], [6, 35], [6, 52]], { seg: 48, bevel: 0.3 }), tube([[5.7, 0, 3], [5.7, 0, -5.2], [4.5, 0, -7], [-1, 0, -7]], 1.05, { seg: 10 }));
export const porcelain = lathe([[4.7, 34], [5, 70], [3.4, 72]], { bevel: 0.4, bore: 0, seg: 36 });
export const coilPack = join(lathe([[9.5, 62], [11, 64], [11, 171], [9, 173]], { bevel: 1, bore: 6.4, seg: 40 }), move(plate(rect(42, 30, 7), 16, { bevel: 1.6 }), [0, 0, 173]), move(plate(rect(16, 12, 2), 10, { bevel: 0.8 }), [22, 0, 176]));

// ---------- covers ----------
export const oilCap = join(move(cyl(19, 9, { bevel: 1.5 }), [150, 62, 415.3]), move(box2(34, 7, 9), [150, 62, 423.8]));
function box2(a, b, c) { return plate(rect(a, b, 3), c, { bevel: 1.2 }); }
const topY = CAM[1] - 0.8, clipBelow = (pts, lim) => pts.filter((p) => p[1] < lim).sort((a, b) => Math.atan2(a[1] - lim, a[0]) - Math.atan2(b[1] - lim, b[0]));
const outerU = clipBelow(hull([...circle(48, 48), ...circle(68, 60, [CAM[0] + 6, CAM[1] - 10]), ...circle(68, 60, [-CAM[0] - 6, CAM[1] - 10])]), topY);
const innerU = clipBelow(hull([...circle(42, 48), ...circle(62, 60, [CAM[0] + 6, CAM[1] - 10]), ...circle(62, 60, [-CAM[0] - 6, CAM[1] - 10])]), topY);
const shut = [[-132, topY], ...outerU, [132, topY]], uWall = [[-132, topY], ...outerU, [132, topY], [126, topY], ...[...innerU].reverse(), [-126, topY]];
export const chainCase = lay(join(plate(shut, 5, { z: 221, bevel: 1, holes: [circle(21.5, 48)] }), plate(uWall, 31, { z: 190.4, bevel: 0.6 })), 'x');
export const frontPlate = lay(join(plate([[-88, -31], [88, -31], [88, 76], [55, 92], [55, 219], [-55, 219], [-55, 92], [-88, 76]], 8, { z: -196.8, bevel: 1.4, holes: [circle(28, 48)] }), cyl(36, 3, { bore: 26, z: -199.6, bevel: 0.5 })), 'x');
export const throttle = lay(move(join(cyl(37.5, 26, { bore: 30, z: -259, bevel: 1 }), ), [-222, 450, 0]), 'x'), flap = join(cyl(29.3, 2, { z: -1, bevel: 0.3 }), lay(cyl(2.6, 64, { z: -32 }), 'y'));

// ---------- stand ----------
export const stand = join(plate(rect(640, 470, 18, [-28, 0]), 16, { z: -176, bevel: 2 }));
const cradle = plate([[-120, -159.9], [120, -159.9], [120, -146], [95, -138], [95, -96], [90.8, -96], [90.8, -116], [78, -121.2], [-78, -121.2], [-90.8, -116], [-90.8, -96], [-95, -96], [-95, -138], [-120, -146]], 26, { bevel: 1.2, z: -13 });
export const cradles = join([-40, 132].map((x) => move(lay(cradle, 'x'), [x, 0, 0])));
export const feet = join([[-318, -205], [262, -205], [-318, 205], [262, 205]].map(([x, y]) => move(cyl(20, 13, { bevel: 2 }), [x, y, -189.1])));
export const hanger = join(plate(rect(30, 26, 4, [-240, 176]), 5, { z: -159.9 }), move(cyl(7, 151, { z: -156 }), [-240, 176, 0]));
export const oilFilter = move(lay(join(lathe([[34, 92.3], [36, 98], [36, 160], [30, 168], [12, 170]], { bevel: 1, seg: 64 }), around(move(plate(rect(3, 2.4, 0.4), 40, { z: 122, bevel: 0.3 }), [36.4, 0, 0]), 24)), 'y'), [94, 0, 40]);
export const drop = ball(3.1, { seg: 24, rings: 14 }), speck = ball(1, { seg: 8, rings: 5 }), lampBall = ball(2.2, { seg: 16, rings: 8 }), sparkShape = tube([[0, 0, 0], [0.7, 0.4, -0.5], [-0.6, -0.3, -1.1], [0.4, 0.1, -1.7]], 0.45, { seg: 6 });
/** Burning gas: a disc one unit high under the spark, stretched down to the piston. */
export const gas = move(cyl(41.8, 1, { z: -1, bevel: 0, seg: 48 }), [-20, 0, 0]);
