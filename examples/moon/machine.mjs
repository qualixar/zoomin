// Why the Moon has phases. z points up (north of Earth's orbit), the Sun is far away along +x.
import { ball, lathe, tube, join } from '../../skills/zoomin/kit/index.mjs';

const MONTH = 29.530589, D = 38, RE = 9, RM = 3, TILT = 22, rad = Math.PI / 180;
const theta = (u) => (u / MONTH) * 360;                       // angle Sun - Earth - Moon
const tiltOf = (c) => (c?.tilt === 'flat' ? 0 : TILT);
const spot = (deg, tilt) => { const t = deg * rad, i = tilt * rad; return [D * Math.cos(t) * Math.cos(i), D * Math.sin(t), -D * Math.cos(t) * Math.sin(i)]; };
const lit = (u) => (1 - Math.cos(theta(u) * rad)) / 2;       // share of the face we see that is sunlit
const age = (u) => ((u % MONTH) + MONTH) % MONTH;
function phase(u) {
  const a = age(u), q = MONTH / 4, near = (x) => Math.abs(a - x) < 0.9;
  if (near(0) || near(MONTH)) return 'New Moon'; if (near(q)) return 'First quarter'; if (near(2 * q)) return 'Full Moon'; if (near(3 * q)) return 'Third quarter';
  return a < q ? 'Waxing crescent' : a < 2 * q ? 'Waxing gibbous' : a < 3 * q ? 'Waning gibbous' : 'Waning crescent';
}
const clock = (u) => { const h = Math.round((6 + (24 * age(u)) / MONTH) % 24) % 24; return h === 0 ? 'midnight' : h === 12 ? 'noon' : h < 12 ? `${h} am` : `${h - 12} pm`; };
/** How far the Moon's middle is from the middle of Earth's shadow (model units). */
const fromShadow = (u, c) => { const p = spot(theta(u), tiltOf(c)); return p[0] < 0 ? Math.hypot(p[1], p[2]) : Infinity; };
const shadow = (u, c) => { const d = fromShadow(u, c); return d < RE - RM ? 'total eclipse' : d < RE + RM ? 'partly covered' : 'none'; };

// dark plains on the near side: [right, up, angular radius in degrees] as seen from Earth
const MARIA = [[-0.38, 0.42, 23], [0.12, 0.5, 15], [0.36, 0.22, 17], [0.66, 0.24, 10], [0.5, -0.14, 14], [-0.62, 0.02, 24], [-0.24, -0.3, 13], [-0.05, 0.1, 9]];
const front = (a, b) => Math.sqrt(Math.max(0, 1 - a * a - b * b));

/** One smooth ball in two colours: the faces inside a patch (with a ragged edge) take the second material. */
function globe(R, patches, seg = 220, rings = 110) {
  const v = [], f = [], cut = [];
  for (let i = 0; i <= rings; i++) { const a = -Math.PI / 2 + (Math.PI * i) / rings; for (let j = 0; j < seg; j++) { const o = (j / seg) * 2 * Math.PI, c = i === 0 || i === rings ? 0 : Math.cos(a); v.push([R * c * Math.cos(o), R * c * Math.sin(o), R * Math.sin(a)]); } }
  const list = patches.map(([dir, deg]) => { const n = Math.hypot(...dir); return [dir.map((q) => q / n), deg * rad]; });
  const inside = (p) => { const [x, y, z] = p.map((q) => q / R), k = 0.075 * Math.sin(11 * x + 7 * z) + 0.06 * Math.sin(13 * y - 9 * x) + 0.035 * Math.sin(29 * z + 23 * y) + 0.02 * Math.sin(47 * x - 41 * y + 31 * z);
    return list.some(([d, t]) => Math.acos(Math.max(-1, Math.min(1, d[0] * x + d[1] * y + d[2] * z))) < t * (1 + 1.6 * k)); };
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
    const at = (r, q) => r * seg + (q % seg), q = i === 0 ? [at(0, j), at(1, j + 1), at(1, j)] : i === rings - 1 ? [at(i, j), at(i, j + 1), at(rings, j)] : [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)];
    const mid = [0, 1, 2].map((k) => q.reduce((t, n) => t + v[n][k], 0) / q.length);
    if (inside(mid)) cut.push(f.length); f.push(q);
  }
  return { v, f, cut };
}
const onMoon = (a, b) => [-front(a, b), -a, b];             // near side of the Moon is its local -x
const LAND = [[[0.2, -1, 0.55], 27], [[0.55, -0.75, -0.25], 17], [[-0.8, -0.5, 0.2], 24], [[0.9, 0.3, 0.4], 22], [[-0.2, 0.9, 0.1], 30], [[-0.6, -0.3, -0.7], 16], [[0.5, 0.6, -0.6], 18], [[0, 0, 1], 13]];

const ring = tube(Array.from({ length: 96 }, (_, i) => { const a = (i / 96) * 2 * Math.PI; return [0, (RM + 0.03) * Math.cos(a), (RM + 0.03) * Math.sin(a)]; }), 0.055, { closed: true, seg: 8 });
// an arrow lying along x, pointing back towards Earth
const arrow = join(lathe([[0.04, 0], [1.5, 3.6], [0.45, 3.6], [0.45, 12]], { seg: 24, bevel: 0.05 }));

// ---------- the picture of what you see from Earth, drawn from the same numbers ----------
function seenFromEarth(u, c) {
  if (typeof document === 'undefined') return;
  const stage = document.getElementById('stage'); if (!stage) return;
  let box = document.getElementById('seen');
  if (!box) {
    box = document.createElement('figure'); box.id = 'seen';
    const css = document.createElement('style');
    css.textContent = '#seen{position:absolute;right:14px;top:14px;margin:0;width:208px;padding:10px 0 9px;background:#0b0e14;border:1px solid #3a4356;border-radius:12px;text-align:center;color:#e8edf5;font:13px/1.35 system-ui,sans-serif;pointer-events:none;z-index:2}#seen canvas{width:160px;height:160px}#seen b{display:block;font-size:15px}#seen span{color:#93a0b5}body.clean #seen{display:none}@media(max-width:820px){#seen{display:flex;align-items:center;gap:7px;width:auto;top:90px;right:8px;padding:4px 10px 4px 5px;font-size:12px}#seen canvas{width:52px;height:52px}#seen b{font-size:12px;max-width:80px}#seen span{display:none}}';
    const cv = document.createElement('canvas'); cv.width = cv.height = 400; const cap = document.createElement('figcaption');
    cap.innerHTML = '<span>Seen from Earth</span><b></b><span></span>';
    box.append(css, cv, cap); stage.append(box);
  }
  const g = box.querySelector('canvas').getContext('2d'), R = 188, t = theta(u) * rad, k = Math.cos(t), waxing = age(u) < MONTH / 2;
  const disc = (base, plain) => { g.fillStyle = base; g.fillRect(-R, -R, 2 * R, 2 * R); g.fillStyle = plain; for (const [a, b, deg] of MARIA) { const z = front(a, b), rr = R * Math.sin(deg * rad); g.save(); g.translate(a * R, -b * R); g.rotate(Math.atan2(-b, a)); g.beginPath(); g.ellipse(0, 0, rr * Math.max(0.35, z), rr, 0, 0, 7); g.fill(); g.restore(); } };
  g.setTransform(1, 0, 0, 1, 200, 200); g.clearRect(-200, -200, 400, 400);
  g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); disc('#1b1f27', '#14171d');
  g.beginPath();
  for (let i = 0; i <= 80; i++) { const y = -R + (2 * R * i) / 80, w = Math.sqrt(Math.max(0, R * R - y * y)); g.lineTo(waxing ? w : -w, y); }
  for (let i = 80; i >= 0; i--) { const y = -R + (2 * R * i) / 80, w = Math.sqrt(Math.max(0, R * R - y * y)); g.lineTo(waxing ? k * w : -k * w, y); }
  g.closePath(); g.clip(); disc('#e4e1d8', '#a19e96'); g.restore();
  if (shadow(u, c) !== 'none') { // Earth's shadow sliding over the face (only when the orbit is flat)
    g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); g.globalAlpha = 0.9; g.fillStyle = '#3a130c'; g.beginPath(); g.arc((D * Math.sin(t) * Math.cos(t)) / RM * R, 0, (RE / RM) * R, 0, 7); g.fill(); g.restore();
  }
  g.strokeStyle = '#ff9d2e'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, R + 5, 0, 7); g.stroke();
  const [, name, note] = box.querySelector('figcaption').children; name.textContent = phase(u);
  const text = shadow(u, c) !== 'none' ? shadow(u, c) === 'total eclipse' ? 'Total eclipse' : 'Partial eclipse' : `${Math.round(lit(u) * 100)}% of the face sunlit`;
  if (note.textContent !== text) note.textContent = text;
}

// one wide view that holds the whole orbit and the sunlight; a narrow screen stands further back
const small = typeof innerWidth !== 'undefined' && innerWidth < 820;
const TO = small ? [13, 0, 9] : [11, 0, 3], FAR = small ? 320 : 188, DIR = [0.05, -1, 0.95];
const WIDE = { to: TO, eye: TO.map((v, i) => v + (FAR * DIR[i]) / Math.hypot(...DIR)) };

export default {
  title: 'Why the Moon has phases', question: 'Half of the Moon is always sunlit. So why does its shape change?',
  mood: 'space', sun: [1, 0, 0],
  look: { at: WIDE, accent: '#ff9d2e', fill: 0.74, apart: false, mood: { fill: 0.07 } },
  input: { name: 'Day of the cycle', unit: ' days', range: [0, MONTH], start: 3.7, seconds: 24, digits: 1 },
  controls: [{ id: 'tilt', label: "Moon's orbit", options: [{ label: 'Tilted (real)', value: 'tilted' }, { label: 'Flat (pretend)', value: 'flat' }], value: 'tilted' }],
  parts: [
    { id: 'earth', name: 'Earth', note: 'You are here, looking out at the Moon', floating: 'a planet in space', material: { base: 'blue', color: '#2462b5', rough: 0.6, coat: 0.1 }, cutMaterial: { base: 'green', color: '#4d7d46', rough: 0.85, coat: 0 }, shape: globe(RE, LAND) },
    { id: 'moon', name: 'Moon', note: 'The half facing the Sun is always lit', floating: 'in orbit round Earth', material: { base: 'stone', color: '#c4c1b9', grain: 1 }, cutMaterial: { base: 'stone', color: '#72706a', grain: 1 }, shape: globe(RM, MARIA.map(([a, b, deg]) => [onMoon(a, b), deg * 0.9])) },
    { id: 'edge', name: 'Edge of what we see', note: 'Everything on the Earth side of this ring faces us. The rest is hidden.', within: 'moon', joined: ['moon'], material: 'signal', shape: ring },
    { id: 'orbit', name: "Moon's path", floating: 'a guide line, not a real thing', swarm: 120, material: { base: 'signal', color: '#6f8fc4', glow: 0.8 }, shape: ball(0.22, { seg: 10, rings: 6 }) },
    ...[-20, 0, 20].map((y, i) => ({ id: `ray${i}`, name: i === 1 ? 'Sunlight' : `ray${i}`, note: i === 1 ? 'The Sun is very far off this way, so its rays arrive side by side' : undefined, floating: 'light from the Sun', material: { base: 'signal', color: '#ffc94d', glow: 1.6 }, axis: 'x', shape: arrow, at: [45, y, 0] })),
  ],
  pose: (u, c) => {
    const tilt = tiltOf(c), p = spot(theta(u), tilt);
    return {
      moon: { at: p, rot: [0, -Math.asin(p[2] / D) / rad, Math.atan2(p[1], p[0]) / rad] },
      orbit: { points: Array.from({ length: 120 }, (_, i) => { const q = spot(i * 3, tilt); return [...q, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < RM + 1.6 ? 0 : 1]; }) },
    };
  },
  readouts: (u, c) => {
    seenFromEarth(u, c);
    return [
      { label: 'Phase', value: phase(u) },
      { label: 'Sunlit side turned to us', value: lit(u) * 100, unit: '%', digits: 0 },
      { label: 'Rises at about', value: clock(u) },
      { label: "Earth's shadow on the Moon", value: shadow(u, c) },
    ];
  },
  steps: [
    { at: 0, title: 'Half is lit', text: 'The Sun lights one half of the Moon, always. At new Moon that half points away from us, so we see almost nothing.', focus: ['moon', 'ray1'], ...WIDE },
    { at: MONTH / 8, title: 'A thin crescent', text: 'From Earth, only a sliver of the lit half shows. The orange ring marks the edge of the side facing us. Press Next to go back out to space.', focus: ['edge'], eye: spot(45, TILT).map((v) => (v * 11) / D), to: spot(45, TILT) },
    { at: MONTH / 4, title: 'First quarter', text: 'We look at the Moon side-on to the sunlight. Half of the face we see is lit, half is dark.', focus: ['moon', 'edge'], ...WIDE },
    { at: MONTH / 2, title: 'Full Moon', text: "Now the lit half faces us. The Moon usually passes above or below Earth's shadow: try the flat orbit to see an eclipse.", focus: ['moon', 'earth'], ...WIDE },
    { at: (3 * MONTH) / 4, title: 'Third quarter', text: 'Side-on again, with the other half of the face lit. The phases come from our changing view, not from any shadow.', focus: ['moon', 'edge'], ...WIDE },
  ],
  rules: {
    'the Moon is towards the Sun when new and away from it when full': ({ poseAt }) => (poseAt(0).moon.matrix[12] > 0.9 * D && poseAt(MONTH / 2).moon.matrix[12] < -0.9 * D) || 'wrong way round',
    'the same side of the Moon always faces Earth': ({ poseAt, cycle }) => cycle.every((u) => { const m = poseAt(u).moon.matrix; return (m[0] * m[12] + m[1] * m[13] + m[2] * m[14]) / D > 0.999; }) || 'the near side turned away',
    'the lit share on screen matches what the 3D Moon shows Earth': ({ poseAt }) => {
      for (let u = 0; u < MONTH; u += 1.3) { // count points of the visible disc that the Sun (+x) reaches
        const m = poseAt(u, { tilt: 'flat' }).moon.matrix; let all = 0, sun = 0;
        for (let a = -0.99; a < 1; a += 0.02) for (let b = -0.99; b < 1; b += 0.02) { if (a * a + b * b >= 1) continue; const l = onMoon(a, b); all++; if (m[0] * l[0] + m[4] * l[1] + m[8] * l[2] > 0) sun++; }
        if (Math.abs(sun / all - lit(u)) > 0.015) return `on day ${u.toFixed(1)} the ball shows ${(sun / all).toFixed(2)}, the number says ${lit(u).toFixed(2)}`;
      } return true;
    },
    "with the tilted orbit Earth's shadow never touches the Moon": ({ cycle }) => cycle.every((u) => shadow(u, { tilt: 'tilted' }) === 'none') || 'it does',
    'with a flat orbit the full Moon is eclipsed': () => shadow(MONTH / 2, { tilt: 'flat' }) === 'total eclipse' || 'no eclipse',
  },
  facts: [
    { claim: 'The Sun always lights half of the Moon; how much of that half we see changes as the Moon orbits.', source: 'https://science.nasa.gov/moon/moon-phases/', name: 'NASA, Moon Phases' },
    { claim: 'The cycle of phases repeats every 29.5 days.', source: 'https://science.nasa.gov/moon/moon-phases/', name: 'NASA, Moon Phases' },
    { claim: 'A full Moon rises around sunset, a first quarter Moon around midday, a third quarter Moon around the middle of the night.', source: 'https://science.nasa.gov/moon/moon-phases/', name: 'NASA, Moon Phases' },
    { claim: "The Moon's orbit is tilted about 5 degrees to Earth's orbit round the Sun, and lunar eclipses happen at full Moon.", source: 'https://science.nasa.gov/moon/eclipses/', name: 'NASA, Eclipses' },
    { claim: 'The share of the face that is lit is (1 − cos angle) / 2, where the angle is Sun–Earth–Moon.', derived: 'geometry of a half-lit ball seen from far away; the check counts it on the 3D Moon' },
    { claim: 'Rise times are round figures.', assumed: 'sunrise at 6 am and an even drift through the day; real times vary with place and date' },
  ],
  simplified: [
    'Not to scale. The real Moon is about 384,400 km away, roughly 30 Earth widths, and the Sun is far further still.',
    "The orbit's tilt is drawn as 22° instead of 5°, because with everything squeezed together a 5° tilt would not clear Earth's shadow. The percentage lit ignores the tilt.",
    'The tilt is held in one direction. In reality it lines up with the Sun about twice a year, which is when eclipses can happen.',
    'The orbit is a circle run at a steady speed, Earth does not spin or move round the Sun, and its land is not a map.',
    'The picture seen from Earth is for the northern half of the world. South of the equator it looks turned over.',
  ],
};
