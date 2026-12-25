// parts.mjs: anatomical shapes for "How your stomach works" (lengths in mm, z up).
// Anatomical right is -x (viewer's left, where the liver sits); the stomach's fundus and greater curve bulge to +x (anatomical left).
import { RAD, organ, blob, deform, box, cyl, ball, lathe, tube, plate, rect, circle, join, move, spin } from '../../skills/zoomin/kit/index.mjs';

export const STOMACH_PATH = [
  [-10, 4, 248],   // cardia (below diaphragm)
  [24, 2, 236],    // fundus dome (anatomical left)
  [52, -1, 198],   // upper body / greater curve
  [50, -3, 154],   // mid body (corpus)
  [30, -4, 118],   // angular notch
  [0, -3, 108],    // pyloric antrum (grinding mill)
  [-22, -1, 113],  // pyloric canal
  [-38, 0, 117],   // pyloric exit
];
export const LUMEN_R = [11.5, 25, 31, 29, 24, 18.5, 13, 10];

// Periodic peristaltic wave (period = 20 s -> 3 waves a minute): summing k in [-1, 0, 1] makes u = 0 and u = 20 identical.
export function waveAt(t, u, meal = 1) {
  const p = (u % 20) / 20, depth = meal ? 0.36 : 0.14;
  let pinch = 0, swell = 0;
  for (const k of [-1, 0, 1]) {
    const c = 0.22 + (p + k) * 0.72, env = c > 0.14 && c < 0.96 ? Math.sin(((c - 0.14) / 0.82) * Math.PI) ** 2 : 0;
    if (!env) continue;
    pinch += env * Math.exp(-(((t - c) / 0.085) ** 2));
    swell += env * Math.exp(-(((t - (c + 0.09)) / 0.09) ** 2));
  }
  const fill = meal ? 1 + 0.1 * Math.sin(Math.min(1, t * 1.2) * Math.PI) : 0.86;
  return fill * (1 - depth * pinch + (meal ? 0.1 : 0.03) * swell);
}

export function stomachLayer(u, meal, grow, wall, open, folds = 0) {
  const foldAmp = folds ? (meal ? 0.035 : 0.065) : 0;
  return organ(STOMACH_PATH, LUMEN_R.map((r) => r + grow), {
    wall,
    open,
    face: [0.08, -1, 0],
    steps: 64,
    seg: 36,
    squeeze: (t, a) => {
      const r0 = radiusAt(t), lumen = r0 * waveAt(t, u, meal) * (1 + foldAmp * Math.cos(a * 7 * RAD));
      return (lumen + grow) / (r0 + grow);
    },
  });
}

// Centerline helper matching organ's Catmull-Rom spline so chyme stays strictly inside the moving lumen.
const catmull = (list, t) => {
  const x = t * (list.length - 1), i = Math.min(list.length - 2, Math.floor(x)), u = x - i;
  const g = (k) => list[Math.max(0, Math.min(list.length - 1, k))];
  const h = (a, b, c, d) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3);
  const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
  return Array.isArray(b) ? b.map((_, k) => h(a[k], b[k], c[k], d[k])) : h(a, b, c, d);
};
export const centerAt = (t) => catmull(STOMACH_PATH, Math.min(1, Math.max(0, t)));
export const radiusAt = (t) => catmull(LUMEN_R, Math.min(1, Math.max(0, t)));

// ---------- Scale 1: display stand & upper body context ----------
export const plinth = box(470, 236, 14, { round: 16, bevel: 2.2, z: -24 });
export const torsoPost = cyl(26, 12, { bore: 18, z: -10.5, bevel: 1 });
export const zoomPost = move(cyl(7.5, 90, { z: -10.5, bevel: 0.8 }), [195, 8, 0]);
export const wallTray = move(box(76, 62, 5, { round: 6, bevel: 1, z: 79 }), [195, 4, 0]);

export const torso = deform(
  organ([[-16, 6, 1], [-16, 5, 95], [-16, 3, 195], [-16, 2, 295], [-16, 2, 356]], [116, 112, 126, 134, 116], {
    wall: 3.5, open: 156, face: [0, -1, 0], steps: 44, seg: 40,
  }),
  ([x, y, z]) => [(x + 16) * 1.25 - 16, y * 0.85, z],
);

const ribPair = (z0, rx, ry, drop) => {
  const side = (s) => tube(Array.from({ length: 14 }, (_, i) => {
    const a = (15 + (125 * i) / 13) * RAD;
    return [-16 + s * rx * Math.sin(a), ry * Math.cos(a) + 6, z0 - drop * (1 - Math.cos(a * 0.7))];
  }), 3.6, { seg: 14 });
  return join(side(-1), side(1));
};
export const ribArch = join(ribPair(294, 148, 92, 20), ribPair(260, 144, 90, 22), ribPair(226, 138, 88, 24));

export const diaphragm = deform(
  plate(circle(110, 48), 4.5, { z: 282, bevel: 1.4, holes: [circle(21, 28, [8, 6])] }),
  ([x, y, z]) => [x * 1.18 - 16, y * 0.76 + 4, z + 18 * Math.max(0, 1 - (x * x + y * y) / (110 * 110))],
);

export const liver = join(
  move(
    deform(blob(38, { bumps: 0.04, seed: 11, stretch: [1.22, 0.84, 0.76], seg: 40 }), ([x, y, z]) => [x - z * 0.25, y, z - Math.max(0, x) * 0.22]),
    [-90, 12, 232],
  ),
  move(
    deform(blob(22, { bumps: 0.04, seed: 15, stretch: [1.35, 0.72, 0.55], seg: 32 }), ([x, y, z]) => [x, y, z - x * 0.18]),
    [-46, 8, 244],
  ),
);
export const gallbladder = move(
  deform(blob(7.5, { bumps: 0.03, seed: 19, stretch: [0.85, 1.35, 0.9], seg: 24 }), ([x, y, z]) => [x, y, z]),
  [-74, 2, 198],
);

export const esophagus = organ([[-12, 5, 348], [-11, 5, 304], [-10.5, 4.5, 272], [-10, 4, 248]], [10.5, 10.5, 11, 12], {
  wall: 2.8, open: 120, face: [0, -1, 0], steps: 26, seg: 28,
});

export const DUO_PATH = [[-42, 0.5, 118], [-64, 4, 118], [-78, 8, 96], [-74, 10, 66], [-56, 10, 48]];
export const duodenum = organ(DUO_PATH, [14.5, 15, 15, 14.5, 14], {
  wall: 2.8, open: 124, face: [0, -1, 0], steps: 30, seg: 28,
});
export const duoAt = (t) => catmull(DUO_PATH, Math.min(1, Math.max(0, t)));

export const pylorusShape = (squeeze = 1) => organ([[-33, -0.4, 115.8], [-38, 0, 117], [-43, 0.5, 118]], [17, 20.5, 17], {
  wall: 7.2 * (2 - squeeze * 0.85), open: 132, face: [0.08, -1, 0], steps: 14, seg: 32,
});

// Vessels & vagus nerve running cleanly behind the stomach (+y) from diaphragm/celiac trunk
export const artery = tube([[-22, 54, 284], [-20, 54, 225], [-10, 52, 184], [14, 52, 168], [44, 50, 152]], 2.8, { bendR: 16, seg: 14 });
export const vein = tube([[-32, 60, 284], [-28, 60, 220], [-16, 58, 178], [10, 58, 160], [40, 56, 144]], 3.2, { bendR: 16, seg: 14 });
export const vagus = tube([[-3, 19, 346], [-3, 19, 318], [-3, 19.5, 296], [-4, 20, 279]], 1.8, { bendR: 10, seg: 12 });

// Brass callout ring & leader linking the stomach wall to the 60x enlarged specimen block
export const calloutFrame = join(
  move(spin(cyl(7.5, 2.2, { bore: 5.2, bevel: 0.4, seg: 32 }), 'x', 90), [88, -24, 154]),
  tube([[94, -24, 154], [130, -20, 130], [159, -6, 82]], 1.3, { bendR: 14, seg: 12 }),
);

// ---------- Scale 3 & 4: 60x Enlarged Four-Layer Wall & One Cut-Open Gastric Gland ----------
// Centered at [195, 4], stacked from z = 84 (serosa) up to z = 178 (mucus gel coat). Front (-y) shows a cut-open gastric pit & gland.
export const wallSerosa = move(box(68, 52, 4.4, { round: 4, bevel: 0.7, z: 84.2 }), [195, 4, 0]);
export const wallMuscleLong = move(box(64, 49, 7.2, { round: 3, bevel: 0.8, z: 88.8 }), [197, 5, 0]);
export const wallMuscleCirc = move(box(60, 46, 7.6, { round: 3, bevel: 0.8, z: 96.2 }), [199, 6, 0]);
export const wallMuscleObl = move(box(56, 43, 7.6, { round: 3, bevel: 0.8, z: 104.0 }), [201, 7, 0]);
export const wallSubmucosa = move(box(56, 43, 11.2, { round: 3, bevel: 0.9, z: 111.8 }), [201, 7, 0]);

export const subArtery = tube([[176, -15.4, 119.2], [198, -15.4, 118.6], [224, -15.4, 119.2]], 1.4, { bendR: 8, seg: 12 });
export const subVein = tube([[176, -15.4, 114.4], [202, -15.4, 115.0], [224, -15.4, 114.4]], 1.6, { bendR: 8, seg: 12 });
export const subNerve = tube([[177, -15.3, 121.4], [199, -15.3, 120.4], [223, -15.3, 121.2]], 1.0, { bendR: 8, seg: 10 });

// Mucosa block split on the front face around x = 201, y = -9 to frame the cut-open gastric gland channel
const rugaBlock = (dx) => deform(
  move(box(20.5, 41, 44, { round: 3, bevel: 1.2, z: 123.2 }), [201 + dx, 7.5, 0]),
  ([x, y, z]) => [x, y, z > 162 ? z + 3.2 * Math.cos(((x - 201) / 7) * Math.PI) : z],
);
const backMucosa = move(box(15.5, 25, 44, { round: 2, bevel: 1, z: 123.2 }), [201, 15.5, 0]);
export const wallMucosa = join(rugaBlock(-17.5), rugaBlock(17.5), backMucosa);

// Translucent bicarbonate-rich mucus gel coat on top of the mucosa, with a pit opening at [201, -8]
export const mucusShield = join(
  move(box(21, 41, 3.4, { round: 3, bevel: 0.8, z: 170.8 }), [183.5, 7.5, 0]),
  move(box(21, 41, 3.4, { round: 3, bevel: 0.8, z: 170.8 }), [218.5, 7.5, 0]),
  move(box(15, 25, 3.4, { round: 2, bevel: 0.8, z: 170.8 }), [201, 15.5, 0]),
);

// Half-open tubular gastric gland at [201, -8], open towards -y (from: 0, to: 180 leaves +y back half!)
export const glandWall = move(
  lathe([[5.4, 124.5], [6.6, 126], [6.6, 165], [8.4, 170], [4.8, 170], [4.2, 164], [4.2, 127], [0, 126.5]], { loop: true, from: 0, to: 180, bevel: 0.3, seg: 40 }),
  [201, -8, 0],
);

const cellRow = (zs, r, radCell, stretch) => join(
  ...zs.flatMap((z, ri) => [28, 90, 152].map((deg, ci) => move(
    blob(radCell, { bumps: 0.09, seed: ri * 5 + ci + 2, stretch, seg: 20 }),
    [201 + r * Math.cos(deg * RAD), -8 + r * Math.sin(deg * RAD), z],
  ))),
);
export const mucousCells = cellRow([160, 166], 4.6, 2.1, [1, 0.9, 1.15]);
export const parietalCells = cellRow([145, 152.5], 4.9, 2.6, [1.1, 1, 1.05]);
export const chiefCells = cellRow([131.5, 138], 4.5, 2.2, [1, 0.95, 1]);
export const gCells = join(
  move(blob(2.2, { bumps: 0.08, seed: 31, seg: 18 }), [198.2, -5.8, 127.6]),
  move(blob(2.2, { bumps: 0.08, seed: 32, seg: 18 }), [203.8, -5.8, 127.6]),
);

export const chymeDrop = blob(2.9, { bumps: 0.14, seed: 6, seg: 14 });
export const acidBead = ball(1.3, { seg: 12, rings: 8 });
