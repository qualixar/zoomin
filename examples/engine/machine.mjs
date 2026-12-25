// A four-cylinder petrol engine, inlet valve to exhaust pipe. Sizes and timing: motion.mjs. Shapes: parts.mjs and cast.mjs. Film: flight.mjs.
import { wrap, add, mul, smooth, box } from '../../skills/zoomin/kit/index.mjs';
import * as M from './motion.mjs'; import * as P from './parts.mjs'; import * as F from './flight.mjs';
const { X, CAM, atValve, stem, theta } = M, N = [0, 1, 2, 3], CUT = 0, WHOLE = 1, FLY = 2;
const FRESH = { base: 'signal', color: '#64b4ff', glow: 0.55 }, SPENT = { base: 'signal', color: '#e58a55', glow: 0.35 };
const only = {}, part = (id, name, shape, material, more = {}) => { const { when, ...rest } = more; if (when) only[id] = when; return { id, name, shape, material, ...rest }; };
const fixed = [
  part('stand', 'Stand', P.stand, 'blackoxide', { base: true, explode: [0, 0, -80] }), part('feet', 'Rubber feet', P.feet, 'rubber', { joined: ['stand'], explode: [0, 0, -100] }),
  part('cradles', 'Cradles', P.cradles, 'darksteel', { joined: ['stand'], explode: [0, 0, -80] }), part('hanger', 'Exhaust hanger', P.hanger, 'darksteel', { joined: ['stand'], explode: [0, 0, -80] }),
  // block
  part('blockcut', 'Cylinder block', P.blockCutAll, P.IRON, { note: 'Cast iron, cut open here', when: [CUT], cover: true, explode: [0, 0, 0] }),
  part('blockfly', 'Cylinder block', P.blockFlyAll, P.IRON, { when: [FLY], cover: true, explode: [0, 0, 0] }),
  part('block', 'Cylinder block', P.blockWholeAll, P.IRON, { when: [WHOLE], cover: true, explode: [0, 0, 0] }),
  part('gasketcut', 'Head gasket', P.gasketCut, 'copper', { when: [CUT], joined: ['blockcut', 'headcut'], explode: [0, 0, 70], note: 'Seals the joint against the fire' }), part('gasket', 'Head gasket', P.gasketWhole, 'copper', { when: [WHOLE, FLY], joined: ['block', 'blockfly', 'head'], explode: [0, 0, 70] }),
  part('sumpcut', 'Oil pan', P.sumpCut, 'darksteel', { when: [CUT], cover: true, explode: [0, 0, -45], note: 'Holds the oil' }), part('sump', 'Oil pan', P.sumpWhole, 'darksteel', { when: [WHOLE], cover: true, explode: [0, 0, -45] }), part('sumpfly', 'Oil pan', P.sumpFilm, 'darksteel', { when: [FLY], cover: true, explode: [0, 0, -45] }),
  part('shells', 'Main bearings', P.shells, 'bronze', { axis: 'x', joined: ['caps', 'block', 'blockcut', 'blockfly'], explode: [0, 0, 0] }), part('shellfront', 'Front bearing', P.shellFront, 'bronze', { axis: 'x', joined: ['capfront', 'block', 'blockfly'], when: [WHOLE, FLY], explode: [0, 0, 0] }),
  part('caps', 'Bearing caps', P.caps, 'darksteel', { axis: 'x', joined: ['block', 'blockcut', 'blockfly'], explode: [0, 0, -25], note: 'Hold the crankshaft up' }), part('capfront', 'Front bearing cap', P.capFront, 'darksteel', { axis: 'x', joined: ['block', 'blockfly'], when: [WHOLE, FLY], explode: [0, 0, -25] }), part('capscrews', 'Cap bolts', P.capScrews, 'blackoxide', { joined: ['caps', 'block', 'blockcut', 'blockfly'], explode: [0, 0, -36] }),
  part('filter', 'Oil filter', P.oilFilter, 'white', { joined: ['block', 'blockcut', 'blockfly'], explode: [0, 70, 0] }),
  // head
  part('headcut', 'Cylinder head', P.headCutAll, P.AL, { note: 'Cut through the middle of cylinder 1', when: [CUT], joined: ['blockcut'], cover: true, explode: [0, 0, 110] }),
  part('head', 'Cylinder head', P.headWholeAll, P.AL, { when: [WHOLE, FLY], joined: ['block', 'blockfly'], cover: true, explode: [0, 0, 110] }),
  ...N.flatMap((k) => [[-1, 'in', 'Inlet'], [1, 'ex', 'Exhaust']].flatMap(([e, i, n], j) => { const at = add(atValve(e, 0), [X[k], 0, 0]), rot = [-e * M.TILT, 0, 0], cut = k ? undefined : [WHOLE, FLY], x = { at, rot, explode: [0, 0, 110] }; return [
    part(`seat${i}${k + 1}`, `${n} valve seat`, P.seats[j](0, 360), 'bronze', { ...x, when: cut }), part(`guide${i}${k + 1}`, 'Valve guide', P.guide(0, 360), 'brass', { ...x, when: cut }),
    ...(k ? [] : [part(`seat${i}half`, `${n} valve seat`, P.seats[j](-90, 90), 'bronze', { ...x, when: [CUT], cutMaterial: 'bronze' }), part(`guide${i}half`, 'Valve guide', P.guide(-90, 90), 'brass', { ...x, when: [CUT], cutMaterial: 'brass' })])]; })),
  part('headbolts', 'Head bolts', P.headBolts, 'blackoxide', { explode: [0, 0, 175] }), part('camcaps', 'Camshaft bearing caps', P.camCaps([-94, 0, 94, 180]), P.AL, { explode: [0, 0, 215] }), part('camcapbolts', 'Cap bolts', P.camCapBolts([-94, 0, 94, 180]), 'blackoxide', { joined: ['camcaps'], explode: [0, 0, 235] }),
  part('camcapfront', 'Camshaft bearing caps', P.camCaps([-180]), P.AL, { when: [WHOLE, FLY], explode: [0, 0, 215] }), part('camcapfrontbolts', 'Cap bolts', P.camCapBolts([-180]), 'blackoxide', { joined: ['camcapfront'], when: [WHOLE, FLY], explode: [0, 0, 235] }),
  ...N.flatMap((k) => { const at = [X[k] + 20, 0, 237.1], e = [0, 0, 190]; return [part(`plug${k + 1}`, 'Spark plug', P.plugShape, 'steel', { at, explode: e, note: 'Lights the squeezed gas' }), part(`porcelain${k + 1}`, 'Spark plug insulator', P.porcelain, 'white', { at, joined: [`plug${k + 1}`], explode: e }), part(`coil${k + 1}`, 'Ignition coil', P.coilPack, 'black', { at, joined: [`porcelain${k + 1}`], explode: [0, 0, 260], note: 'Makes the high voltage for the spark' })]; }),
  // breathing
  part('runner1cut', 'Inlet pipe', P.runnerCut, P.AL, { at: [X[0], 0, 0], when: [CUT], explode: [0, -90, 90], note: 'Air comes down here' }), ...N.map((k) => part(`runner${k + 1}`, 'Inlet pipe', P.runnerWhole, P.AL, { at: [X[k], 0, 0], explode: [0, -90, 90], when: k ? undefined : [WHOLE, FLY] })),
  part('nuts', 'Pipe nuts', P.nuts, 'blackoxide', { joined: ['exhaust', 'exhaustcut', 'runner1', 'runner1cut', 'runner2', 'runner3', 'runner4', 'head', 'headcut'], explode: [0, 0, 110] }),
  part('exhaustcut', 'Exhaust manifold', P.exhaustCut, P.HOT, { when: [CUT], explode: [0, 110, 40], note: 'Gathers the burnt gas from all four' }), part('exhaust', 'Exhaust manifold', P.exhaustWhole, P.HOT, { when: [WHOLE, FLY], explode: [0, 110, 40] }),
  ...N.flatMap((k) => [part(`injector${k + 1}`, 'Fuel injector', P.injector, 'green', { at: [X[k], 0, 331], explode: [0, -150, 90], note: 'Sprays petrol into the air' }), part(`injplug${k + 1}`, 'Injector plug', P.injectorPlug, 'black', { at: [X[k], 0, 331 - 331], joined: [`injector${k + 1}`], explode: [0, -150, 90] })]),
  part('rail', 'Fuel rail', P.rail, 'polished', { at: [0, -286.5, 331], explode: [0, -190, 90], note: 'Petrol under pressure for all four injectors' }),
  part('links', 'Timing chain', P.links, 'darksteel', { axis: 'x', explode: [60, 0, 0], note: 'Turns both camshafts from the crankshaft' }),
  // covers
  part('camcover', 'Cam cover', P.camCover, 'red', { when: [WHOLE], cover: true, explode: [0, 0, 330] }), part('oilcap', 'Oil filler cap', P.oilCap, 'black', { when: [WHOLE], explode: [0, 0, 350], joined: ['camcover'] }), part('chaincase', 'Chain case', P.chainCase, P.AL, { when: [WHOLE], cover: true, explode: [110, 0, 0] }), part('frontplate', 'Front plate', P.frontPlate, P.AL, { when: [WHOLE, FLY], explode: [-60, 0, 0] }),
  part('airbox', 'Air box', P.airBox, 'black', { when: [WHOLE], cover: true, explode: [0, -120, 200], note: 'Clean air for all four inlet pipes' }), part('throttle', 'Throttle body', P.throttle, 'aluminium', { when: [WHOLE], explode: [-60, -120, 200] }), part('flap', 'Throttle flap', P.flap, 'brass', { at: [-246, -222, 450], rot: [0, 12, 0], when: [WHOLE], joined: ['throttle'], explode: [-60, -120, 200], note: 'The accelerator pedal opens this' }),
];
const moving = [
  part('crank', 'Crankshaft', P.crankShape, 'steel', { axis: 'x', explode: [0, 0, 0], note: 'Turns up-and-down into round-and-round' }), part('pulley', 'Front pulley', P.pulley, 'darksteel', { axis: 'x', within: 'crank', joined: ['crank'], explode: [-40, 0, 0] }), part('nosebolt', 'Pulley bolt', P.noseBolt, 'blackoxide', { axis: 'x', within: 'crank', joined: ['crank'], explode: [-60, 0, 0] }),
  part('flywheel', 'Flywheel', P.flywheel, 'castiron', { axis: 'x', within: 'crank', joined: ['crank'], explode: [90, 0, 0], note: 'Its weight carries the engine from one push to the next' }), part('flybolts', 'Flywheel bolts', P.flyBolts, 'blackoxide', { axis: 'x', within: 'crank', joined: ['flywheel'], explode: [120, 0, 0] }), part('crankwheel', 'Crank sprocket', P.crankWheel, 'steel', { axis: 'x', within: 'crank', joined: ['crank'], note: '20 teeth', explode: [60, 0, 0] }),
  ...N.flatMap((k) => { const p = `piston${k + 1}`; return [part(p, `Piston ${k + 1}`, P.pistonShape, 'aluminium', { explode: [0, 0, 45], note: 'The fire pushes this down' }), part(`rings${k + 1}`, 'Piston rings', P.rings, 'blackoxide', { within: p, joined: [p], explode: [0, 0, 45], note: 'Keep the gas above and the oil below' }), part(`wrist${k + 1}`, 'Piston pin', P.wrist, 'polished', { axis: 'x', within: p, joined: [p], explode: [0, 0, 45] }), part(`rod${k + 1}`, 'Connecting rod', P.rodShape, 'steel', { axis: 'x', explode: [0, 0, 20] }), part(`rodbolts${k + 1}`, 'Rod bolts', P.rodBolts, 'blackoxide', { within: `rod${k + 1}`, joined: [`rod${k + 1}`], explode: [0, 0, 20] })]; }),
  ...[[-1, 'in', 'Inlet', 'blue'], [1, 'ex', 'Exhaust', 'orange']].flatMap(([e, i, n], j) => [
    part(`cam${i}`, `${n} camshaft`, P.camShape(e), 'polished', { axis: 'x', at: [0, e * CAM[0], CAM[1]], explode: [0, 0, 170], note: 'Egg-shaped cams push the valves open' }), part(`wheel${i}`, 'Cam sprocket', P.camWheel(e), 'steel', { axis: 'x', within: `cam${i}`, joined: [`cam${i}`], explode: [60, 0, 170], note: '40 teeth, twice the crank sprocket' }),
    ...N.flatMap((k) => { const v = `${i}${k + 1}`, rot = [-e * M.TILT, 0, 0]; return [part(v, `${n} valve`, P.valve[j], { base: 'polished', color: e < 0 ? '#a9c4e0' : '#dba27c' }, { rot, explode: [0, 0, 110] }), part(`spring${v}`, 'Valve spring', P.coil, 'steel', { at: add(atValve(e, 60.15), [X[k], 0, 0]), rot, explode: [0, 0, 110], note: 'Snaps the valve shut' }), part(`bucket${v}`, 'Bucket', P.bucket, 'steel', { within: v, joined: [v], explode: [0, 0, 140], note: 'The cam presses on this' })]; })]),
  // gas, fire, spark and the drop
  part('rollers', 'Chain rollers', P.roller, 'polished', { axis: 'x', swarm: P.ROLLERS, explode: [60, 0, 0] }),
  part('fresh', 'Air and petrol', P.speck, FRESH, { swarm: M.DOTS * 4, note: 'Blue dots: not burnt yet', explode: [0, 0, 0] }), part('burnt', 'Burnt gas', P.speck, SPENT, { swarm: M.DOTS * 4, note: 'Orange dots: burnt', explode: [0, 0, 0] }),
  ...N.flatMap((k) => { const at = add(M.SPARK_AT, [X[k], 0, 0]); return [part(`fire${k + 1}`, 'Fire', P.gas, 'ember', { effect: 'fire', at, floating: 'burning gas', explode: [0, 0, 0] }), part(`spark${k + 1}`, 'Spark', P.sparkShape, { base: 'lamp', color: '#cfe4ff' }, { ghost: true, at: add(at, [0, 0, 0.6]), glowColor: '#cfe4ff', explode: [0, 0, 0] })]; }),
  part('drop', 'Drop of petrol', P.drop, { base: 'amber', color: '#ffb02e', glow: 0.5 }, { ghost: true, note: 'The film follows this one', glowColor: '#ffa21a', explode: [0, 0, 0] }), part('ash', 'Our drop, burnt', P.drop, { base: 'ember', color: '#ff7a2a' }, { ghost: true, note: 'Now hot carbon dioxide and steam', glowColor: '#ff6a1f', explode: [0, 0, 0] }), part('headlamp', 'Film lamp', P.lampBall, 'lamp', { ghost: true, glowColor: '#ffe6c4', backdrop: true }),
];
const pose = (u, c) => {
  const out = {}, body = c.body ?? CUT, w = wrap(u, 720); for (const [id, when] of Object.entries(only)) out[id] = { show: when.includes(body) };
  out.crank = { turn: -u }; out.camin = out.camex = { turn: -u / 2 }; const fresh = [], burnt = [];
  for (const k of N) {
    const q = theta(u, k), s = M.crank(q), n = k + 1; out[`piston${n}`] = { at: [X[k], 0, s.slide] }; out[`rod${n}`] = { at: [X[k], ...s.pin], turn: -s.lean };
    for (const [e, i, lift] of [[-1, 'in', M.liftIn(q)], [1, 'ex', M.liftEx(q)]]) { out[`${i}${n}`] = { at: add(add(atValve(e, 0.05), [X[k], 0, 0]), mul(stem(e), -lift)) }; out[`spring${i}${n}`] = { scale: [1, 1, (P.COIL - lift) / P.COIL] }; }
    const fire = M.flame(q); out[`fire${n}`] = { fire: { level: fire.level * (c.film ? 0.6 : 1), front: fire.front }, scale: [1, 1, Math.max(4, M.SPARK_AT[2] + 0.6 - M.crown(q))], show: fire.level > 0.003 };
    out[`spark${n}`] = { show: q > M.SPARK - 3 && q < M.SPARK + 8, glow: 30 }; const g = M.crowd(k, q); fresh.push(...g.fresh); burnt.push(...g.burnt);
  }
  if (c.film) { const e = F.eyeAt(u), clear = (p) => { const d = Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]); return d < 18 ? [p[0], p[1], p[2], Math.max(0.001, p[3] * smooth(11, 18, d))] : p; }; for (let i = 0; i < fresh.length; i++) fresh[i] = clear(fresh[i]); for (let i = 0; i < burnt.length; i++) burnt[i] = clear(burnt[i]); }
  out.fresh = { points: fresh }; out.burnt = { points: burnt }; out.rollers = { points: P.chain(u) };
  const a = w > 720 + M.HERO.born ? w - 720 : w, b = w < M.HERO.gone - 720 ? w + 720 : w, grow = smooth(M.HERO.born, M.HERO.born + 14, a);
  out.drop = { at: M.hero(Math.min(a, 372)), show: a >= M.HERO.born && a < M.HERO.burnt, scale: Math.max(0.05, grow), glow: 0.5 }; out.ash = { at: M.hero(Math.max(b, 372)), show: b >= M.HERO.burnt && b < M.HERO.gone, scale: 1 + 0.5 * smooth(372, 400, b) - 1.3 * smooth(712, 766, b), glow: 1 + 5 * (1 - smooth(390, 640, b)) };
  const l = c.film ? F.headlamp(u) : { at: [0, 0, 100], show: false, glow: 0 }; out.headlamp = l; return out;
};
const side = [-1000, -330, 470];
export default {
  title: 'Four-cylinder petrol engine', question: 'How does a car engine turn petrol into turning wheels?', mood: 'night', look: { eye: [-1, -1.35, 0.62], accent: '#ff8a3a', fill: 0.92 },
  input: { name: 'Crankshaft', unit: '°', range: [0, 720], seconds: 16 },
  controls: [{ id: 'body', label: 'Engine', options: [{ label: 'Cut open', value: CUT }, { label: 'Complete', value: WHOLE }, { label: 'Covers off', value: FLY }], value: CUT }],
  parts: [...fixed, ...moving], pose,
  readouts: (u) => { const q = theta(u, 0), fire = N.find((k) => theta(u, k) >= 360 && theta(u, k) < 540); return [{ label: 'Cylinder 1 is', value: M.stroke(q) }, { label: 'Cylinder pushing now', value: fire + 1, digits: 0 }, { label: 'Space above piston 1', value: (M.volume(q) / M.volume(180)) * 100, unit: '% of full', digits: 0 }, { label: 'Camshafts have turned', value: u / 2, unit: '°', digits: 0 }]; },
  steps: [
    { at: 80, title: 'Breathe in', text: 'Look at the cut end, cylinder 1. The cam holds the inlet valve open and the piston goes down, so air rushes in. The injector adds the petrol: about 1 part to 15 parts of air.', focus: ['in1', 'injector1', 'piston1'], eye: [-960, -420, 440], to: [-141, -70, 235] },
    { at: 318, title: 'Squeeze', text: 'Both valves are shut. The piston comes back up and packs the gas into about a tenth of the space. That makes the coming push much stronger.', focus: ['piston1', 'in1', 'ex1'], eye: [-760, -230, 300], to: [-141, 0, 225] },
    { at: 384, title: 'Burn', text: 'The plug sparks just before the top, because the flame needs a moment to spread. The hot gas pushes the piston down. This is the only one of the four strokes that gives power.', focus: ['plug1', 'piston1'], eye: [-700, -250, 290], to: [-141, 0, 215] },
    { at: 606, title: 'Push out', text: 'The exhaust valve opens and the rising piston pushes the burnt gas out into the exhaust pipe. Then it all starts again.', focus: ['ex1', 'exhaustcut', 'piston1'], eye: [-960, -120, 420], to: [-141, 60, 225] },
    { at: 640, title: 'Taking turns', text: 'Pistons 1 and 4 move together, and 2 and 3 move together, but no two burn at the same time. They fire in the order 1, 3, 4, 2, so there is one push every half turn.', focus: ['piston1', 'piston2', 'piston3', 'piston4', 'crank'], eye: [-420, -1500, 330], to: [0, 0, 130] },
    { at: 690, title: 'Half speed', text: 'A valve opens only once in two turns of the crankshaft. So the chain runs from a 20-tooth wheel to 40-tooth wheels, and the camshafts turn at half speed.', focus: ['wheelin', 'links', 'camin'], eye: [900, -820, 800], to: [150, 0, 270] },
  ],
  rules: {
    'the crankshaft turns twice for one turn of the camshafts': () => { const p = pose(720, {}); return (p.crank.turn === 2 * p.camin.turn && P.crankWheel && M.R_CAM / M.R_CRANK > 1.98) || 'wrong ratio'; },
    'each rod keeps its length': ({ poseAt, cycle }) => cycle.every((u) => { const p = poseAt(u); return N.every((k) => { const a = p[`rod${k + 1}`].matrix, b = p[`piston${k + 1}`].matrix; return Math.abs(Math.hypot(a[13] - b[13], a[14] - b[14]) - M.ROD) < 1e-6; }); }) || 'a rod stretches',
    'one cylinder fires every 180 degrees, in the order 1-3-4-2': () => { const s = N.map((k) => [wrap(360 + M.DELAY[k], 720), k + 1]).sort((a, b) => a[0] - b[0]), at = s.findIndex((x) => x[1] === 1), o = s.map((_, i) => s[(at + i) % 4][1]).join(''); return (o === '1342' && s.every((x, i) => x[0] === s[0][0] + 180 * i)) || `order ${o}`; },
    'both valves are shut from 250 to 470 degrees, while the gas is squeezed and burns': () => { for (let q = 250; q <= 470; q++) if (M.liftIn(q) + M.liftEx(q) > 0) return `a valve is open at ${q}`; return true; },
    'the cams really make the lift: cam surface stays on the bucket': () => { for (const [e, lift] of [[-1, M.liftIn], [1, M.liftEx]]) { const foot = e < 0 ? -90 + M.TILT : -90 - M.TILT, s = P.camShape(e).v.filter((p) => Math.abs(p[2] - X[2]) < 10); for (let u = 0; u < 720; u += 15) { const a = ((foot + u / 2) * Math.PI) / 180, far = Math.max(...s.map((p) => p[0] * Math.cos(a) + p[1] * Math.sin(a))); if (Math.abs(far - M.BASE - lift(theta(u, 2))) > 0.12) return `gap of ${(far - M.BASE - lift(theta(u, 2))).toFixed(2)} at ${u}`; } } return true; },
    'compression is about 10 to 1 and the engine is 2.0 litres': () => (Math.abs(M.SQUEEZE - 10) < 0.4 && Math.abs(M.LITRES - 2) < 0.01) || `${M.SQUEEZE.toFixed(2)} and ${M.LITRES.toFixed(2)}`,
    'the drop never goes through metal it could not pass': ({ m }) => { for (let n = 95; n < 122; n += 3) if (M.liftIn(n) < 9) return `inlet valve only ${M.liftIn(n).toFixed(1)} open at ${n}`; for (let n = 584; n < 625; n += 3) if (M.liftEx(n) < 9) return `exhaust valve only ${M.liftEx(n).toFixed(1)} open at ${n}`; for (let n = 122; n < 584; n += 4) if (M.hero(n)[2] - M.crown(n) < 3.5) return `the drop is inside the piston at ${n}`; return !!m; },
  },
  facts: [
    { claim: 'Four strokes: intake, compression, combustion, exhaust. The camshaft turns at half the speed of the crankshaft.', source: 'https://en.wikipedia.org/wiki/Four-stroke_engine', name: 'Wikipedia, Four-stroke engine' },
    { claim: 'Four-cylinder in-line engines usually fire 1-3-4-2. Even firing means 720° divided by the number of cylinders.', source: 'https://en.wikipedia.org/wiki/Firing_order', name: 'Wikipedia, Firing order' },
    { claim: 'The pistons move in pairs: one pair goes up while the other goes down.', source: 'https://en.wikipedia.org/wiki/Straight-four_engine', name: 'Wikipedia, Straight-four engine' },
    { claim: 'The spark comes before the top because the fuel needs time to burn.', source: 'https://en.wikipedia.org/wiki/Ignition_timing', name: 'Wikipedia, Ignition timing' },
    { claim: 'Petrol burns completely with about 14.7 parts of air to 1 of fuel, by weight.', source: 'https://en.wikipedia.org/wiki/Air%E2%80%93fuel_ratio', name: 'Wikipedia, Air-fuel ratio' },
    { claim: 'Port injection sprays the fuel into the intake just upstream of the intake valve.', source: 'https://en.wikipedia.org/wiki/Fuel_injection', name: 'Wikipedia, Fuel injection' },
    { claim: 'Inlet and exhaust valves are open together for a moment around the top (overlap).', source: 'https://en.wikipedia.org/wiki/Valve_timing', name: 'Wikipedia, Valve timing' },
    { claim: 'The engine is 2.0 litres and squeezes the gas about 10 to 1.', derived: 'bore and stroke of 86 mm times four cylinders, and the measured space between the roof and the piston' },
    { claim: 'Burnt petrol is mostly carbon dioxide and steam, mixed with the nitrogen that was in the air.', derived: 'petrol is made of carbon and hydrogen, and burning joins them to oxygen' },
    { claim: 'Bore and stroke 86 mm, rod 145 mm, valve lift 10.5 mm, spark 15° before the top, each valve open for 256° of crank.', assumed: 'typical values for a road engine of this size, chosen for this model' },
  ],
  simplified: ['One inlet and one exhaust valve for each cylinder, so that both show in one cut. Most modern engines have two of each.', 'Far slower than real life. At 3,000 turns a minute one stroke takes 10 thousandths of a second.', 'Real petrol leaves the injector as a fine mist and mostly turns to vapour before it burns. The single drop is a stand-in, and it glows so you can see it.', 'Coloured dots stand for gas. Their paths are drawn, not calculated from the flow. The flame is drawn too.', 'Left out: oil and water pumps, chain tensioner and guides, starter, alternator, wiring, valve seals.', 'The chain is at the flywheel end, as on some engines, so that the front can be cut open.'],
  film: { seconds: F.SECONDS, fps: 24, size: [1080, 1920], mood: 'night', controls: { body: FLY, film: 1 }, loop: true, input: F.crankAt, camera: F.camera },
};
void box;
