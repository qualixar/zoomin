// How a heart valve (the mitral valve) stops blood flowing backward.
// Units in mm, z points up. Based on typical adult left-heart dimensions and pressures.
import {
  organ, tube, cyl, plate, rect, ball, join, move, spin, deform, smooth, mix,
} from '../../skills/zoomin/kit/index.mjs';

// Anatomical dimensions (mm, typical adult mitral apparatus)
const ANNULUS_R = 15.4;      // inner radius of mitral annulus (~30 mm diameter)
const ATRIUM_TOP = 46;
const VENTRICLE_BOT = -76;

// Cardiac cycle u in [0, 100] %:
//   0..52  Diastole (filling): LA pressure > LV pressure, valve open
//  52..88  Systole (pumping): LV pressure surges to 120 mmHg, valve snaps shut
//  88..100 Relaxation: LV pressure drops back below LA pressure
function lvPressure(u) {
  // Smooth, periodic pressure curve (mmHg): 5 mmHg in diastole, 120 mmHg peak in systole
  const rise = smooth(50, 64, u);
  const fall = 1 - smooth(82, 95, u);
  const systole = rise * fall;
  const peakShape = Math.sin(Math.PI * Math.max(0, Math.min(1, (u - 50) / 45)));
  return 5 + 115 * systole * (0.65 + 0.35 * peakShape);
}

function laPressure(u) {
  // Typical left atrial pressure: 8 to 12 mmHg (slight 'a' wave late diastole, 'v' wave late systole)
  const aWave = 3.5 * Math.exp(-(((u - 45) / 7) ** 2));
  const vWave = 2.5 * Math.exp(-(((u - 82) / 8) ** 2));
  return 8.5 + aWave + vWave;
}

// 0 = relaxed (diastole), 1 = fully contracted (systole)
function squeezeAmt(u) {
  return smooth(52, 68, u) * (1 - smooth(84, 96, u));
}

// 0 = closed, 1 = wide open (driven purely by pressure gradient P_la vs P_lv)
function valveOpen(u) {
  const dp = laPressure(u) - lvPressure(u); // positive when atrium pushes valve open
  return smooth(-4, 2.5, dp);
}

// Prolapse fraction when cords are torn (0 when healthy, up to 1 during systole when torn)
function prolapseAmt(u, c) {
  if (!c?.cords) return 0;
  const dpUp = lvPressure(u) - laPressure(u);
  return smooth(15, 90, dpUp);
}

// Leaflet angles (degrees below horizontal: positive = hanging down into ventricle, negative = flipped into atrium)
// Anterior leaflet hinges at x = -12.4, z = -3.0 (length 15.0 mm)
// Posterior leaflet hinges at x = +12.4, z = -3.0 (length 11.1 mm)
const HINGE_X = 12.4;
const HINGE_Z = -3.0;
const L_ANT = 14.9;
const L_POS = 11.0;

function anteriorAngle(u, c) {
  const open = valveOpen(u);
  const prolapse = prolapseAmt(u, c);
  // Closed healthy: +18 deg below horizontal; wide open: +64 deg; torn prolapse: -36 deg (flips into atrium)
  return mix(18, 64, open) - 54 * prolapse;
}

function posteriorAngle(u) {
  const open = valveOpen(u);
  // Closed: +22 deg below horizontal; wide open: +66 deg
  return mix(22, 66, open);
}

// World position of a point at distance `dist` along a leaflet from its hinge
function antPoint(dist, angDeg, yOff = 0) {
  const r = (angDeg * Math.PI) / 180;
  return [-HINGE_X + dist * Math.cos(r), yOff, HINGE_Z - dist * Math.sin(r)];
}

function posPoint(dist, angDeg, yOff = 0) {
  const r = (angDeg * Math.PI) / 180;
  return [HINGE_X - dist * Math.cos(r), yOff, HINGE_Z - dist * Math.sin(r)];
}

// Build a smooth, slightly cupped organic leaflet extending from x=0 to x=len along +x (or -x for posterior)
function makeLeaflet(len, halfWidth, dir) {
  const w = halfWidth;
  const pts = [];
  const N = 16;
  // Narrower hinge edge at x = 0 so corners stay well inside the circular annulus bore
  pts.push([0, -w * 0.56]);
  for (let i = 0; i <= N; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / N;
    const x = dir * len * (0.28 + 0.72 * Math.cos(a));
    const y = w * Math.sin(a) * (0.78 + 0.22 * Math.cos(a));
    pts.push([x, y]);
  }
  pts.push([0, w * 0.56]);
  const raw = plate(pts, 1.4, { z: -0.7, bevel: 0.4 });
  // Slight natural billow/cupping along length and width
  return deform(raw, ([x, y, z]) => {
    const t = Math.abs(x) / len;
    const cup = -1.1 * Math.sin(Math.PI * Math.min(1, t)) * (1 - 0.35 * (y / w) ** 2);
    return [x, y, z + cup];
  });
}

const ANT_LEAFLET_SHAPE = makeLeaflet(L_ANT, 9.2, 1);
const POS_LEAFLET_SHAPE = makeLeaflet(L_POS, 8.6, -1);

// Left ventricle cutaway chamber (z = -74 to z = -2); organ radii are outer radii (inner = r - wall)
const LV_PATH = [
  [0, 0, -74],
  [0, 1, -60],
  [0, 1.5, -42],
  [0, 1, -22],
  [0, 0, -2.2],
];
const LV_RADII = [13.5, 25.5, 31.0, 29.0, 21.4];

function makeVentricle(u) {
  const sq = squeezeAmt(u);
  return organ(LV_PATH, LV_RADII, {
    wall: 6.0,
    open: 150,
    face: [0, -1, 0],
    steps: 44,
    seg: 36,
    squeeze: (t) => {
      // Top ring near annulus stays anchored; mid/lower wall contracts inward during systole
      const mid = Math.sin(Math.PI * Math.min(1, t * 1.05));
      return 1 - 0.14 * sq * mid;
    },
  });
}

// Left atrium cutaway chamber (z = 2.2 to z = 46)
const LA_PATH = [
  [0, 0, 2.2],
  [0, 0.5, 14],
  [0, 1.0, 28],
  [0, 0.5, 40],
  [0, 0, 46],
];
const LA_RADII = [19.4, 24.5, 25.0, 20.5, 12.5];

function makeAtrium(u) {
  // Subtle atrial kick right before valve closes (u ~ 42..50)
  const kick = Math.exp(-(((u - 45) / 6) ** 2));
  return organ(LA_PATH, LA_RADII, {
    wall: 3.4,
    open: 150,
    face: [0, -1, 0],
    steps: 32,
    seg: 36,
    squeeze: (t) => 1 - 0.06 * kick * Math.sin(Math.PI * t),
  });
}

// Fibrous mitral annulus (cutaway ring between atrium and ventricle at z = -2.2..+2.2)
const ANNULUS_SHAPE = cyl(21.4, 4.4, {
  bore: ANNULUS_R,
  z: -2.2,
  from: -15,
  to: 195,
  seg: 64,
  bevel: 0.6,
});

// Papillary muscles rising cleanly inside the lower left-ventricle cavity
function papTip(side, u) {
  // side: -1 for anterior (left), +1 for posterior (right)
  const sq = squeezeAmt(u);
  const x = side * (12.8 - 2.0 * sq);
  const y = 6.2 - 0.8 * sq;
  const z = -34.0 + 1.2 * sq;
  return [x, y, z];
}

function makePapillary(side, u) {
  const tip = papTip(side, u);
  const baseX = side * (13.6 - 2.0 * squeezeAmt(u));
  const path = [
    [baseX, 7.2, -57],
    [mix(baseX, tip[0], 0.5), 6.7, -45],
    tip,
  ];
  return organ(path, [3.2, 2.6, 1.7], { steps: 18, seg: 20 });
}

// Chordae tendineae: 3 fibrous cords fanning from a papillary muscle tip to its leaflet's underside
function makeCords(side, u, c) {
  const tip = papTip(side, u);
  const ang = side < 0 ? anteriorAngle(u, c) : posteriorAngle(u);
  const len = side < 0 ? L_ANT : L_POS;
  const ptFn = side < 0 ? antPoint : posPoint;

  // If anterior cords are torn in prolapse mode, show short snapped stubs on the papillary muscle
  if (side < 0 && c?.cords) {
    const stub1 = tube([
      [tip[0] - 0.4, tip[1], tip[2] + 1.2],
      [tip[0] - 1.5, tip[1] - 1.8, tip[2] + 6.0],
    ], 0.52);
    const stub2 = tube([
      [tip[0] + 0.4, tip[1], tip[2] + 1.2],
      [tip[0] + 1.2, tip[1] - 2.2, tip[2] + 5.2],
    ], 0.52);
    return join(stub1, stub2);
  }

  // Three cords fanning to three points near the leaflet underside (offset along downward normal for clean clearance)
  const r = (ang * Math.PI) / 180;
  // Downward-normal of the rotated leaflet (points into the ventricle, away from leaflet face)
  const nx = side * Math.sin(r);
  const nz = -Math.cos(r);

  const targets = [
    { d: len * 0.84, y: -3.2 },
    { d: len * 0.90, y: 0.4 },
    { d: len * 0.74, y: 3.4 },
  ];
  const open = valveOpen(u);
  const cords = targets.map(({ d, y }) => {
    const end = ptFn(d, ang, y);
    const p0 = [tip[0], tip[1] - 0.15, tip[2] + 0.55];
    const p2 = [end[0] + nx * 1.55, end[1], end[2] + nz * 1.55];
    // Slight natural bow when relaxed (diastole), dead-straight & taut under systolic load
    const mid = mix(p0, p2, 0.5);
    mid[0] += side * 1.5 * open;
    mid[1] -= 0.9 * open;
    return tube([p0, mid, p2], 0.48);
  });
  return join(cords[0], cords[1], cords[2]);
}

// Deterministic blood-cell swarm driven by the same pressure/valve state (independent hash per axis)
const BLOOD_COUNT = 82;
function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}
const SEEDS = Array.from({ length: BLOOD_COUNT }, (_, i) => ({
  phase: hash01(i * 3 + 1),
  ang: hash01(i * 3 + 2) * Math.PI * 2,
  rad: Math.sqrt(hash01(i * 3 + 3)),
}));

function bloodPoints(u, c) {
  const open = valveOpen(u);
  const sq = squeezeAmt(u);
  const prolapse = prolapseAmt(u, c);
  const pts = [];

  for (let i = 0; i < BLOOD_COUNT; i++) {
    const s = SEEDS[i];
    const isAtrialGroup = i < 28;
    const isJetGroup = i >= 28 && i < 44;

    if (isAtrialGroup) {
      // Blood arriving in left atrium and streaming down through the open valve during diastole
      const flow = (s.phase + (u / 100) * 1.4) % 1;
      if (open > 0.25) {
        // Pouring from atrium (z = +38) down through valve (z = 0) into ventricle (z = -46)
        const z = mix(38, -46, flow);
        // Narrow through the valve orifice around z = -4
        const pinch = 1 - 0.52 * Math.exp(-(((z + 4) / 14) ** 2));
        const rMax = 11.5 * pinch * (0.45 + 0.55 * open);
        const x = rMax * s.rad * Math.cos(s.ang);
        const y = rMax * s.rad * Math.sin(s.ang) + 2;
        pts.push([x, y, z, 1.45]);
      } else {
        // Valve shut: atrial blood pools calmly above the closed leaflets (z = +10 to +38)
        const z = mix(11, 38, (s.phase + (u / 100) * 0.3) % 1);
        const rMax = 12.5;
        const x = rMax * s.rad * Math.cos(s.ang);
        const y = rMax * s.rad * Math.sin(s.ang) + 1.5;
        pts.push([x, y, z, 1.4]);
      }
    } else if (isJetGroup) {
      // Blood right under the valve: pushed upward against closed leaflets in systole.
      // If cords are intact, it stops cleanly under the leaflets (z <= -9).
      // If cords are torn (prolapse), a regurgitant jet leaks back up into the atrium!
      if (prolapse > 0.25) {
        const leak = (s.phase + (u / 100) * 3.0) % 1;
        const z = mix(-26, 32, leak);
        const x = mix(-2, -4, leak) + 4.2 * s.rad * Math.cos(s.ang);
        const y = 1.5 + 4.2 * s.rad * Math.sin(s.ang);
        pts.push([x, y, z, 1.55]);
      } else {
        // Stopped cleanly beneath the closed leaflets during systole, swirling down in diastole
        const swirl = (s.phase + (u / 100) * 0.8) % 1;
        const topZ = mix(-11, -18, open);
        const z = mix(-44, topZ, swirl);
        const rMax = (10.5 - 2.0 * sq);
        const x = rMax * s.rad * Math.cos(s.ang);
        const y = rMax * s.rad * Math.sin(s.ang) + 2;
        pts.push([x, y, z, 1.45]);
      }
    } else {
      // Ventricular chamber pool: expands during filling, compresses & pushes up during systole
      const bob = Math.sin(((u / 100) * 2 * Math.PI) + s.phase * Math.PI * 2);
      const z = mix(-62, -20, s.phase) + 5.5 * sq + 1.8 * bob;
      const rMax = (13.0 - 2.8 * sq) * (0.55 + 0.45 * smooth(-66, -34, z));
      const x = rMax * s.rad * Math.cos(s.ang);
      const y = rMax * s.rad * Math.sin(s.ang) + 1.5;
      pts.push([x, y, z, 1.45]);
    }
  }
  return pts;
}

// Stand under the apex of the left ventricle
const BASE_SHAPE = join(
  plate(rect(76, 56, 10), 5, { z: -87, bevel: 1.2 }),
  cyl(17, 10, { z: -82.5, bore: 9.5, bevel: 1.0 }),
);

export default {
  title: 'Mitral heart valve',
  question: 'How does a heart valve stop blood flowing backward?',
  mood: 'paper',
  look: { eye: [0.32, -1.55, 0.22], accent: '#c92a2a', fill: 0.78 },
  input: { name: 'Heartbeat', unit: '%', range: [0, 100], start: 70, seconds: 6 },
  controls: [
    {
      id: 'cords',
      label: 'Heart strings',
      options: [
        { label: 'Healthy (cords intact)', value: 0 },
        { label: 'Torn cords (prolapse)', value: 1 },
      ],
      value: 0,
    },
  ],
  parts: [
    {
      id: 'base',
      name: 'Stand',
      base: true,
      material: 'white',
      shape: BASE_SHAPE,
    },
    {
      id: 'ventricle',
      name: 'Left ventricle',
      note: 'Thick muscular pumping chamber. Squeezes up to 120 mmHg to push blood to the body.',
      material: 'muscle',
      cutMaterial: 'cutface',
      joined: ['base', 'annulus'],
      shape: makeVentricle(0),
      explode: [0, 34, -18],
    },
    {
      id: 'atrium',
      name: 'Left atrium',
      note: 'Upper receiving chamber. Holds oxygen-rich blood from the lungs at low pressure (~8 mmHg).',
      material: 'flesh',
      cutMaterial: 'cutface',
      joined: ['annulus'],
      shape: makeAtrium(0),
      explode: [0, 22, 32],
    },
    {
      id: 'annulus',
      name: 'Valve ring (fibrous annulus)',
      note: 'Tough collagen ring (~29 mm across) that anchors both leaflets between the chambers.',
      material: 'bone',
      cutMaterial: 'bone',
      joined: ['ventricle', 'atrium'],
      shape: ANNULUS_SHAPE,
      explode: [0, 18, 8],
    },
    {
      id: 'anterior',
      name: 'Anterior leaflet',
      note: 'Longer valve flap (~20 mm). Swings open into the ventricle, then seals against the posterior leaflet.',
      material: 'lining',
      floating: 'hinged to the valve ring by flexible tissue',
      shape: ANT_LEAFLET_SHAPE,
      at: [-HINGE_X, 0, HINGE_Z],
      rot: [0, anteriorAngle(0, { cords: 0 }), 0],
      explode: [-24, -14, 6],
    },
    {
      id: 'posterior',
      name: 'Posterior leaflet',
      note: 'Shorter valve flap (~12 mm). Meets the anterior leaflet like a pair of saloon doors that only swing one way.',
      material: 'lining',
      floating: 'hinged to the valve ring by flexible tissue',
      shape: POS_LEAFLET_SHAPE,
      at: [HINGE_X, 0, HINGE_Z],
      rot: [0, -posteriorAngle(0), 0],
      explode: [24, -14, 6],
    },
    {
      id: 'pap_ant',
      name: 'Anterior papillary muscle',
      note: 'Muscular pillar on the ventricle wall that anchors the anterior heart strings.',
      material: 'muscle',
      floating: 'grows directly out of the inner ventricle wall',
      shape: makePapillary(-1, 0),
      explode: [-26, 8, -14],
    },
    {
      id: 'pap_pos',
      name: 'Posterior papillary muscle',
      note: 'Muscular pillar on the opposite wall that anchors the posterior heart strings.',
      material: 'muscle',
      floating: 'grows directly out of the inner ventricle wall',
      shape: makePapillary(1, 0),
      explode: [26, 8, -14],
    },
    {
      id: 'cords_ant',
      name: 'Anterior heart strings (chordae tendineae)',
      note: 'Strong collagen parachute cords that stop the anterior leaflet from blowing backward into the atrium.',
      material: 'cream',
      floating: 'connects the anterior papillary muscle to the anterior leaflet',
      shape: makeCords(-1, 0, { cords: 0 }),
      explode: [-18, -10, -4],
    },
    {
      id: 'cords_pos',
      name: 'Posterior heart strings (chordae tendineae)',
      note: 'Collagen cords holding the posterior leaflet tight against 120 mmHg systolic pressure.',
      material: 'cream',
      floating: 'connects the posterior papillary muscle to the posterior leaflet',
      shape: makeCords(1, 0, { cords: 0 }),
      explode: [18, -10, -4],
    },
    {
      id: 'blood',
      name: 'Blood flow',
      note: 'Flows downward when atrial pressure is higher; blocked at the closed leaflets when the ventricle squeezes.',
      material: 'blood',
      floating: 'liquid blood moving through the chambers',
      swarm: BLOOD_COUNT,
      shape: ball(1.0),
    },
  ],
  pose: (u, c) => ({
    ventricle: { shape: makeVentricle(u) },
    atrium: { shape: makeAtrium(u) },
    anterior: { rot: [0, anteriorAngle(u, c), 0] },
    posterior: { rot: [0, -posteriorAngle(u), 0] },
    pap_ant: { shape: makePapillary(-1, u) },
    pap_pos: { shape: makePapillary(1, u) },
    cords_ant: { shape: makeCords(-1, u, c) },
    cords_pos: { shape: makeCords(1, u, c) },
    blood: { points: bloodPoints(u, c) },
  }),
  readouts: (u, c) => {
    const pLV = lvPressure(u);
    const pLA = laPressure(u);
    const open = valveOpen(u);
    const leaking = prolapseAmt(u, c) > 0.25;
    return [
      { label: 'Ventricle pressure', value: pLV, unit: ' mmHg', digits: 0 },
      { label: 'Atrium pressure', value: pLA, unit: ' mmHg', digits: 0 },
      {
        label: 'Valve state',
        value: leaking ? 'Leaking (prolapse)' : open > 0.35 ? 'Open — filling' : 'Shut — sealed',
      },
    ];
  },
  steps: [
    {
      at: 26,
      title: 'Filling (diastole)',
      text: 'When the lower chamber relaxes, blood pressure in the upper atrium is slightly higher. That gentle push swings both flaps down so blood pours in.',
      focus: ['atrium', 'anterior', 'posterior', 'blood'],
    },
    {
      at: 68,
      title: 'Pressure slams it shut',
      text: 'Now the thick ventricle squeezes to 120 mmHg — more than ten times the pressure above. Blood surges upward and forces the two leaflets tightly together.',
      focus: ['anterior', 'posterior', 'annulus'],
      eye: [14, -96, 6],
      to: [0, 0, -6],
    },
    {
      at: 74,
      title: 'The parachute cords',
      text: 'Without restraint, 120 mmHg would blow the thin flaps inside-out like an umbrella in a gale. Tough collagen cords anchored to papillary muscles pull taut and lock the seal.',
      focus: ['cords_ant', 'cords_pos', 'pap_ant', 'pap_pos'],
      eye: [20, -116, -24],
      to: [0, 2, -28],
    },
    {
      at: 72,
      title: 'Switch to torn cords',
      text: 'Try the "Torn cords" toggle above. Without the anterior cords, ventricular pressure flips the leaflet backward into the atrium and blood leaks the wrong way.',
      focus: ['anterior', 'cords_ant', 'blood'],
    },
  ],
  rules: {
    'valve opens only when atrial pressure exceeds ventricular pressure': ({ cycle }) =>
      cycle.every((u) => {
        const dp = laPressure(u) - lvPressure(u);
        return dp < -5 ? valveOpen(u) < 0.05 : true;
      }) || 'valve stayed open under high systolic pressure',
    'healthy leaflets never flip upward above the valve ring': ({ cycle }) =>
      cycle.every((u) => anteriorAngle(u, { cords: 0 }) >= 15 && posteriorAngle(u) >= 15) ||
      'a healthy leaflet inverted into the atrium',
    'anterior and posterior leaflets do not collide at closure': ({ cycle }) =>
      cycle.every((u) => {
        const aTip = antPoint(L_ANT, anteriorAngle(u, { cords: 0 }));
        const pTip = posPoint(L_POS, posteriorAngle(u));
        return pTip[0] - aTip[0] > 0.3;
      }) || 'leaflets overlapped at closure',
  },
  facts: [
    {
      claim: 'The mitral valve sits between the left atrium and left ventricle and has two leaflets: a longer anterior leaflet (~20–25 mm) and a shorter posterior leaflet (~10–15 mm), attached to a ~28–30 mm fibrous annulus.',
      source: 'https://en.wikipedia.org/wiki/Mitral_valve',
      name: 'Wikipedia, Mitral valve',
    },
    {
      claim: 'Left ventricular pressure rises to about 120 mmHg during systole while left atrial pressure stays around 8–12 mmHg, passively forcing the mitral valve shut.',
      source: 'https://en.wikipedia.org/wiki/Cardiac_cycle',
      name: 'Wikipedia, Cardiac cycle',
    },
    {
      claim: 'Chordae tendineae anchored to papillary muscles prevent the mitral leaflets from inverting (prolapsing) into the left atrium during ventricular contraction.',
      source: 'https://en.wikipedia.org/wiki/Chordae_tendineae',
      name: 'Wikipedia, Chordae tendineae',
    },
  ],
  simplified: [
    'Only the left atrium, left ventricle and mitral valve are shown; the aortic outflow valve and right side of the heart are left out.',
    'The heartbeat is slowed to 6 seconds per beat (real resting heart rate is ~0.8 seconds per beat) so each phase is easy to follow.',
    'Real chordae tendineae branch into dozens of fine strings; three representative cords per side are shown for clarity.',
  ],
};
