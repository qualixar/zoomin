// A five-speed manual gearbox, cut open. Rear-wheel-drive layout: engine on the left, wheels on the right.
import { RAD } from '../../skills/zoomin/kit/index.mjs';
import { parts, RINGS } from './parts.mjs';
import { GEARS, SETS, TRAVEL, TOUCH, LEVER, DOGS, END, D, SHIFTS, state, gearTurn, layTurn, idlerTurn, ratio } from './motion.mjs';
const LOOSE = ['1', '2', '3', '5', 'R'], RPM = 15, REAL = RPM * 6; // page speed x REAL = real speed
const NAMES = { N: 'Neutral', 1: 'First', 2: 'Second', 3: 'Third', 4: 'Fourth', 5: 'Fifth', R: 'Reverse' };
const roll = 15.8 / (15.8 + 25.1), T = (n, f) => SHIFTS[n].t + D * f;

function pose(u, c) {
  const s = state(u, c.gear), rub = (g) => s.rub[g] ?? 0, drag = Math.sign(s.inSpeed / ratio(s.to && s.to !== 'N' ? s.to : '4') - s.outSpeed) || 1, glow = (g) => ({ glow: s.lock === g ? 0.28 : 0 });
  const out = { input: { turn: s.input, ...glow('4') }, lay: { turn: layTurn(s.input) }, main: { turn: s.output }, idler: { turn: idlerTurn(s.input), ...glow('R') } };
  for (const g of LOOSE) out[`gear${g}`] = { turn: gearTurn(g, s.input), ...glow(g) };
  for (const k of Object.keys(SETS)) { out[`sleeve${k}`] = { move: [s.move[k], 0, 0] }; out[`fork${k}`] = { move: [s.move[k], 0, 0] }; }
  for (const g of RINGS) out[`ring${g}`] = { move: [GEARS[g].way * 0.45 * rub(g), 0, 0], turn: rub(g) * drag * (90 / DOGS) }; // dragged round by a quarter of a tooth pitch: this is what blocks the collar
  for (const [id, a] of [['A', s.input], ['B', layTurn(s.input)], ['C', s.output], ['D', layTurn(s.input)]]) out[`balls${id}`] = { turn: a * roll };
  const x = Object.values(s.move).reduce((a, b) => a + b, 0) / LEVER.down, y = s.y / LEVER.down; out.lever = { aim: [-x, -y, Math.sqrt(1 - x * x - y * y)] };
  return out;
}
const spinOf = (m) => Math.atan2(m[6], m[5]) / RAD, diff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;

export default {
  title: 'Five-speed gearbox', question: 'What really happens when you change gear?', mood: 'paper',
  look: { eye: [0.3, -1.5, 0.62], accent: '#d9480f', fill: 0.86 },
  input: { name: 'Drive', unit: ' s', range: [0, END], seconds: END, once: true, start: 0 },
  tolerance: 0.35,
  controls: [{ id: 'gear', label: 'Shift it yourself', value: 'drive', options: [{ label: 'Drive', value: 'drive' }, ...['1', '2', '3', '4', '5', 'N', 'R'].map((v) => ({ label: v, value: v }))] }],
  parts, pose,
  readouts: (u, c) => { const s = state(u, c.gear), g = s.gear ?? null; return [
    { label: 'Gear', value: g ? NAMES[g] : s.to === 'N' ? 'Into neutral' : `Shifting to ${NAMES[s.to].toLowerCase()}` },
    { label: 'Engine side', value: Math.round((s.inSpeed * RPM) / 10) * 10 + 0, unit: 'turns/min', digits: 0 },
    { label: 'Output shaft', value: Math.round((s.outSpeed * RPM) / 10) * 10 + 0, unit: 'turns/min', digits: 0 },
    { label: 'Engine turns for one output turn', value: s.lock ? Math.abs(ratio(s.lock)) : 'not connected', digits: 2 },
  ]; },
  steps: [
    { at: 1.5, title: 'Every gear is always turning', text: 'The engine turns the input shaft, and that turns the layshaft below. All the forward gears are already meshed. But the gears on the blue main shaft are loose, so the car stands still.', focus: ['input', 'lay', 'flange'] },
    { at: 11, title: 'A collar picks one', text: 'Changing gear does not push gears together. The lever slides an orange collar over small teeth on the side of a gear, and locks that gear to the shaft. Now first gear drives the car.', focus: ['sleeve12', 'gear1', 'fork12'], eye: [60, -400, 170], to: [128, 0, 18] },
    { at: T(1, 0.62), title: 'First, match the speeds', text: 'The collar pushes a brass ring against a cone on the next gear. Rubbing brings the gear to the speed of the shaft. Until then the ring blocks the collar. The grinding of a bad shift is these small teeth clashing.', focus: ['ring2', 'sleeve12', 'gear2'], eye: [92, -330, 95], to: [112, 0, 26] },
    { at: 38.5, title: 'Fourth goes straight through', text: 'In fourth, the collar joins the input shaft to the main shaft. They turn as one, and the layshaft just runs along. One engine turn gives one output turn.', focus: ['input', 'sleeve34', 'hub34'], eye: [30, -500, 170], to: [52, 0, 26] },
    { at: 47.5, title: 'Fifth is faster than the engine', text: 'A big gear on the layshaft turns a small one on the main shaft. The output now turns faster than the engine, which saves fuel on the motorway but pulls more weakly.', focus: ['gear5', 'sleeve5R', 'lay'], eye: [270, -440, 130], to: [195, 0, 20] },
    { at: 63.2, title: 'One extra gear for reverse', text: 'Two meshed gears turn opposite ways. Put a third between them and the last one turns the other way round. That is all reverse is.', focus: ['idler', 'gearR'], eye: [225, -450, 100], to: [172, 0, 18] },
  ],
  rules: {
    'each gear gives exactly the ratio of its teeth, measured on the parts': ({ poseAt }) => { for (const g of Object.keys(GEARS)) { const a = poseAt(10, { gear: g }), b = poseAt(10.1, { gear: g }), i = diff(spinOf(b.input.matrix), spinOf(a.input.matrix)), o = diff(spinOf(b.main.matrix), spinOf(a.main.matrix)); if (Math.abs(i / o - ratio(g)) > 1e-6) return `${g}: ${i / o} instead of ${ratio(g)}`; } return true; },
    'in the drive, a locked gear and the main shaft never slip': () => { for (let t = 0; t < END; t += 0.01) { const s = state(t); if (!s.lock) continue; const off = diff(gearTurn(s.lock, s.input) * DOGS, s.output * DOGS) / DOGS; if (Math.abs(off) > 0.02) return `${s.lock} is ${off.toFixed(3)} degrees out at ${t.toFixed(2)} s`; } return true; },
    'the collar never reaches the dog teeth before the speeds match': () => { for (let t = 0; t < END; t += 0.01) { const s = state(t); if (!s.lock && Object.values(s.move).some((v) => Math.abs(v) > TOUCH)) return `at ${t.toFixed(2)} s`; } return true; },
    'two gears can never be chosen at once': () => { for (let t = 0; t < END; t += 0.01) if (Object.values(state(t).move).filter((v) => Math.abs(v) > 1e-9).length > 1) return `at ${t.toFixed(2)} s`; return true; },
    'the foot of the lever follows the rail it moves': ({ poseAt, cycle }) => { for (const u of cycle) { const s = state(u), m = poseAt(u, { gear: 'drive' }).lever.matrix, x = -m[8] * LEVER.down, y = -m[9] * LEVER.down, k = Object.values(s.move).reduce((a, b) => a + b, 0); if (Math.hypot(x - k, y - s.y) > 1e-6) return `out by ${Math.hypot(x - k, y - s.y)} at ${u}`; } return true; },
    'the input shaft never runs backwards': () => { for (let t = 0; t < END; t += 0.02) if (state(t).inSpeed < -0.5) return `${state(t).inSpeed.toFixed(1)} at ${t.toFixed(2)} s`; return true; },
    'only reverse turns the output backwards': () => Object.keys(GEARS).every((g) => (ratio(g) < 0) === (g === 'R')) || 'wrong sign',
    'engine speed drops at every upshift': () => [1, 2, 3, 4].every((i) => state(T(i, 0.76)).inSpeed < state(T(i, 0.05)).inSpeed) || 'it does not',
  },
  facts: [
    { claim: 'The gears on the output shaft turn independently of it, on bearings, until a dog clutch locks one of them to the shaft.', source: 'https://en.wikipedia.org/wiki/Manual_transmission', name: 'Wikipedia, Manual transmission' },
    { claim: 'If the speeds do not match, the dog teeth fail to engage and clatter together with a loud grinding sound.', source: 'https://en.wikipedia.org/wiki/Manual_transmission', name: 'Wikipedia, Manual transmission' },
    { claim: 'Cone-shaped friction surfaces bring gear and hub to the same speed, and a baulk ring stops the gear engaging until they are.', source: 'https://www.howacarworks.com/basics/how-manual-gearboxes-work', name: 'How a Car Works, How manual gearboxes work' },
    { claim: 'In fourth gear the input shaft and main shaft are locked together, which is called direct drive.', source: 'https://www.howacarworks.com/basics/how-manual-gearboxes-work', name: 'How a Car Works, How manual gearboxes work' },
    { claim: 'An idler gear between two gears reverses the direction and does not change the ratio.', source: 'https://en.wikipedia.org/wiki/Gear_train', name: 'Wikipedia, Gear train' },
    { claim: 'A first gear near 3.78 to 1 is realistic: four-cylinder versions of one common five-speed use 3.75 to 4.10 to 1.', source: 'https://en.wikipedia.org/wiki/Borg-Warner_T-5_transmission', name: 'Wikipedia, Borg-Warner T-5' },
    { claim: `The ratios here are ${['1', '2', '3', '4', '5'].map((g) => ratio(g).toFixed(2)).join(', ')} and ${Math.abs(ratio('R')).toFixed(2)} for reverse.`, derived: 'from the tooth counts: (32 / 22) x (teeth on the main shaft / teeth on the layshaft)' },
    { claim: 'Fifth saves fuel but pulls more weakly.', derived: 'the engine turns 0.79 times for each output turn, so it runs slower at the same road speed, and turning force falls in the same proportion. The fuel saving itself is general knowledge, not computed here' },
    { claim: 'The tooth counts, sizes and engine speeds are typical values, not those of one car.', assumed: 'chosen so that every pair fits the same distance between shafts' },
  ],
  simplified: [
    `The drive is shown about ${REAL} times slower than the speeds in the readouts. The shifts are slowed less, so you can follow them.`,
    'Reverse stays in mesh here and is locked by a collar. In many gearboxes the idler slides into place instead.',
    'The collars, blocker rings and gaps are larger than in a real gearbox. Springs, detents, needle bearings, seals and oil are left out.',
    'The engine, flywheel and clutch pressure plate are left out. The clutch is taken to be released during every shift.',
    'When you pick a gear yourself, the change is instant. Choose Drive to see how a shift happens.',
  ],
};
