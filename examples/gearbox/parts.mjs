// parts.mjs: the solid parts of the gearbox. Lengths in mm. Shapes for things on a shaft are built along z and laid along x.
import { spring, plate, lathe, cyl, ball, box, bolt, gear, ringGear, gearOutline, join, move, spin, flip, lay, around, circle, rect, arc, hull, place, pitchRadius, roundCorners, clamp, RAD } from '../../skills/zoomin/kit/index.mjs';
import { M, CD, IN, LAY, DOGS, GEARS, SETS, RAIL_Z, LEVER, IDLER } from './motion.mjs';
const X = (s, x = 0, y = 0, z = 0) => move(lay(s, 'x'), [x, y, z]), SLANT = 18, W = 16;
const paint = { base: 'blue', color: '#2a62b0' }, orange = { base: 'orange', color: '#e0560f' }, cast = { base: 'aluminium', color: '#a9adb0', rough: 0.55, metal: 0.8 };
/** A slanted gear whose teeth line up as if it began at z = 0, even when it starts a little later. */
const slanted = (teeth, hand, width, z0, more = {}) => move(spin(gear({ teeth, module: M, width, helix: hand * SLANT, ...more }), 'z', (hand * Math.tan(SLANT * RAD) * z0) / pitchRadius(teeth, M) / RAD), [0, 0, z0]);
/** Dog teeth and friction cone on the face of a gear, pointing along +z from z = 0. */
const dogs = (bore, cone = true) => join(cyl(26, 1.2, { bore, z: -0.1, bevel: 0 }), plate(gearOutline({ teeth: DOGS, module: 2, backlash: 0.3 }), 5, { z: 1, bevel: 0.7, holes: [circle(bore, 48)] }), ...(cone ? [lathe([[25, 5.9], [25, 6.2], [22.5, 12]], { bore, bevel: 0.2 })] : []));
const facing = (side, s) => (side > 0 ? move(s, [0, 0, W]) : flip(s, 'z'));
const loose = (g) => { const { main, side, idler } = GEARS[g], bore = 14.4, more = { bore, hub: main > 30 ? 32 : 0, windows: main > 30 ? 6 : 0 }; return join(idler ? gear({ teeth: main, module: M, width: W, ...more }) : slanted(main, -1, W, 0, more), facing(side, dogs(bore, !idler))); };

// ---------- housing, cut open towards the reader ----------
const FRONT = -36, clip = (o, y) => o.flatMap((a, i) => { const b = o[(i + 1) % o.length], A = a[0] >= y, B = b[0] >= y, k = (y - a[0]) / (b[0] - a[0]), c = [y, a[1] + (b[1] - a[1]) * k]; return A && B ? [b] : A ? [c] : B ? [c, b] : []; });
/** Marks every flat face that looks along `n` and lies on the plane as a cut face. */
const cutAt = (s, axis, value) => ({ ...s, cut: s.f.map((q, i) => (q.every((k) => Math.abs(s.v[k][axis] - value) < 1e-6) ? i : -1)).filter((i) => i >= 0) });
const holes = [circle(30.1, 64), circle(30.1, 64, [0, -CD]), ...Object.values(SETS).map(({ y }) => circle(5.2, 28, [y, RAIL_Z]))];
const body = [...rect(148, 224, 20, [0, -30])], frontWall = clip(hull([...body, ...arc(88, -90, 90, 40)]), FRONT), rearWall = clip(body, FRONT);
const wall = (o) => cutAt(plate(o, 14, { bevel: 0, holes }), 0, FRONT);
const shell = cutAt(cutAt(plate([[-74, -142], ...arc(24, -90, 0, 10, [50, -118]), [74, 82], [64, 82], ...arc(14, 0, -90, 10, [50, -118]).map(([y, z]) => [y, z - 0.5]), [-74, -132.5]], 257.9, { bevel: 0 }), 0, -74), 1, 82);
const bell = lathe([[78, -22.2], [90, -22.2], [108, -52], [108, -82], [118, -82], [118, -92], [99, -92], [99, -50]], { loop: true, from: -88, to: 88, bevel: 0.8, seg: 120 });
const race = lathe([[25.1, 0], [30, 0], [30, 12], [25.1, 12]], { loop: true, bevel: 0.5 }), balls = around(move(ball(4.4, { seg: 18, rings: 10 }), [20.45, 0, 6]), 10);
const ribs = join(...[30, 90, 150, 210].map((x) => X(plate([[73, -112], [80, -106], [80, 66], [73, 74]], 6, { bevel: 0.8 }), x)));

// ---------- shafts ----------
const inner = (z) => cyl(15.8, 12, { z, bevel: 0.5 }), spline = (z, h) => plate(gearOutline({ teeth: 16, module: 1.5, backlash: 0.3 }), h, { z, bevel: 0.5 });
const inputShaft = join(slanted(IN, -1, W, 0, { bore: 10.6 }), facing(1, dogs(10.6)), cyl(13, 48, { z: -47, bevel: 0.4 }), inner(-21), spline(-90, 44), cyl(8, 12, { z: -101, bevel: 1.5 }));
const mainShaft = join(cyl(9.8, 27, { z: 3, bevel: 1 }), cyl(14, 214, { z: 29, bevel: 0.6 }), cyl(20, 6.6, { z: 242, bevel: 0.6 }), cyl(13, 22, { z: 242, bevel: 0 }), inner(251), cyl(12, 28, { z: 263, bevel: 0 }));
const layshaft = join(cyl(13, 284, { z: -21.5, bevel: 0.8 }), inner(-21), inner(251), slanted(LAY, 1, 15, 0.5, { hub: 25, windows: 7 }), ...['1', '2', '3', '5'].map((g) => move(slanted(GEARS[g].lay, 1, 15, 0.5, GEARS[g].lay > 30 ? { hub: 25, windows: 7 } : {}), [0, 0, GEARS[g].x])), gear({ teeth: 15, module: M, width: 15 }).v && move(gear({ teeth: 15, module: M, width: 15 }), [0, 0, 164.5]), cyl(17, 18, { z: 29 }), cyl(17, 34, { z: 104 }), cyl(17, 36, { z: 184 }));
const flange = join(cyl(20, 14, { z: 274, bore: 11, bevel: 0.6 }), plate(circle(40, 72), 9, { z: 283.5, bevel: 1, holes: [circle(11, 40)] })), prop = join(plate(roundCorners(rect(62, 62), 16), 8, { z: 292.7, bevel: 1.2 }), cyl(25, 44, { z: 300, bevel: 1.5, bore: 21 }), around(move(bolt({ r: 3, length: 8, headH: 4, thread: false }), [29, 0, 293.5]), 4, 45));

// ---------- collars, hubs, blocker rings ----------
const sleeve = join(move(ringGear({ teeth: DOGS, module: 2, width: 20, rim: 37, backlash: 0.3, bevel: 0.6 }), [0, 0, -10]), cyl(42, 6, { bore: 36.5, z: -10, bevel: 0.8 }), cyl(42, 6, { bore: 36.5, z: 4, bevel: 0.8 }));
const hub = join(plate(gearOutline({ teeth: DOGS, module: 2, backlash: 0.3 }), 18, { z: -9, bevel: 0.5, holes: [circle(13.9, 48)] }));
/** Brass blocker ring for a gear on the + side. Its inside is a cone that matches the gear's cone. */
const blocker = join(lathe([[25.6, 15.8], [27.6, 15.8], [27.6, 10.5], [23.35, 10.5]], { loop: true, bevel: 0.15 }), plate(gearOutline({ teeth: DOGS, module: 2, backlash: 0.3 }), 2.4, { z: 13, bevel: 0.6, holes: [circle(24.75, 64)] }));

// ---------- forks, rails, lever ----------
const fork = (y) => { const s = Math.sign(y); return join(plate([...arc(47, -6, 186, 40), ...arc(37.5, 186, -6, 40)], 7, { z: -3.5, bevel: 0.7 }), plate(hull([...(s ? [[s * 2, 41], [s * 27, 34], [s * 14, 38.6]] : [[-14, 38], [14, 38]]), ...circle(9, 32, [y, RAIL_Z])]), 5.6, { z: -2.8, bevel: 0.6, holes: [circle(5.05, 32, [y, RAIL_Z])] }), move(cyl(9, 16, { bore: 5.05, bevel: 0.8 }), [y, RAIL_Z, -8])); };
const jaw = join(plate(rect(14, 15.5, 2, [0, -0.25]), 28, { z: -14, bevel: 0.7, holes: [circle(5.05, 32)] }), ...[-14, 5].map((z) => plate(rect(14, 16, 1.5, [0, 14]), 9, { z, bevel: 0.7 })));
const lever = join(ball(10.5), cyl(3.5, 44, { z: -43, bevel: 0.2 }), move(ball(4.5, { seg: 28, rings: 16 }), [0, 0, -LEVER.down]), cyl(4, 76, { z: 0, bevel: 0.4 }), cyl(6.5, 5, { z: 58, bevel: 0.8 }));
const knob = lathe([[7, 63.2], [9, 66], [14, 76], [15, 84], [12.5, 91], [6, 94.6], [0, 95.4]], { bore: 0, bevel: 1.2, seg: 48 });
const slot = 5.5, end = 17, H = [[-end, -20 - slot], [end, -20 - slot], [end, -20 + slot], [slot, -20 + slot], [slot, -slot], [end, -slot], [end, slot], [slot, slot], [slot, 20 - slot], [end, 20 - slot], [end, 20 + slot], [-end, 20 + slot], [-end, 20 - slot], [-slot, 20 - slot], [-slot, slot], [-end, slot], [-end, -slot], [-slot, -slot], [-slot, -20 + slot], [-end, -20 + slot]];
const tower = move(join(lay(plate([[50, 82.2], [73, 82.2], [73, 166.8], [61, 166.8], [61, 134], [54, 128.5], [12, 128.5], [12, 119.5], [50, 119.5]], 16, { z: -8, bevel: 1.2 }), 'x'), cyl(18, 11, { bore: 10.8, z: LEVER.z - 5.5, bevel: 0.8 }), box(50, 23, 5, { z: 82.2, bevel: 0.8 }).v && move(box(54, 23, 6, { round: 4, z: 82.2, bevel: 0.8 }), [0, 61.5, 0])), [LEVER.x, 0, 0]);
const gate = plate(rect(56, 108, 9, [0, 19]), 4, { z: 167, bevel: 0.6, holes: [H] });
const post = plate(hull([...circle(12, 40, [IDLER.y, IDLER.z]), [IDLER.y - 15, -124], [IDLER.y + 15, -124]]), 9, { bevel: 0.8, holes: [circle(8.1, 40, [IDLER.y, IDLER.z])] });
const bracket = join(X(post, 148), X(post, 187), move(box(62, 48, 8, { round: 4, z: -132.4, bevel: 0.8 }), [172, IDLER.y, 0]));

// ---------- the list ----------
const spread = (x) => (x - 120) * 0.6, UP = 75, on = (x, dz = 0) => [spread(x), 0, dz - UP], own = (x) => [spread(x), 0, 0]; // "taken apart": gears and collars in one row, the bare shaft above it
const screws = (list, r = 4, length = 12) => join(...list.map(([x, y, z, way = 'x']) => (way === 'x' ? X(bolt({ r, length, headH: r, thread: false }), x, y, z) : move(bolt({ r, length, headH: r, thread: false }), [x, y, z]))));
const gearName = { 1: 'First gear', 2: 'Second gear', 3: 'Third gear', 5: 'Fifth gear', R: 'Reverse gear' };
const shift = (k, name) => [
  { id: `hub${k}`, name: `Hub for ${name}`, note: 'Fixed to the main shaft', material: paint, axis: 'x', within: 'main', joined: ['main'], shape: hub, at: [SETS[k].x, 0, 0], explode: on(SETS[k].x) },
  { id: `sleeve${k}`, name: `Collar for ${name}`, note: 'Turns with the main shaft and slides sideways to lock a gear to it', material: orange, axis: 'x', within: 'main', shape: sleeve, at: [SETS[k].x, 0, 0], explode: on(SETS[k].x, -70) },
  { id: `fork${k}`, name: `Fork for ${name}`, note: 'Sits in the groove of the collar and pushes it. It does not turn', material: 'bronze', axis: 'x', shape: fork(SETS[k].y), at: [SETS[k].x, 0, 0], explode: [spread(SETS[k].x) * 0.4, 0, 105] },
  { id: `rail${k}`, name: 'Selector rail', material: 'polished', axis: 'x', within: `fork${k}`, joined: [`fork${k}`], shape: cyl(5, 310, { z: -34, bevel: 1 }), at: [-SETS[k].x, SETS[k].y, RAIL_Z], explode: [0, 0, 14] },
  { id: `jaw${k}`, name: 'Selector jaw', note: 'The foot of the lever fits in this slot', material: 'darksteel', axis: 'x', within: `fork${k}`, joined: [`fork${k}`, `rail${k}`], shape: jaw, at: [LEVER.x - SETS[k].x, SETS[k].y, RAIL_Z], explode: [0, 0, 14] },
];
const bearing = (id, name, x, z, dx, dz, held) => [
  { id: `race${id}`, name, note: 'Carries the shaft and lets it turn', material: 'steel', axis: 'x', shape: race, at: [x, 0, z], joined: [held], explode: [dx, 0, dz] },
  { id: `balls${id}`, name: 'Bearing balls', material: 'chrome', axis: 'x', shape: balls, at: [x, 0, z], explode: [dx * 0.86, 0, dz] },
];
export const RINGS = ['1', '2', '3', '4', '5'];
export const parts = [
  { id: 'plinth', name: 'Stand', material: { base: 'black', color: '#24272c' }, base: true, shape: box(400, 190, 14, { round: 12, bevel: 2, z: -176 }), at: [116, 0, 0], explode: [0, 0, -75] },
  { id: 'saddles', name: 'Saddles', material: 'castiron', joined: ['plinth'], shape: join(...[20, 212].map((x) => move(box(34, 120, 19.9, { bevel: 1.5, z: -162 }), [x, 0, 0]))), explode: [0, 0, -72] },
  { id: 'case', name: 'Housing', note: 'Cut open here. The red faces are the cut', material: cast, axis: 'x', shape: join(shell), at: [-7.95, 0, 0], explode: [0, 170, 0] },
  { id: 'ribs', name: 'Ribs', material: cast, joined: ['case'], shape: ribs, explode: [0, 170, 0] },
  { id: 'front', name: 'Front wall', material: cast, axis: 'x', joined: ['case'], shape: wall(frontWall), at: [-22, 0, 0], explode: [-95, 0, 0] },
  { id: 'rear', name: 'Rear wall', material: cast, axis: 'x', joined: ['case'], shape: wall(rearWall), at: [250, 0, 0], explode: [100, 0, 0] },
  { id: 'bell', name: 'Bell housing', note: 'Bolts to the engine and covers the clutch', material: cast, axis: 'x', joined: ['front'], shape: bell, explode: [-130, 30, 0] },
  { id: 'cap', name: 'Bearing covers', material: cast, joined: ['rear'], shape: join(X(lathe([[41, 0], [41, 6], [24, 9], [24, 9.5]], { bore: 12.6, bevel: 0.8 }), 264.05), X(cyl(33.5, 6, { bevel: 0.8 }), 264.05, 0, -CD)), explode: [118, 0, 0] },
  { id: 'screws', name: 'Cover screws', material: 'blackoxide', joined: ['rear', 'cap'], shape: join(screws([45, 135, 225, 315].map((a) => [263.3, 34 * Math.cos(a * RAD), 34 * Math.sin(a * RAD)]), 2.6, 7.6), screws([30, 150, 210, 330].map((a) => [263.3, 28 * Math.cos(a * RAD), -CD + 28 * Math.sin(a * RAD)]), 2.6, 7.6), screws([[254, 62, -120], [254, 64, -60], [254, 64, 0], [254, 62, 60], [254, -28, -128]], 4, 11)), explode: [145, 0, 0] },
  { id: 'bellbolts', name: 'Engine bolts', material: 'blackoxide', joined: ['bell'], shape: join(...[-60, -30, 0, 30, 60].map((a) => flip(X(bolt({ r: 4, length: 14, headH: 5, thread: false }), 77.8, 113.2 * Math.cos(a * RAD), 113.2 * Math.sin(a * RAD)), 'x'))), explode: [-150, 30, 0] },
  { id: 'input', name: 'Input shaft', note: `Driven by the engine through the clutch. ${IN} teeth`, material: 'steel', axis: 'x', shape: inputShaft, explode: own(-10) },
  { id: 'disc', name: 'Clutch disc', note: 'Squeezed against the engine flywheel. Press the pedal and it is let go', material: 'darksteel', axis: 'x', within: 'input', joined: ['input'], shape: join(cyl(19, 22, { bore: 12.5, z: -76, bevel: 0.8 }), plate(circle(70, 96), 2.4, { z: -67, bevel: 0.3, holes: [circle(12.5, 40), ...[0, 1, 2, 3, 4, 5].map((i) => circle(9, 28, [36 * Math.cos(i * 60 * RAD), 36 * Math.sin(i * 60 * RAD)]))] })), explode: [-60, 0, 0] },
  { id: 'lining', name: 'Friction lining', note: 'The gripping surface of the clutch', material: { base: 'stone', color: '#6a5a49' }, axis: 'x', within: 'disc', joined: ['disc', 'input'], shape: lathe([[60, -70.5], [88, -70.5], [88, -61], [60, -61]], { loop: true, bevel: 0.6, seg: 96 }), explode: [-30, 0, 0] },
  { id: 'springs', name: 'Cushion springs', note: 'Soften the jerk when the clutch grips', material: orange, axis: 'x', within: 'disc', joined: ['disc', 'input'], shape: around(move(spin(move(spring({ r: 3.6, wire: 1.1, turns: 5, length: 15 }), [0, 0, -7.5]), 'x', 90), [36, 0, -65.8]), 6), explode: [30, 0, 0] },
  { id: 'lay', name: 'Layshaft (countershaft)', note: 'One solid piece. It turns whenever the input shaft turns', material: { base: 'steel', color: '#a7adb5' }, axis: 'x', shape: layshaft, at: [0, 0, -CD], explode: [0, 0, -62] },
  ...['1', '2', '3', '5', 'R'].map((g) => ({ id: `gear${g}`, name: gearName[g], note: `${GEARS[g].main} teeth. Turns freely on the main shaft until a collar locks it`, material: 'steel', axis: 'x', shape: loose(g), at: [GEARS[g].x, 0, 0], explode: own(GEARS[g].x + 8) })),
  { id: 'idler', name: 'Reverse idler', note: '18 teeth. The extra gear that turns the direction round', material: 'steel', axis: 'x', shape: gear({ teeth: 18, module: M, width: 15, bore: 8.2 }), at: [164.5, IDLER.y, IDLER.z], explode: [0, -70, -62] },
  { id: 'idlerpin', name: 'Idler pin', material: 'polished', axis: 'x', joined: ['bracket'], shape: cyl(8, 56, { bevel: 1 }), at: [144, IDLER.y, IDLER.z], explode: [45, -70, -62] },
  { id: 'bracket', name: 'Idler bracket', material: 'castiron', joined: ['case'], shape: bracket, explode: [0, -70, -72] },
  { id: 'main', name: 'Main shaft (output)', note: 'Turns with the wheels. The gears on it are loose', material: paint, axis: 'x', shape: mainShaft, explode: [0, 0, UP] },
  { id: 'flange', name: 'Output flange', material: paint, axis: 'x', within: 'main', joined: ['main'], shape: flange, explode: [50, 0, 0] },
  { id: 'prop', name: 'Propeller shaft', note: 'Goes to the wheels', material: 'darksteel', axis: 'x', within: 'flange', joined: ['flange', 'main'], shape: prop, explode: [40, 0, 0] },
  ...shift('12', 'first and second'), ...shift('34', 'third and fourth'), ...shift('5R', 'fifth and reverse'),
  ...RINGS.map((g) => { const { set, way } = GEARS[g], x = SETS[set].x; return { id: `ring${g}`, name: `Blocker ring, gear ${g}`, note: 'Rubs on the cone of the gear until both turn at the same speed', material: 'brass', axis: 'x', within: 'main', shape: way > 0 ? blocker : (RINGS.flipped ??= flip(blocker, 'z')), at: [x, 0, 0], explode: on(x + way * 14) }; }),
  ...bearing('A', 'Front bearing', -21, 0, -78, 0, 'front'), ...bearing('B', 'Front bearing, layshaft', -21, -CD, -45, -62, 'front'), ...bearing('C', 'Rear bearing', 251, 0, 78, 0, 'rear'), ...bearing('D', 'Rear bearing, layshaft', 251, -CD, 45, -62, 'rear'),
  { id: 'tower', name: 'Lever support', material: cast, joined: ['case'], shape: tower, explode: [0, 40, 125] },
  { id: 'gate', name: 'Shift gate', note: 'Its slots are the H pattern printed on the knob', material: 'cream', joined: ['tower'], shape: gate, at: [LEVER.x, 0, 0], explode: [0, 40, 150] },
  { id: 'lever', name: 'Gear lever', note: 'Pivots on a ball, so its foot moves opposite to your hand', material: 'steel', shape: lever, at: [LEVER.x, 0, LEVER.z], explode: [0, 0, 110] },
  { id: 'knob', name: 'Knob', material: 'black', within: 'lever', joined: ['lever'], shape: knob, explode: [0, 0, 20] },
];
