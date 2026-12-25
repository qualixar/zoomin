#!/usr/bin/env node
// new.mjs NAME: starts a machine in ./NAME with a copy of the kit, so the folder works on its own.
import { cpSync, mkdirSync, writeFileSync, existsSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { SKILL, options, run } from './lib.mjs';
run(async () => {
  const o = options(), name = o._[0]; if (!name) throw new Error('Give it a name: node new.mjs door-lock'); const dir = resolve(name); if (existsSync(join(dir, 'machine.mjs'))) throw new Error(`${dir} already has a machine.mjs. I will not overwrite it.`);
  mkdirSync(dir, { recursive: true }); cpSync(join(SKILL, 'kit'), join(dir, 'kit'), { recursive: true, dereference: true });
  writeFileSync(join(dir, 'machine.mjs'), `// ${name}: replace everything below. Lengths are in one unit of your choice, z points up.
import { cyl, plate, gear, meshed, rect, circle, pitchRadius } from './kit/index.mjs';
const A = 16, B = 32, MODULE = 2, GAP = pitchRadius(A + B, MODULE);
export default {
  title: 'Two gears', question: 'Why does a big gear turn slower?', mood: 'paper',
  input: { name: 'Small gear', unit: '°', range: [0, 720], seconds: 10 },
  parts: [
    { id: 'base', name: 'Base', base: true, material: 'castiron', shape: plate(rect(140, 76, 8, [GAP / 2, 0]), 6, { bevel: 1, holes: [circle(4.1, 40), circle(4.1, 40, [GAP, 0])] }), explode: [0, 0, -20] },
    { id: 'small', name: 'Small gear', note: '${'${A}'} teeth', material: 'brass', shape: gear({ teeth: A, module: MODULE, width: 8, bore: 4 }), at: [0, 0, 9], explode: [0, 0, 20] },
    { id: 'big', name: 'Big gear', note: '${'${B}'} teeth', material: 'steel', shape: gear({ teeth: B, module: MODULE, width: 8, bore: 4, hub: 9, windows: 5 }), at: [GAP, 0, 9], explode: [0, 0, 20] },
    { id: 'axle1', name: 'Axle', material: 'darksteel', within: 'small', joined: ['small'], shape: cyl(4, 22, { z: -12 }) },
    { id: 'axle2', name: 'Axle', material: 'darksteel', within: 'big', joined: ['big'], shape: cyl(4, 22, { z: -12 }) },
  ],
  pose: (u) => ({ small: { turn: u }, big: { turn: meshed({ a: A, b: B, turn: u }) } }),
  readouts: (u) => [{ label: 'Small gear', value: u / 360, unit: 'turns', digits: 2 }, { label: 'Big gear', value: (u / 360) * (A / B), unit: 'turns', digits: 2 }],
  steps: [{ at: 0, title: 'Tooth for tooth', text: 'Each tooth of the small gear pushes exactly one tooth of the big gear.', focus: ['small', 'big'] }, { at: 360, title: 'Half the turns', text: 'After one full turn of the small gear, only half the teeth of the big gear have gone by.', focus: ['big'] }],
  rules: { 'the big gear turns at the tooth ratio': () => Math.abs((meshed({ a: A, b: B, turn: 0 }) - meshed({ a: A, b: B, turn: 720 })) / 720 - A / B) < 1e-9 || 'wrong ratio' },
  facts: [{ claim: 'Turns go down in the ratio of the tooth counts, 16 to 32.', derived: 'the same number of teeth passes the meeting point on both gears' }],
  simplified: ['Real gears run in oil inside a closed box.'],
};
`); console.log(`${dir}\nEdit machine.mjs, then:\n  node ${join(SKILL, 'scripts/check.mjs')} ${name}\n  node ${join(SKILL, 'scripts/page.mjs')} ${name}\n  node ${join(SKILL, 'scripts/shoot.mjs')} ${name}`);
});
