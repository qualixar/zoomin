// A five-pin cylinder lock, cut in half along its length. Millimetres. The lock runs along x, the front face is at x = 0, z is up.
import { cyl, plate, box, lathe, join, move, spin, spring, circle, arc, smooth, RAD } from '../../skills/zoomin/kit/index.mjs';

const RP = 6.35, BORE = 6.5, RO = 9, TOP = 19.5, ROOF = 17, BIBLE = 4.4;   // plug radius, hole for it, body radius, tower
const PINR = 1.4, HOLE = 1.55, SLOT = 0.9, FLOOR = -0.5, REST = FLOOR - SLOT, DRIVER = 4, BLADE = 25, LEN = 28, ARM = 12, SWING = 80;
const X = [5, 9.2, 13.4, 17.6, 21.8];                       // the five pins, front to back
const RIGHT = [2.2, 0.8, 2.9, 1.5, 0.1], WRONG = [1.5, 2.2, 1.5, 2.2, 1.5];  // height of each cut on the two keys
const PINS = RIGHT.map((h) => RP - h);                       // key pin lengths are made to match the right key

// ---------- the two keys ----------
const profile = (cuts) => [[0, -2.2], ...cuts.map((h, i) => [BLADE - X[i], h]).reverse().flatMap(([s, h]) => [[s - 0.5, h], [s + 0.5, h]]), [23.2, 3.3], [BLADE, 3.3]]; // [distance back from tip, height]
const height = (p, s) => { if (s < 0 || s > BLADE) return -99; const i = p.findIndex((q) => q[0] >= s); if (i <= 0) return p[0][1]; const [a, b] = [p[i - 1], p[i]]; return a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0]); };
/** Lowest point of key pin i when the key tip is at x = tip. The pin has a 45 degree point. */
const lift = (p, tip, i) => { let z = REST; for (let k = -56; k <= 56; k++) { const d = (k / 56) * PINR; z = Math.max(z, height(p, tip - (X[i] + d)) - Math.abs(d)); } return z; };
const upright = (o, t, holes = []) => move(spin(plate(o, t, { bevel: 0.18, holes }), 'x', 90), [0, t / 2, 0]);   // outline drawn as [x, z]
const keyShape = (cuts) => join(
  upright([[-BLADE - 0.3, -4], [-1.8, -4], [0, -2.6], ...profile(cuts).map(([s, h]) => [-s, h]), [-BLADE - 0.3, 3.3]], 1.6),
  upright([...arc(8.5, 25, 335, 40, [-33.4, 0]), [-BLADE - 0.1, -4.6], [-BLADE - 0.1, 4.6]], 2.6, [circle(2.4, 32, [-37, 0])]),
);

// ---------- body and plug: each is slices along x, so the holes are real ----------
const half = (o, x0, x1) => { const s = plate(o, x1 - x0, { bevel: 0, z: x0 }); s.cut = s.f.map((q, i) => (q.every((k) => Math.abs(s.v[k][0]) < 1e-6) ? i : -1)).filter((i) => i >= 0); return s; };
const deg = (y, r) => Math.asin(y / r) / RAD;
const slices = (x0, x1, solid, holed) => { const out = []; let at = x0; for (const x of X) { out.push(half(solid, at, x - HOLE), half(holed, x - HOLE, x + HOLE)); at = x + HOLE; } out.push(half(solid, at, x1)); return join(out); };
const shell = (hole) => { const low = arc(RO, -90, 90 - deg(BIBLE, RO), 40), inner = (from) => arc(BORE, from, -90, 40);
  return [...low, [BIBLE, TOP], [0, TOP], ...(hole ? [[0, ROOF], [HOLE, ROOF], ...inner(90 - deg(HOLE, BORE))] : inner(90))]; };
const plugWeb = [[0, -RP], ...arc(RP, -90, 90, 56).slice(1), [0, 3.7], [SLOT, 3.7], [SLOT, -4.2], [0, -4.2]];
const plugHoled = [[0, -RP], ...arc(RP, -90, 90 - deg(HOLE, RP), 56).slice(1), [HOLE, FLOOR], [SLOT, FLOOR], [SLOT, -4.2], [0, -4.2]];
const body = join(slices(1.3, LEN, shell(false), shell(true)), half([...arc(10.8, -90, 90, 56), ...arc(BORE, 90, -90, 40)], 0.02, 1.32));
const plug = slices(0, LEN, plugWeb, plugHoled);

const keyPin = (L) => lathe([[0, 0], [PINR, PINR], [PINR, L - 0.17], [PINR * 0.6, L - 0.05], [0, L]], { bevel: 0, seg: 40 });
const coil = spring({ r: 1.1, wire: 0.22, turns: 7, length: 10 });
const bar = (o, x0, x1) => plate(o, x1 - x0, { bevel: 0.2, z: x0 });   // drawn as [y, z], pushed along x

// ---------- motion: u in 0..70. Key goes in (0-25), turns (25-35), turns back (35-45), comes out (45-70) ----------
export function state(u, c) {
  const wrong = c.key === 1, p = profile(wrong ? WRONG : RIGHT), tip = u <= 25 ? u : u <= 45 ? 25 : 70 - u;
  const bottom = X.map((_, i) => lift(p, tip, i)), top = bottom.map((z, i) => z + PINS[i]), lined = top.filter((t) => Math.abs(t - RP) < 0.1).length;
  const want = smooth(26, 34, u) - smooth(36, 44, u), turn = want * (lined === 5 ? SWING : 1);
  return { wrong, tip, bottom, top, lined, turn, bolt: ARM * Math.sin(turn * RAD) };
}

const pinParts = X.flatMap((x, i) => [
  { id: `key${i}`, name: `Key pin ${i + 1}`, note: 'Rides on the key. Each one has its own length', material: 'blue', within: 'plug', shape: keyPin(PINS[i]), at: [x, 0, REST], explode: [0, -8, 8] },
  { id: `drv${i}`, name: `Driver pin ${i + 1}`, note: 'Blocks the plug unless it is lifted clear', material: 'polished', shape: cyl(PINR, DRIVER, { bevel: 0.12, seg: 40 }), at: [x, 0, RP], explode: [0, -8, 14] },
  { id: `spr${i}`, name: `Spring ${i + 1}`, note: 'Pushes the pins down', material: 'darksteel', shape: coil, at: [x, 0, 11], explode: [0, -8, 20] },
]);

export default {
  title: 'How a door lock works', question: 'Why does only one key turn it?', mood: 'paper', look: { eye: [-0.55, -1.5, 0.45], accent: '#1d63d8', fill: 0.85 },
  input: { name: 'Key', range: [0, 70], seconds: 14 },
  controls: [{ id: 'key', label: 'Which key', options: [{ label: 'Right key', value: 0 }, { label: 'Wrong key', value: 1 }], value: 0 }],
  parts: [
    { id: 'base', name: 'Display base', base: true, material: 'wood', shape: box(46, 50, 3, { round: 3, bevel: 0.8 }), at: [15, -9, -23], explode: [0, 0, -10] },
    { id: 'body', name: 'Lock body', note: 'Fixed in the door. Cut in half here', material: 'aluminium', cover: true, shape: body, axis: 'x', explode: [0, 14, 8] },
    { id: 'plug', name: 'Plug', note: 'The inner cylinder that the key turns', material: 'brass', cover: true, shape: plug, axis: 'x', explode: [0, 14, -4] },
    { id: 'line', name: 'Shear line', note: 'The gap between plug and body. Every pin join must sit here', material: 'green', joined: ['body'], shape: join(move(box(26, 0.2, 0.3, { bevel: 0 }), [14.6, -1.65, 6.24]), move(box(0.7, 1.75, 0.13, { bevel: 0 }), [1.95, -0.87, 6.36]), move(box(0.7, 1.75, 0.13, { bevel: 0 }), [27.25, -0.87, 6.36])), explode: [0, -14, 6] },
    ...pinParts,
    { id: 'right', name: 'Right key', note: 'Its five cuts match the five pins', material: 'gold', within: 'plug', shape: keyShape(RIGHT), explode: [-20, 0, 0] },
    { id: 'wrong', name: 'Wrong key', note: 'Same shape of blade, different cuts', material: 'steel', within: 'plug', shape: keyShape(WRONG), explode: [-20, 0, 0] },
    { id: 'cam', name: 'Cam', note: 'A lever on the back of the plug that moves the bolt', material: 'darksteel', within: 'plug', joined: ['plug'], axis: 'x',
      shape: join(bar([...arc(3, 0, 180, 20), [-2, -ARM], ...arc(2, 180, 360, 16, [0, -ARM]).slice(1, -1), [2, -ARM]], LEN, LEN + 1.6), move(cyl(1.6, 2.8, { z: LEN + 1.5, seg: 32 }), [0, -ARM, 0])), explode: [12, 0, 0] },
    { id: 'bolt', name: 'Bolt', note: 'The bar that holds the door shut', material: 'chrome', axis: 'x', shape: bar([[-30, -18], [4, -18], [4, 1], [1.75, 1], [1.75, -14.2], [-1.75, -14.2], [-1.75, 1], [-4, 1], [-4, -11], [-30, -11]], 30, 32.5), explode: [22, 0, 0] },
    { id: 'guide', name: 'Bolt guide', material: 'castiron', joined: ['base'], shape: join(move(box(1.6, 8, 10, { bevel: 0.3, z: -20 }), [29, -12, 0]), move(box(2, 8, 10, { bevel: 0.3, z: -20 }), [33.7, -12, 0]), move(box(6.4, 8, 1.99, { bevel: 0, z: -20.01 }), [31.4, -12, 0])), explode: [22, 0, -6] },
    { id: 'keeper', name: 'Keeper', note: 'Sits in the door frame. The bolt rests inside it to hold the door shut', material: 'brass', joined: ['base'], shape: join(move(box(1.6, 6, 12.5, { bevel: 0.3, z: -20 }), [29, -28, 0]), move(box(1.6, 6, 12.5, { bevel: 0.3, z: -20 }), [33.7, -28, 0]), move(box(6.3, 6, 1.99, { bevel: 0, z: -20.01 }), [31.35, -28, 0]), move(box(6.3, 6, 1.8, { bevel: 0.3, z: -8.5 }), [31.35, -28, 0])), explode: [22, -8, -6] },
    { id: 'screws', name: 'Screws', material: 'darksteel', joined: ['base'], shape: join([[-4, -30], [34, 12], [-4, 12], [20, -30]].map(([x, y]) => move(cyl(1.6, 1, { bevel: 0.35, z: -20.01, seg: 32 }), [x, y, 0]))), explode: [0, 0, 4] },
    { id: 'saddle', name: 'Mount', material: 'castiron', joined: ['base'], shape: join([6, 22].map((x) => move(box(4, 8, 11.05, { bevel: 0.4, z: -20.02 }), [x, 4.1, 0]))), explode: [0, 14, -8] },
  ],
  pose: (u, c) => {
    const s = state(u, c), out = { plug: { turn: s.turn }, right: { at: [s.tip, 0, 0], show: !s.wrong }, wrong: { at: [s.tip, 0, 0], show: s.wrong }, bolt: { move: [0, s.bolt, 0] } };
    X.forEach((x, i) => {
      const d = s.top[i] + 0.02, k = (ROOF - d - DRIVER) / 10.44;
      out[`key${i}`] = { at: [x, 0, s.bottom[i]] }; out[`drv${i}`] = { at: [x, 0, d] }; out[`spr${i}`] = { at: [x, 0, d + DRIVER + 0.22 * k], scale: [1, 1, k] };
    });
    return out;
  },
  readouts: (u, c) => { const s = state(u, c); return [{ label: 'Pin joins on the shear line', value: `${s.lined} of 5` }, { label: 'Plug turned', value: s.turn, unit: '°', digits: 0 }, { label: 'Bolt drawn back', value: s.bolt, unit: ' mm', digits: 1 }]; },
  steps: [
    { at: 0, title: 'Locked', text: 'Springs push five two-part pins down. The steel upper pins cross the gap between the plug and the body, so the plug cannot turn.', focus: ['line'], eye: [-23, -125, 29], to: [11, 0, 1] },
    { at: 13, title: 'The key goes in', text: 'The blue lower pins ride up and down over the ridges of the key. Watch them bob as each ridge passes under.', focus: ['key2'], eye: [-27, -125, 26], to: [7, 0, 1] },
    { at: 25, title: 'The right cuts', text: 'With the right key, each cut lifts its pins just far enough: all five joins sit on the green shear line. Try the wrong key here and they miss it.', focus: ['line'], eye: [-16, -109, 23], to: [12, 0, 2] },
    { at: 34, title: 'Turn and open', text: 'With the right key the plug turns, taking the lower pins with it, and the cam pulls the bolt out of the keeper. With the wrong key it stays stuck.', focus: ['cam', 'bolt', 'keeper'], eye: [105, -122, 52], to: [18, -6, -4] },
  ],
  rules: {
    'the right key puts all five joins on the shear line': () => state(25, { key: 0 }).lined === 5 || 'a pin is off the line',
    'the wrong key leaves pins across the line': () => state(25, { key: 1 }).lined === 0 || 'a pin lines up',
    'the wrong key cannot turn the lock': ({ cycle }) => cycle.every((u) => state(u, { key: 1 }).turn <= 1) || 'it turns',
    'the plug only turns with all five lined up': ({ cycle }) => cycle.every((u) => state(u, { key: 0 }).turn <= 1 || state(u, { key: 0 }).lined === 5) || 'it turns too early',
  },
  facts: [
    { claim: 'A plug turns inside an outer casing; key pins sit in the plug and spring-loaded driver pins sit above them.', source: 'https://en.wikipedia.org/wiki/Pin_tumbler_lock', name: 'Wikipedia, Pin tumbler lock' },
    { claim: 'With the right key the gaps between the pins line up where plug and casing meet, and the plug can turn.', source: 'https://en.wikipedia.org/wiki/Pin_tumbler_lock', name: 'Wikipedia, Pin tumbler lock' },
    { claim: 'Such locks typically have five or six pin stacks.', source: 'https://en.wikipedia.org/wiki/Pin_tumbler_lock', name: 'Wikipedia, Pin tumbler lock' },
    { claim: 'Plug 12.7 mm across, pins 2.8 mm across, 4.2 mm apart.', assumed: 'typical household sizes chosen from general knowledge; no source for them was opened' },
    { claim: 'The bolt moves by the arm length times the sine of the turn.', derived: 'the peg on the cam sits in an upright slot in the bolt' },
  ],
  simplified: ['The body and plug are cut in half so the pins can be seen.', 'The differences between cut depths are larger than on a real key.', 'The green line is a marker, not a part.', 'The bolt, its cam and mount are a simple stand-in: real door latches have their own springs and gearing.', 'No security pins or keyway ridges.'],
};
