// How a zip fastener closes. One input: where the slider is. Every tooth is placed from its distance to the slider.
import { plate, join, move, lay, sweep, circle, rect, cyl, RAD } from '../../skills/zoomin/kit/index.mjs';
const P = 6, H = 4, BEND = 30, L = 12, LIP = 1.2;
const phi = (s) => BEND * Math.max(0, Math.min(1, s / L));             // angle of a row, degrees, s = distance ahead of the meeting point
const curve = (s) => { if (s <= 0) return [s, 0]; const n = 60, d = s / n; let x = 0, y = 0; for (let i = 0; i < n; i++) { const a = phi((i + 0.5) * d) * RAD; x += Math.cos(a) * d; y += Math.sin(a) * d; } return [x, y]; };
/** A point at distance s along a row, pushed o outward from the line of tooth roots. side: +1 or -1 */
const at = (u, s, side, o = 0, z = 0) => { const [x, y] = curve(s), a = phi(s) * RAD; return [u + x - o * Math.sin(a), side * (H + y + o * Math.cos(a)), z]; };

// ---- one tooth, root at the origin, head towards -y ----
const yz = (outline, x0, x1, holes = []) => move(lay(plate(outline, x1 - x0, { holes, bevel: 0.2 }), 'x'), [x0, 0, 0]);
const headOutline = rect(3.4, 3.2, 0.7, [-3.9, 0]);
const nib = move(lay(join(cyl(0.6, 1.35, { bevel: 0.3, seg: 28 })), 'x'), [1.15, -4, 0]);
const body = join(
  yz(headOutline, -1.3, 0.05, [circle(0.9, 28, [-4, 0])]), yz(headOutline, -0.05, 1.3), nib,
  move(plate(rect(1.7, 2.3, 0.3, [0, -1.35]), 2.4, { bevel: 0.3 }), [0, 0, -1.2]),          // neck
  move(plate(rect(2.3, 1.2, 0.3, [0, 0.1]), 0.7, { bevel: 0.15 }), [0, 0, 0.55]),           // upper jaw on the tape
  move(plate(rect(2.3, 1.2, 0.3, [0, 0.1]), 0.7, { bevel: 0.15 }), [0, 0, -1.25]));         // lower jaw
const mirrored = join(
  yz(rect(3.4, 3.2, 0.7, [3.9, 0]), -1.3, 0.05, [circle(0.9, 28, [4, 0])]), yz(rect(3.4, 3.2, 0.7, [3.9, 0]), -0.05, 1.3), move(nib, [0, 8, 0]),
  move(plate(rect(1.7, 2.3, 0.3, [0, 1.35]), 2.4, { bevel: 0.3 }), [0, 0, -1.2]),
  move(plate(rect(2.3, 1.2, 0.3, [0, -0.1]), 0.7, { bevel: 0.15 }), [0, 0, 0.55]),
  move(plate(rect(2.3, 1.2, 0.3, [0, -0.1]), 0.7, { bevel: 0.15 }), [0, 0, -1.25]));

const SIDES = [{ k: 'a', side: 1, x0: -33, n: 13 }, { k: 'b', side: -1, x0: -30, n: 12 }];
const teeth = SIDES.flatMap(({ k, side, x0, n }) => Array.from({ length: n }, (_, i) => ({ id: `${k}${i}`, side, x: x0 + i * P, i })));
const toothPose = (t, u) => { const s = t.x - u; return { at: s <= 0 ? [t.x, t.side * H, 0] : at(u, s, t.side), rot: [0, 0, s <= 0 ? 0 : t.side * phi(s)] }; };

// ---- tapes, redrawn for each slider position ----
const X0 = -40, X1 = 47;
const along = (u, side, o, z = 0) => { const pts = []; for (let i = 0; i <= 70; i++) { const x = X0 + ((X1 - X0) * i) / 70; pts.push(at(u, x - u, side, o, z)); } return pts; };
const tape = (u, side) => join(sweep(rect(9, 0.7, 0.2), along(u, side, 5.0), { up: [0, 0, 1] }), sweep(circle(0.42, 12), along(u, side, 0.15)));

// ---- slider, built round the meeting point at x = 0 ----
const wallPath = (side, z) => { const p = []; for (let s = -9; s <= 17; s += 1) p.push(at(0, s, side, LIP + 0.6, z)); return p; };
const lips = (side) => join(sweep(rect(1.2, 1.7, 0.2), wallPath(side, 1.7), { up: [0, 0, 1] }), sweep(rect(1.2, 1.7, 0.2), wallPath(side, -1.7), { up: [0, 0, 1] }));
const shell = (() => { const up = [], dn = []; for (let s = -9; s <= 17; s += 2) { const q = at(0, s, 1, LIP + 1.2); up.push([q[0], q[1]]); dn.unshift([q[0], -q[1]]); } return [...dn, ...up]; })();
const wedge = [[10, 0], [14, -1.5], [18, -2.2], [18, 2.2], [14, 1.5]];
const lower = join(plate(shell, 1.3, { bevel: 0.35, z: -3.7 }), plate(wedge, 4.9, { bevel: 0.3, z: -2.5 }), lips(1), lips(-1));
const upper = join(plate(shell, 1.3, { bevel: 0.35, z: 2.4 }), move(plate(rect(9, 3.2, 1), 2.4, { bevel: 0.6 }), [4, 0, 3.5]));
const tab = join(plate(rect(20, 7, 3.4, [-7, 0]), 1.2, { bevel: 0.4, holes: [rect(7, 3.2, 1.5, [-11, 0])], z: 6 }));

// ---- the same three teeth sliced through the middle and drawn 3 times bigger, so the hidden fit shows ----
const arcX = (cx, r, from, to) => Array.from({ length: 13 }, (_, i) => { const a = (from + ((to - from) * i) / 12) * RAD; return [cx + r * Math.cos(a), r * Math.sin(a)]; });
const section = (neck) => {
  const head = [[-1.3, -1.7], [1.3, -1.7], [1.3, -0.6], ...arcX(1.9, 0.6, -90, 90), [1.3, 0.6], [1.3, 1.7], [-1.3, 1.7], [-1.3, 0.9], ...arcX(-0.75, 0.9, 90, -90), [-1.3, -0.9]];
  const big = (o) => o.map(([x, y]) => [x * 3, y * 3]);
  return join(plate(big(head), 3, { bevel: 0.3 }), plate(big(rect(1.7, 1.6, 0.2, [0, neck * 2.4])), 3, { bevel: 0.3 }));
};
const CUT = [[-1, 1], [0, -1], [1, 1]];
const toothPart = (t) => ({ id: t.id, name: t.i === 5 ? (t.side > 0 ? 'Tooth, one row' : 'Tooth, other row') : 'Tooth', note: t.i === 5 ? 'A bump on one face, a hollow on the other' : undefined,
  material: t.side > 0 ? 'brass' : 'aluminium', shape: t.side > 0 ? body : mirrored, at: [t.x, t.side * H, 0], explode: [0, t.side * 6, 0] });

export default {
  title: 'The zip fastener', question: 'What makes two rows of teeth lock together, and hold?', mood: 'paper', look: { eye: [-0.35, -0.9, 1.15], accent: '#d9480f', fill: 0.85 },
  input: { name: 'Slider', unit: ' mm', range: [-22, 24], seconds: 9, once: true },
  parts: [
    { id: 'tapeA', name: 'Tape', note: 'Cloth, sewn into the garment', material: 'felt', floating: 'sewn into a garment, which is not shown', shape: tape(-22, 1), explode: [0, 8, 0] },
    { id: 'tapeB', name: 'Tape', material: 'felt', floating: 'sewn into a garment, which is not shown', shape: tape(-22, -1), explode: [0, -8, 0] },
    ...teeth.map(toothPart),
    ...CUT.map(([k, side], i) => ({ id: `cut${i}`, name: i === 1 ? 'Enlarged: three locked teeth, cut in half' : 'Tooth, cut and enlarged', material: side > 0 ? 'brass' : 'aluminium', floating: 'an enlarged section shown beside the zip', shape: section(side), at: [k * 9, -47, -1.5], explode: [k * 6, 0, 0] })),
    { id: 'stop', name: 'Bottom stop', note: 'Holds the two tapes together at the end', material: 'darksteel', shape: move(plate(rect(3, 11, 0.8), 3.6, { bevel: 0.5 }), [-37.5, 0, -1.8]), joined: ['tapeA', 'tapeB'] },
    ...SIDES.map(({ side, k }) => ({ id: `top${k}`, name: 'Top stop', material: 'darksteel', shape: join(...[0.5, -1.5].map((z) => move(plate(rect(2.4, 3, 0.6), 1, { bevel: 0.3 }), [0, side * 0.2, z]))), at: [44, side * H, 0], floating: 'clamped on the tape' })),
    { id: 'lower', name: 'Slider body with its wedge', note: 'Two curved channels that merge into one: a Y', material: 'steel', floating: 'rides round the teeth with a small gap', shape: lower, explode: [0, 0, -14] },
    { id: 'upper', name: 'Slider top', material: 'steel', cover: true, shape: upper, joined: ['lower'], floating: 'fixed to the body through the wedge', explode: [0, 0, 16] },
    { id: 'tab', name: 'Pull tab', material: 'red', shape: tab, joined: ['upper'], explode: [0, 0, 26] },
  ],
  pose: (u) => {
    const out = { tapeA: { shape: tape(u, 1) }, tapeB: { shape: tape(u, -1) }, lower: { at: [u, 0, 0] }, upper: { at: [u, 0, 0] }, tab: { at: [u, 0, 0] } };
    for (const t of teeth) out[t.id] = toothPose(t, u);
    for (const { side, k } of SIDES) { const s = 44 - u; out[`top${k}`] = { at: at(u, s, side), rot: [0, 0, side * phi(s)] }; }
    return out;
  },
  readouts: (u) => [
    { label: 'Teeth locked', value: teeth.filter((t) => t.x <= u).length, digits: 0 },
    { label: 'Row angle at the front', value: 2 * BEND, unit: '°', digits: 0 },
    { label: 'Tooth tip spacing in the bend', value: P * (1 + (4 * BEND * RAD) / L), unit: ' mm', digits: 1 },
    { label: 'Spacing when straight', value: P, unit: ' mm', digits: 1 },
  ],
  steps: [
    { at: -16, title: 'Two loose rows', text: 'Each row is a line of identical teeth clamped to a cloth tape. Drag the slider and watch them meet.', focus: [] },
    { at: -4, title: 'A Y inside', text: 'With the top made glass, you see two channels merging into one. The walls push the rows together.', focus: ['lower'], view: 'glass', eye: [-4, -34, 92], to: [0, 0, 0] },
    { at: 2, title: 'Bent, then fitted', text: 'Where a row bends, its tooth tips fan apart. That opens just enough room for a tooth from the other row.', focus: ['a6', 'b6'], view: 'glass', eye: [6, -22, 62], to: [6, 0, 0] },
    { at: 14, title: 'Bump in hollow', text: 'Here are three locked teeth, sliced and enlarged. Straightened out, each bump sits in the next hollow, so no tooth can be pulled out sideways on its own.', focus: ['cut1'], eye: [0, -71, 58], to: [0, -46, 0] },
    { at: 24, title: 'Closed', text: 'Pull the slider back and the wedge drives between the rows, bending them so the teeth unhook one at a time.', focus: [] },
  ],
  rules: {
    'locked teeth really overlap: each bump reaches into the next hollow': ({ poseAt }) => { const m = poseAt(24, {}), depth = 2.5 - (m.b0.matrix[12] - m.a0.matrix[12] - 1.3); return depth > 0.4 || `only ${depth.toFixed(2)}`; },
    'the teeth of a row keep their spacing along the tape': ({ cycle }) => cycle.every((u) => Array.from({ length: 70 }, (_, i) => -30 + i).every((x) => { const p = curve(x - u), q = curve(x + 0.5 - u); return Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - 0.5) < 0.01; })) || 'the tape stretches',
    'behind the slider the two rows alternate by half a tooth spacing': ({ poseAt }) => { const m = poseAt(24, {}); return Math.abs(m.b0.matrix[12] - m.a0.matrix[12] - P / 2) < 1e-6 || 'they do not'; },
  },
  facts: [
    { claim: 'The slider has a Y-shaped channel that meshes or separates the rows depending on which way it moves.', source: 'https://en.wikipedia.org/wiki/Zipper', name: 'Wikipedia, Zipper' },
    { claim: 'Zip teeth are cup-shaped and nest into one another.', source: 'https://www.madehow.com/Volume-1/Zipper.html', name: 'How Products Are Made, Zipper' },
    { claim: 'The exact shape of the bump and hollow, and that bending the rows is what lets them in.', assumed: 'the usual explanation; neither page read for this states it. The model shows that this shape meshes without passing through anything' },
    { claim: 'Bending a row spreads its tooth tips apart.', derived: 'tips sit 4 mm inside the tape line, on the outer side of the bend, so their spacing grows by 4 mm times the curvature' },
    { claim: 'Tooth size, spacing and bend angle.', assumed: 'enlarged, simple proportions chosen to show the fit' },
  ],
  simplified: ['Teeth are plain blocks with a round bump and hollow. Real metal teeth are more sculpted, and coil and moulded zips use other shapes.', 'A short zip with 25 teeth and no locking pin in the slider.'],
};
