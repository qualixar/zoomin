// How food moves when you are upside down: a ring of muscle tightens behind it and travels. Lengths in mm, drawn thicker than life so it can be seen.
import { organ, blob, mix, smooth, plate, rect, cyl, join } from '../../kit/index.mjs';
const PATH = [[0, 0, 250], [3, 2, 200], [-3, 0, 150], [2, -2, 100], [-4, 0, 50], [0, 0, 6]], RADII = [11, 11, 11, 11, 11.5, 12], WALL = 3, LENGTH = 250;
const START = -0.16, END = 1.2, ring = (u) => START + ((END - START) * u) / 100, food = (u) => ring(u) + 0.075;      // the ring always stays just behind the food
const tight = (t, u) => Math.exp(-(((t - ring(u)) / 0.05) ** 2)), wide = (t, u) => Math.exp(-(((t - food(u)) / 0.055) ** 2)), size = (t, u) => 1 - 0.42 * tight(t, u) + 0.14 * wide(t, u);
const tube = (u, grow, wall, open) => organ(PATH, RADII.map((r) => r + grow), { wall, open, face: [0.25, -1, 0], steps: 90, seg: 40, squeeze: (t, a) => size(t, u) * (grow ? 1 : 1 + 0.035 * Math.cos((a * Math.PI) / 30)) });
const PATH_FINE = organ(PATH, RADII, { steps: 90, seg: 3 }).v.slice(0, 273).reduce((a, p, i) => { const k = Math.floor(i / 3); (a[k] ??= [0, 0, 0]).forEach((_, j) => { a[k][j] += p[j] / 3; }); return a; }, []);
const spot = (t) => { const x = Math.min(1, Math.max(0, t)) * (PATH_FINE.length - 1), i = Math.min(PATH_FINE.length - 2, Math.floor(x)); return mix(PATH_FINE[i], PATH_FINE[i + 1], x - i); };
const inTube = (u) => food(u) > 0.02 && food(u) < 0.97, at = (u) => spot(food(u) >= 0.97 ? mix(Math.min(0.99, food(u)), 0.02, smooth(1.02, 1.24, food(u))) : Math.max(0.02, food(u)));
export default {
  title: 'The swallow', question: 'Why can you swallow while hanging upside down?', mood: 'paper', look: { eye: [0.55, -1.5, 0.35], accent: '#b3261e', fill: 0.72 },
  input: { name: 'Swallow', unit: '%', range: [0, 100], start: 42, seconds: 9 },
  parts: [
    { id: 'base', name: 'Stand', base: true, material: 'white', shape: join(plate(rect(90, 70, 10), 5, { z: -14, bevel: 1.2 }), cyl(20, 14, { z: -9.5, bore: 13, bevel: 1 })) },
    { id: 'lining', name: 'Lining', note: 'Smooth, folded and wet, so food slides', material: 'lining', cutMaterial: 'lining', joined: ['base', 'muscle'], shape: tube(0, 0, WALL, 150), explode: [0, -40, 0] },
    { id: 'muscle', name: 'Muscle wall', note: 'Rings that tighten one after another', material: 'muscle', cutMaterial: 'muscle', joined: ['base'], shape: tube(0, 3.4, 3.2, 170), explode: [0, 40, 0] },
    { id: 'food', name: 'Food', note: 'A soft ball of chewed food', material: 'wood', floating: 'carried by the squeeze', shape: blob(6.1, { bumps: 0.09, seed: 4, stretch: [0.9, 0.9, 1.35] }), at: spot(0.02) },
  ],
  pose: (u) => ({ lining: { shape: tube(u, 0, WALL, 150) }, muscle: { shape: tube(u, 3.4, 3.2, 170) }, food: { at: at(u), show: inTube(u) } }),
  readouts: (u) => [{ label: 'Food has gone down', value: Math.max(0, Math.min(1, food(u))) * LENGTH, unit: 'mm', digits: 0 }, { label: 'Tightest ring', value: ring(u) > 0 && ring(u) < 1 ? 'behind the food' : 'resting' }],
  steps: [
    { at: 8, title: 'In it goes', text: 'The food pipe is not a drain. It is a soft tube of muscle, closed when it rests.', focus: ['food'] },
    { at: 38, title: 'A ring behind it', text: 'The muscle tightens just behind the food and stays loose in front. The food can only go one way.', focus: ['muscle', 'food'], eye: [60, -210, 165], to: [0, 0, 150] },
    { at: 66, title: 'The ring travels', text: 'Each ring passes the squeeze to the next, like a hand sliding down a tube of toothpaste. Gravity helps a little, but it is not needed.', focus: ['muscle'] },
  ],
  rules: { 'the tightest ring is always behind the food': ({ cycle }) => cycle.every((u) => ring(u) < food(u)) || 'it overtakes', 'the tube is wider at the food than at the ring': ({ cycle }) => cycle.every((u) => size(food(u), u) > size(ring(u), u)) || 'it is not' },
  facts: [{ claim: 'Food moves down the food pipe by waves of muscle, called peristalsis.', source: 'https://en.wikipedia.org/wiki/Peristalsis', name: 'Wikipedia, Peristalsis' }, { claim: 'An adult food pipe is about 25 cm long.', source: 'https://en.wikipedia.org/wiki/Esophagus', name: 'Wikipedia, Esophagus' }],
  simplified: ['The tube is drawn open. In life it lies flat until food arrives.', 'It is drawn wider than its true size against its length.', 'There are two layers of muscle, one round and one lengthwise. Only one is shown.'],
};
