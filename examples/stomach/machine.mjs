// How your stomach works: whole upper body -> churning stomach -> four-layer wall -> one gastric gland -> back out.
import { clamp, smooth } from '../../skills/zoomin/kit/index.mjs';
import * as P from './parts.mjs';

const CHYME_N = 84, GLAND_N = 36;
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// Pyloric valve cracks open briefly as each 20-second peristaltic wave arrives at the antrum (u ~ 14..18 s).
export const pylorusOpen = (u, meal = 1) => (meal ? 0.18 + 0.82 * smooth(13.2, 15.6, u % 20) * (1 - smooth(16.8, 18.8, u % 20)) : 0.15);

function chymePoints(u, meal) {
  const phase = (u % 20) / 20, pts = [];
  for (let i = 0; i < CHYME_N; i++) {
    if (!meal && i > 18) { pts.push([18, 0, 125, 0.001]); continue; }
    // Last 14 droplets squirt through the pylorus into the duodenum when the wave arrives
    if (meal && i >= CHYME_N - 14) {
      const k = (i - (CHYME_N - 14)) / 14, local = (phase - 0.68 + k * 0.25 + 1) % 1;
      if (local < 0.36) {
        const s = local / 0.36, c = P.duoAt(s), ang = (i * 2.4 + phase * 6.28), rr = 4.2 * (0.3 + 0.7 * hash(i, 1));
        pts.push([c[0] + rr * Math.cos(ang) * 0.4, c[1] + rr * Math.sin(ang) * 0.4, c[2] - 2 + rr * Math.cos(ang) * 0.4, 0.75]);
      } else {
        pts.push([-34, 0, 116, 0.001]);
      }
      continue;
    }
    // Retropulsion loop inside the stomach body & antrum (t in 0.18 .. 0.90)
    const baseT = 0.2 + 0.68 * hash(i, 2), swirl = 0.08 * Math.sin(phase * 2 * Math.PI + i * 0.7);
    const t = clamp(baseT + swirl, 0.18, 0.9), c = P.centerAt(t);
    const rMax = Math.max(2, P.radiusAt(t) * P.waveAt(t, u, meal) - 6.5);
    const rr = rMax * Math.sqrt(hash(i, 3)) * 0.78, ang = hash(i, 4) * 6.283 + phase * 2 * Math.PI * (i % 2 ? 1 : -1);
    const sz = (meal ? 0.8 : 0.5) * (0.65 + 0.55 * hash(i, 5));
    pts.push([c[0] + rr * Math.cos(ang), c[1] + 2 + Math.abs(rr * Math.sin(ang)) * 0.45, c[2] - rr * 0.35, sz]);
  }
  return pts;
}

function glandPoints(u, meal) {
  const phase = (u % 20) / 20, pts = [], active = meal ? 1 : 0.4;
  for (let i = 0; i < GLAND_N; i++) {
    const prog = (phase * (meal ? 2 : 1) + i / GLAND_N) % 1;
    const z0 = i % 3 === 0 ? 133 : 146; // chief cell base (133) vs parietal mid-gland (146)
    const z = z0 + prog * (179 - z0), spread = prog > 0.82 ? (prog - 0.82) * 28 : 0;
    const a = i * 2.399 + phase * 6.283, r = (1.6 + spread) * (0.35 + 0.65 * hash(i, 8));
    const sz = active * (prog > 0.94 ? (1 - prog) / 0.06 : 1) * (0.65 + 0.45 * hash(i, 9));
    pts.push([201 + r * Math.cos(a), -8 + r * Math.sin(a) * 0.4 - 1.2, z, Math.max(0.01, sz)]);
  }
  return pts;
}

export default {
  title: 'How your stomach works',
  question: 'How does your stomach dissolve food with strong acid without digesting itself?',
  mood: 'paper',
  look: { eye: [0.22, -1.55, 0.38], accent: '#c93b2b', fill: 0.74 },
  input: { name: 'Wave cycle', unit: ' s', range: [0, 20], start: 6, seconds: 14, digits: 1 },
  controls: [
    { id: 'meal', label: 'Stomach state', options: [{ label: 'After a meal', value: 1 }, { label: 'Resting (empty)', value: 0 }], value: 1 },
  ],
  parts: [
    { id: 'plinth', name: 'Display stand', base: true, material: { base: 'white', color: '#e2e5ea' }, shape: P.plinth, at: [35, 0, 0], explode: [0, 0, -45] },
    { id: 'torsopost', name: 'Body support', material: 'steel', joined: ['plinth', 'torso'], shape: P.torsoPost, at: [-16, 4, 0], explode: [0, 0, -35] },
    { id: 'zoompost', name: 'Enlarged model stand', material: 'darksteel', joined: ['plinth', 'walltray'], shape: P.zoomPost, explode: [45, 0, -25] },
    { id: 'walltray', name: 'Enlarged wall tray (60x)', material: 'steel', joined: ['zoompost', 'wallserosa', 'callout'], shape: P.wallTray, explode: [45, 0, 0] },
    { id: 'callout', name: 'Magnification pointer (60x)', note: 'Joins a spot on the stomach wall to the 60x enlarged piece beside it', material: 'brass', joined: ['serosa', 'walltray'], shape: P.calloutFrame, explode: [25, -25, 0] },

    // Scale 1: Whole upper body
    { id: 'torso', name: 'Upper body outline', note: 'Shows where the stomach sits: high on your left, under the ribs', cover: true, material: { base: 'glass', color: '#e7d7cd', glass: 0.88, rough: 0.16 }, cutMaterial: { base: 'skin', color: '#d7beb0', rough: 0.5 }, joined: ['torsopost'], shape: P.torso, explode: [0, 90, 0] },
    { id: 'ribs', name: 'Lower rib arch', note: 'Protects the upper half of the stomach', cover: true, material: 'bone', joined: ['torso'], shape: P.ribArch, explode: [0, 75, 25] },
    { id: 'diaphragm', name: 'Diaphragm', note: 'The breathing dome above the stomach and liver', cover: true, material: { base: 'muscle', color: '#b4524a' }, cutMaterial: { base: 'muscle', color: '#a84942' }, joined: ['torso', 'esophagus', 'liver', 'artery', 'vein'], shape: P.diaphragm, explode: [0, 0, 75] },
    { id: 'liver', name: 'Liver', note: 'Sits on your right and tapers across the upper stomach', cover: true, material: { base: 'flesh', color: '#7d2f2b', rough: 0.34, coat: 0.6 }, joined: ['diaphragm', 'gallbladder'], shape: P.liver, explode: [-75, 0, 35] },
    { id: 'gallbladder', name: 'Gallbladder', note: 'Stores bile under the liver, ready to neutralise acid in the duodenum', cover: true, material: 'leaf', joined: ['liver'], shape: P.gallbladder, explode: [-75, -15, 20] },
    { id: 'esophagus', name: 'Food pipe (esophagus)', note: 'Brings swallowed food down through the diaphragm into the stomach', material: 'muscle', cutMaterial: 'lining', joined: ['diaphragm', 'serosa', 'muscleinner', 'submucosa', 'mucosa', 'vagus'], shape: P.esophagus, explode: [0, 0, 55] },
    { id: 'duodenum', name: 'Duodenum (first small gut)', note: 'Receives tiny measured squirts of liquid food from the stomach', material: 'flesh', cutMaterial: 'lining', joined: ['pylorus'], shape: P.duodenum, explode: [-55, 0, -25] },
    { id: 'artery', name: 'Gastric artery', note: 'Brings oxygen-rich blood to fuel acid pumping (drawn red)', material: 'artery', joined: ['diaphragm', 'serosa'], shape: P.artery, explode: [0, 45, 0] },
    { id: 'vein', name: 'Gastric vein', note: 'Carries blood away toward the liver (drawn blue by custom; dark red in life)', material: 'vein', joined: ['diaphragm', 'serosa'], shape: P.vein, explode: [0, 55, 0] },
    { id: 'vagus', name: 'Vagus nerve', note: 'Brings signals from the brain when you see, smell or taste food', material: 'nerve', joined: ['esophagus'], shape: P.vagus, explode: [0, 35, 35] },

    // Scale 2: Four-layer churning stomach
    { id: 'mucosa', name: 'Folded lining (mucosa & rugae)', note: 'Innermost coat, wrinkled into folds called rugae that flatten as you eat', material: 'lining', cutMaterial: 'lining', joined: ['submucosa', 'esophagus', 'pylorus'], shape: P.stomachLayer(0, 1, 2.6, 2.4, 130, 1), explode: [0, -55, 0] },
    { id: 'submucosa', name: 'Submucosa', note: 'Tough connective layer carrying blood vessels and nerves', material: { base: 'fat', color: '#e6b87a' }, cutMaterial: { base: 'fat', color: '#d8a25e' }, joined: ['mucosa', 'muscleinner', 'esophagus', 'pylorus'], shape: P.stomachLayer(0, 1, 6.8, 2.0, 144, 0), explode: [0, -30, 0] },
    { id: 'muscleinner', name: 'Oblique & circular muscle', note: 'Inner diagonal and middle ring muscles that twist, pinch and grind food', material: 'muscle', cutMaterial: 'muscle', joined: ['submucosa', 'serosa', 'esophagus', 'pylorus'], shape: P.stomachLayer(0, 1, 10.4, 2.3, 158, 0), explode: [0, 20, 0] },
    { id: 'serosa', name: 'Lengthwise muscle & serosa', note: 'Outer muscle layer wrapped in a smooth, wet coat so the stomach glides as it churns', material: 'flesh', cutMaterial: 'muscle', joined: ['muscleinner', 'esophagus', 'pylorus', 'callout', 'artery', 'vein'], shape: P.stomachLayer(0, 1, 13.8, 2.1, 172, 0), explode: [0, 45, 0] },
    { id: 'pylorus', name: 'Pyloric sphincter', note: 'Thick muscular gatekeeper at the exit; holds lumps back and lets only liquid chyme pass', material: 'muscle', cutMaterial: 'muscle', joined: ['serosa', 'muscleinner', 'submucosa', 'mucosa', 'duodenum'], shape: P.pylorusShape(1), explode: [-35, -25, 0] },
    { id: 'chyme', name: 'Churning food (chyme)', note: 'Food mixed with acid and enzymes; most tumbles back to be ground finer', material: { base: 'amber', color: '#d89624', glass: 0.35, rough: 0.2 }, swarm: CHYME_N, shape: P.chymeDrop },

    // Scale 3: 60x enlarged four-layer wall
    { id: 'wallserosa', name: 'Serosa (enlarged 60x)', note: 'Slippery outer skin of the stomach wall', material: 'flesh', joined: ['walltray', 'walllong'], shape: P.wallSerosa, explode: [45, 0, -18] },
    { id: 'walllong', name: 'Lengthwise muscle (60x)', note: 'Outer smooth muscle coat, running along the stomach', material: { base: 'muscle', color: '#a8443d' }, joined: ['wallserosa', 'wallcirc'], shape: P.wallMuscleLong, explode: [45, 0, -8] },
    { id: 'wallcirc', name: 'Circular muscle (60x)', note: 'Middle smooth muscle coat, squeezing in rings', material: 'muscle', joined: ['walllong', 'wallobl'], shape: P.wallMuscleCirc, explode: [45, 0, 4] },
    { id: 'wallobl', name: 'Oblique muscle (60x)', note: 'Extra inner diagonal muscle coat unique to the stomach, for heavy churning', material: { base: 'muscle', color: '#87312c' }, joined: ['wallcirc', 'wallsub'], shape: P.wallMuscleObl, explode: [45, 0, 16] },
    { id: 'wallsub', name: 'Submucosa (60x)', note: 'Carries blood supply and local nerve network below the lining', material: { base: 'fat', color: '#e6b87a' }, joined: ['wallobl', 'wallmucosa', 'glandwall', 'subart', 'subvein', 'subnerve'], shape: P.wallSubmucosa, explode: [45, 0, 30] },
    { id: 'subart', name: 'Wall arteriole (60x)', material: 'artery', joined: ['wallsub'], shape: P.subArtery, explode: [55, 0, 32] },
    { id: 'subvein', name: 'Wall venule (60x)', material: 'vein', joined: ['wallsub'], shape: P.subVein, explode: [55, 0, 34] },
    { id: 'subnerve', name: 'Submucosal nerve plexus (60x)', note: 'Local nerve web that coordinates gland secretion', material: 'nerve', joined: ['wallsub'], shape: P.subNerve, explode: [55, 0, 36] },
    { id: 'wallmucosa', name: 'Mucosa with pits (60x)', note: 'Dotted with millions of tiny openings called gastric pits', material: 'lining', joined: ['wallsub', 'glandwall', 'mucusshield'], shape: P.wallMucosa, explode: [45, 0, 48] },
    { id: 'mucusshield', name: 'Protective mucus gel (60x)', note: 'Alkaline bicarbonate trapped in thick mucus neutralises acid right at the wall surface', material: { base: 'water', color: '#bfe6d8', glass: 0.68, rough: 0.08 }, joined: ['wallmucosa'], shape: P.mucusShield, explode: [45, 0, 68] },

    // Scale 4: One cut-open gastric gland
    { id: 'glandwall', name: 'Gastric pit & gland (60x)', note: 'One microscopic tube diving into the lining, cut open here', material: 'cell', joined: ['wallmucosa', 'wallsub', 'mucouscells', 'parietalcells', 'chiefcells', 'gcells'], shape: P.glandWall, explode: [45, -24, 48] },
    { id: 'mucouscells', name: 'Mucous neck cells', note: 'Line the upper pit and renew the protective mucus shield', material: 'cream', joined: ['glandwall'], shape: P.mucousCells, explode: [45, -34, 56] },
    { id: 'parietalcells', name: 'Parietal cells (acid pumps)', note: 'Pump hydrochloric acid (pH 1.5 to 2) and intrinsic factor for vitamin B12', material: { base: 'flesh', color: '#e66c64' }, glowColor: '#d4dc46', joined: ['glandwall'], shape: P.parietalCells, explode: [45, -34, 48] },
    { id: 'chiefcells', name: 'Chief cells (enzyme makers)', note: 'Release inactive pepsinogen so the cell does not digest itself; acid activates it outside', material: { base: 'muscle', color: '#84304a' }, joined: ['glandwall'], shape: P.chiefCells, explode: [45, -34, 40] },
    { id: 'gcells', name: 'G-cells (hormone sensors)', note: 'Sense protein in food and release gastrin hormone to switch acid pumps on', material: 'yellow', joined: ['glandwall'], shape: P.gCells, explode: [45, -34, 34] },
    { id: 'secretions', name: 'Acid & enzyme drops (60x)', note: 'Hydrochloric acid and pepsinogen rising out of the gland pit into the stomach', material: 'acid', swarm: GLAND_N, shape: P.acidBead },
  ],
  pose: (u, c) => {
    const meal = c.meal ?? 1, gate = pylorusOpen(u, meal);
    return {
      mucosa: { shape: P.stomachLayer(u, meal, 2.6, 2.4, 130, 1) },
      submucosa: { shape: P.stomachLayer(u, meal, 6.8, 2.0, 144, 0) },
      muscleinner: { shape: P.stomachLayer(u, meal, 10.4, 2.3, 158, 0) },
      serosa: { shape: P.stomachLayer(u, meal, 13.8, 2.1, 172, 0) },
      pylorus: { shape: P.pylorusShape(0.35 + 0.65 * gate) },
      parietalcells: { glow: meal ? 0.22 + 0.18 * Math.sin((u / 20) * 2 * Math.PI) : 0.04 },
      chyme: { points: chymePoints(u, meal) },
      secretions: { points: glandPoints(u, meal) },
    };
  },
  readouts: (u, c) => {
    const meal = c.meal ?? 1, gate = pylorusOpen(u, meal);
    return [
      { label: 'Churning rhythm', value: meal ? 3 : 1, unit: 'waves/min', digits: 0 },
      { label: 'Typical acidity (pH)', value: meal ? 1.8 : 2.4, digits: 1 },
      { label: 'Pyloric exit valve', value: gate > 0.55 ? 'letting a squirt pass' : 'holding lumps back' },
      { label: 'Mucus barrier pH at wall', value: 7.0, digits: 1 },
    ];
  },
  steps: [
    {
      at: 1,
      title: 'High on your left',
      text: 'Your stomach sits higher than most people point: tucked under your left ribs and diaphragm, beside the liver. Food drops in down the food pipe and meets a curved muscular bag.',
      focus: ['torso', 'liver', 'serosa', 'esophagus'],
    },
    {
      at: 6,
      title: 'Three waves a minute',
      text: 'The stomach is not a still vat of acid. Every 20 seconds a ring of muscle tightens down its body and drives food toward the narrow exit, tumbling lumps back until they turn into thick liquid chyme.',
      focus: ['mucosa', 'muscleinner', 'pylorus'],
      eye: [18, -320, 188],
      to: [12, -2, 166],
    },
    {
      at: 11,
      title: 'Four coats and a shield',
      text: 'Follow the brass pointer to the 60x enlarged wall. Unlike the rest of your gut, the stomach has three muscle directions so it can twist as well as squeeze, topped by a bicarbonate mucus gel that keeps pH near 7 right at the cells.',
      focus: ['wallobl', 'wallmucosa', 'mucusshield'],
      eye: [132, -210, 164],
      to: [198, 2, 128],
    },
    {
      at: 15,
      title: 'Inside one gland',
      text: 'Millions of tiny pits dive into the lining. Deep chief cells release an inactive enzyme (pepsinogen) so they do not eat themselves; parietal cells above pump hydrochloric acid, which switches that enzyme on out in the pit.',
      focus: ['parietalcells', 'chiefcells', 'mucouscells', 'gcells'],
      eye: [201, -112, 156],
      to: [201, -8, 150],
    },
    {
      at: 15.8,
      title: 'Out, one teaspoon at a time',
      text: 'Back at full scale, the wave reaches the thick pyloric ring. Only a small squirt of liquid chyme passes into the duodenum for absorption, while the rest swirls back for another pass.',
      focus: ['pylorus', 'duodenum'],
    },
  ],
  rules: {
    'a full meal churns deeper than an empty resting stomach': ({ cycle }) => {
      const span = (m) => { const vs = cycle.map((u) => P.waveAt(0.55, u, m)); return Math.max(...vs) - Math.min(...vs); };
      return span(1) > span(0) * 2 || `meal wave ${span(1).toFixed(2)} vs empty ${span(0).toFixed(2)}`;
    },
    'the four stomach wall layers stay ordered from lumen outward': ({ cycle }) =>
      cycle.every((u) => {
        const a = P.stomachLayer(u, 1, 2.8, 2.6, 130, 0).v[20], b = P.stomachLayer(u, 1, 10.3, 2.3, 172, 0).v[20], c = P.centerAt(0);
        return Math.hypot(b[0] - c[0], b[1] - c[1], b[2] - c[2]) > Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
      }) || 'outer layer crossed inner layer',
    'the pyloric valve opens briefly as the wave arrives and stays mostly closed otherwise': ({ cycle }) => {
      const openShare = cycle.filter((u) => pylorusOpen(u, 1) > 0.55).length / cycle.length;
      return (openShare > 0.08 && openShare < 0.35) || `open share was ${openShare.toFixed(2)}`;
    },
    'chief cells sit deeper in the gland than parietal cells, below the mucus shield': ({ m }) => {
      const chiefZ = m.byId.chiefcells.shape.v.reduce((s, p) => s + p[2], 0) / m.byId.chiefcells.shape.v.length;
      const parZ = m.byId.parietalcells.shape.v.reduce((s, p) => s + p[2], 0) / m.byId.parietalcells.shape.v.length;
      const mucZ = m.byId.mucusshield.shape.v.reduce((s, p) => s + p[2], 0) / m.byId.mucusshield.shape.v.length;
      return (chiefZ < parZ && parZ < mucZ) || `wrong order: ${chiefZ}, ${parZ}, ${mucZ}`;
    },
  },
  facts: [
    {
      claim: 'Muscles in the stomach wall mix food with digestive juices containing acid and enzymes, turning it into chyme and emptying it slowly through the pylorus into the small intestine.',
      source: 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works',
      name: 'NIH NIDDK, Your Digestive System & How it Works',
    },
    {
      claim: 'Unlike the rest of the digestive tract, the stomach muscularis has three smooth muscle layers (inner oblique, middle circular, outer longitudinal), and its mucosa folds into rugae.',
      source: 'https://www.ncbi.nlm.nih.gov/books/NBK482334/',
      name: 'NCBI StatPearls, Anatomy, Abdomen and Pelvis: Stomach',
    },
    {
      claim: 'Pacemaker cells drive gastric peristaltic contractions at roughly 3 waves per minute (one every 20 seconds).',
      source: 'https://www.ncbi.nlm.nih.gov/books/NBK535425/',
      name: 'NCBI StatPearls, Physiology, Stomach',
    },
    {
      claim: 'In the gastric glands, parietal cells secrete hydrochloric acid (creating a typical luminal pH around 1.5 to 2.0) and intrinsic factor, chief cells secrete inactive pepsinogen, G-cells release gastrin, and surface mucus with bicarbonate protects the epithelium.',
      source: 'https://en.wikipedia.org/wiki/Gastric_gland',
      name: 'Wikipedia, Gastric gland',
    },
    {
      claim: 'Sizes and timings are typical healthy adult values; stomachs vary widely in shape and position between people. This model explains normal digestion and does not diagnose symptoms—see a doctor for pain or illness.',
      assumed: 'typical adult proportions; wall block and gland drawn at roughly 60x scale beside the organ so individual cell groups can be seen',
    },
  ],
  simplified: [
    'The gland shown is a composite. In the body, G-cells sit mainly in glands of the lower stomach (antrum), while acid and enzyme cells are mostly higher up, in the body and fundus.',
    'The wall and single gastric gland on the right stand are enlarged roughly 60 times; a real gastric pit is fraction of a millimetre wide and the stomach has millions of them.',
    'Real veins are dark red, not blue; blue, red and yellow follow standard anatomical colour coding for veins, arteries and nerves.',
    'Only the main neighbouring structures (diaphragm, lower rib arch, liver, food pipe and duodenum) are shown; spleen, pancreas, omentum and colon are left out so the stomach stays clear.',
    'Chyme and gland secretions are shown as moving droplets rather than continuous fluid.',
  ],
};
