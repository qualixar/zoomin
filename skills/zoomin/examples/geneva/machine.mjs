// How a film projector stops 24 times a second. A steady crank turns a slotted wheel one quarter, then holds it still.
import { cyl, plate, box, join, move, circle, arc, geneva, RAD, rect, hull } from '../../kit/index.mjs';
const SLOTS = 4, C = 60, CRANK = C * Math.sin(Math.PI / SLOTS), RIM = C * Math.cos(Math.PI / SLOTS), PIN = 4, HOLD = 32, GAP = 0.35;
/** The slotted wheel: rim corners, four slots, four hollows that fit the holding disc. */
function cross() {
  const out = []; for (let i = 0; i < SLOTS; i++) {
    const a = (i / SLOTS) * 360, half = Math.asin((PIN + GAP) / RIM) / RAD, foot = C - CRANK - PIN - 1, rot = (p) => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); return p.map(([x, y]) => [x * c - y * s, x * s + y * c]); };
    const edge = Math.acos((RIM ** 2 + C ** 2 - (HOLD + GAP) ** 2) / (2 * RIM * C)) / RAD, side = 180 / SLOTS, sweep = Math.atan2(RIM * Math.sin(edge * RAD), C - RIM * Math.cos(edge * RAD)) / RAD;
    out.push(...rot([...arc(RIM, -(side - edge), -half, 4), [foot + PIN, -(PIN + GAP)], ...arc(PIN + GAP, 270, 90, 12, [foot + PIN, 0]), [foot + PIN, PIN + GAP], ...arc(RIM, half, side - edge, 4), ...arc(HOLD + GAP, 180 + side + sweep, 180 + side - sweep, 26, [C * Math.cos(side * RAD), C * Math.sin(side * RAD)]).slice(1, -1)]));
  } return out;
}
/** The holding disc has a bite taken out where the pin is, so the wheel's corners can swing past. */
const bite = () => { const R = RIM + 1.4, half = Math.acos((HOLD ** 2 + C ** 2 - R ** 2) / (2 * HOLD * C)) / RAD, sweep = Math.atan2(HOLD * Math.sin(half * RAD), C - HOLD * Math.cos(half * RAD)) / RAD; return [...arc(HOLD, half, 360 - half, 90), ...arc(R, 180 + sweep, 180 - sweep, 30, [C, 0]).slice(1, -1)]; };
const film = (u) => geneva({ slots: SLOTS, turn: u - 180, centre: C }), total = (u) => Math.abs(film(u).wheel - film(0).wheel);
export default {
  title: 'The stop-go wheel', question: 'How does a film projector hold each picture still, 24 times a second?', mood: 'paper', look: { eye: [0.55, -1.25, 1.35], accent: '#d9480f' },
  input: { name: 'Crank', unit: '°', range: [0, 1440], seconds: 20 },
  parts: [
    { id: 'base', name: 'Base plate', base: true, material: 'castiron', shape: plate(rect(196, 118, 12, [C / 2, 0]), 9, { bevel: 1.2, holes: [circle(5.2, 40), circle(5.2, 40, [C, 0]), ...[[-58, -48], [118, -48], [-58, 48], [118, 48]].map((c) => circle(3, 24, c))] }), at: [0, 0, 0], explode: [0, 0, -30] },
    { id: 'driver', name: 'Driving disc', note: 'Turns at a steady speed', material: 'steel', shape: join(cyl(5, 47.5, { z: -4 }), cyl(CRANK + 9, 6, { z: 11, bevel: 0.8, seg: 120 }), plate(bite(), 9, { z: 17, bevel: 0.5 })), explode: [0, 0, 10] },
    { id: 'pin', name: 'Pin', note: 'Enters a slot and pushes the wheel round', material: 'brass', within: 'driver', joined: ['driver'], shape: cyl(PIN - 0.1, 11.5, { z: 16.5, bevel: 0.6 }), at: [CRANK, 0, 0], explode: [0, 0, 22] },
    { id: 'wheel', name: 'Slotted wheel', note: 'Moves the film on by one picture', material: 'bronze', shape: join(plate(cross(), 8, { z: 17.6, bevel: 0.6 }), cyl(11, 5, { z: 25.4 })), at: [C, 0, 0], joined: ['shaft'], explode: [0, 0, 40] },
    { id: 'shaft', name: 'Film shaft', material: 'steel', within: 'wheel', shape: join(cyl(5, 40, { z: -4 }), cyl(8, 7.5, { z: 9.4 })), explode: [0, 0, -34] },
    { id: 'flag', name: 'Pointer', note: 'Shows which picture is in the light', material: 'red', within: 'wheel', joined: ['shaft', 'wheel'], shape: join(plate(hull([...circle(8), ...circle(2.2, 24, [27, 0])]), 3, { z: 30.8, bevel: 0.5 })), explode: [0, 0, 24] },
    { id: 'handle', name: 'Crank handle', material: 'blackoxide', within: 'driver', joined: ['driver'], shape: join(move(plate(hull([...circle(8), ...circle(6, 32, [-30, 0])]), 5, { bevel: 0.7 }), [0, 0, 37]), move(cyl(4.6, 20, { bevel: 1.2 }), [-30, 0, 41.5])), explode: [0, 0, 46] },
  ],
  pose: (u) => ({ driver: { turn: u - 180 }, wheel: { turn: film(u).wheel } }),
  readouts: (u) => [{ label: 'Crank', value: u, unit: '°', digits: 0 }, { label: 'Slotted wheel', value: total(u), unit: '°', digits: 1 }, { label: 'Film is', value: film(u).moving ? 'moving' : 'still' }, { label: 'Pictures a second at 1,440 turns a minute', value: 24, digits: 0 }],
  steps: [
    { at: 0, title: 'Locked', text: 'The round disc sits in a hollow of the slotted wheel. The crank turns, but the wheel cannot. The picture is held still in the light.', focus: ['driver', 'wheel'] },
    { at: 135, title: 'The pin arrives', text: 'The pin slides into a slot along its length, so it starts pushing gently instead of hitting.', focus: ['pin'] },
    { at: 180, title: 'One quick push', text: 'Halfway through, the wheel turns fastest. The bite in the disc lets its corners swing past.', focus: ['pin', 'wheel'] },
    { at: 225, title: 'Out again', text: 'The pin leaves, the disc locks the wheel, and the next picture is in place.', focus: ['wheel'] },
  ],
  rules: {
    'one crank turn moves the wheel exactly one slot': () => [1, 2, 3, 4].every((k) => Math.abs(total(360 * k) - 90 * k) < 1e-9) || 'it does not',
    'the wheel is still for 270 of 360 degrees': ({ cycle }) => { const s = cycle.filter((u) => !film(u).moving).length / cycle.length; return Math.abs(s - 0.75) < 0.03 || `still for ${(s * 360).toFixed(0)}`; },
  },
  facts: [
    { claim: 'Sound film runs at 24 pictures a second.', source: 'https://en.wikipedia.org/wiki/24_fps', name: 'Wikipedia, 24 fps' },
    { claim: 'A four-slot Geneva drive moves its wheel a quarter turn for each turn of the crank, and film projectors use it.', source: 'https://en.wikipedia.org/wiki/Geneva_drive', name: 'Wikipedia, Geneva drive' },
    { claim: 'The wheel stands still for three quarters of each turn.', derived: 'the pin is in the slot only while the crank is within 45 degrees of the line between the two centres, which is 90 of 360 degrees' },
  ],
  simplified: ['The film, sprocket and shutter are left out. The pointer stands for the film.', 'Shown far slower than real life: one turn takes 5 seconds here and about 0.04 seconds in a projector.'],
};
