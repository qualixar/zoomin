import test from 'node:test'; import assert from 'node:assert/strict'; import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync, readdirSync, statSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { spawnSync } from 'node:child_process';
import * as K from '../skills/zoomin/kit/index.mjs'; import { check, clashes, loose, seam, sources, flight, settings, dead } from '../skills/zoomin/scripts/check.mjs'; import { build, gather } from '../skills/zoomin/scripts/page.mjs'; import { bake, bloodshotManifest } from '../skills/zoomin/scripts/film.mjs'; import { options, load, SKILL } from '../skills/zoomin/scripts/lib.mjs';
const base = (over = {}) => ({ title: 'T', question: 'Q', input: { name: 'Turn', range: [0, 360] }, simplified: ['x'], facts: [{ claim: 'c', derived: 'd' }], rules: { fine: () => true }, parts: [{ id: 'base', base: true, shape: K.plate(K.rect(60, 40), 4, { holes: [K.circle(3.1)] }) }, { id: 'axle', shape: K.cyl(3, 20) }], pose: (u) => ({ axle: { turn: u } }), ...over }), make = (o) => K.prepare(base(o)), fails = (m) => check(m).filter((r) => r.ok === false).map((r) => r.name.trim());
test('a good small machine passes', () => assert.deepEqual(fails(make()), []));
test('a shaft with no hole to go through is caught', () => { const m = make({ parts: [{ id: 'base', base: true, shape: K.plate(K.rect(60, 40), 4) }, { id: 'axle', shape: K.cyl(3, 20, { z: -5 }) }] }); assert.equal(clashes(m).list[0].name, 'axle + base'); });
test('a floating part is caught, and a stated reason is accepted', () => { const p = (floating) => make({ parts: [...base().parts, { id: 'lost', shape: K.ball(2), at: [0, 0, 50], floating }] }), S = (m) => clashes(m).solids; const a = p(), b = p('a balloon'); assert.deepEqual(loose(a, S(a)), ['lost']); assert.deepEqual(loose(b, S(b)), []); });
test('a cycle that does not close is caught, symmetry is understood', () => { const m = (symmetry) => make({ parts: [base().parts[0], { id: 'axle', shape: K.cyl(3, 20), symmetry }], pose: (u) => ({ axle: { turn: u / 4 } }) }); assert.equal(seam(m()).length, 1); assert.equal(seam(m(4)).length, 0); assert.equal(seam(m(3)).length, 1); });
test('false joints are caught', () => { const m = make({ parts: [base().parts[0], { id: 'axle', shape: K.cyl(3.5, 20), joined: ['base'] }] }); assert.match(clashes(m).list[0].why, /move against each other/); });
test('two faces on one plane are caught', () => { const m = make({ parts: [base().parts[0], { id: 'axle', shape: K.cyl(3, 20) }, { id: 'cap', shape: K.cyl(6, 3, { z: 17 }), joined: ['axle'], within: 'axle' }] }); assert.ok(fails(m).includes('No two faces share a plane')); });
test('claims need a source, rules must hold', () => { assert.equal(sources({ facts: [{ claim: 'a' }] }).length, 1); assert.equal(sources({ facts: [{ claim: 'a', source: 'my head' }] }).length, 1); assert.ok(fails(make({ rules: { no: () => 'because' } })).includes('Rule: no')); assert.ok(fails(make({ rules: {} })).length); });
test('controls are tested one by one', () => assert.equal(settings(make({ controls: [{ id: 'a', options: [{ value: 0 }, { value: 1 }, { value: 2 }], value: 0 }, { id: 'b', range: [0, 9], value: 5 }] })).length, 5));
test('a clash that needs a control is found', () => { const m = make({ controls: [{ id: 'k', options: [0, 1], value: 0 }], pose: (u, c) => ({ axle: { turn: u, move: [c.k * 5, 0, 0] } }) }); assert.deepEqual(clashes(m).list[0].c, { k: 1 }); });
test('film faults are caught: through metal, empty, jump', () => { const f = (camera, more = {}) => { const m = make({ film: { seconds: 4, camera, ...more } }); return flight(m, clashes(m).solids).join(' '); }, far = [120, -160, 90]; assert.equal(f([[0, { eye: far }], [2, { eye: [150, -120, 80] }]]), ''); assert.match(f([[0, { eye: far }], [2, { eye: [0, 0, 6] }]]), /goes into "axle"/); assert.match(f([[0, { eye: far }], [2, { eye: far, to: [240, -320, 180] }]]), /nothing is in the picture/); assert.match(f((t) => ({ eye: [120 + t * 9, -160, 90] })), /jumps/); });
test('no film written still gives a camera that loops', () => { const F = K.filmOf(make()), a = F.camera(0), b = F.camera(F.seconds); a.eye.forEach((v, i) => assert.ok(Math.abs(v - b.eye[i]) < 1e-6)); });
test('the page holds everything it needs and asks the internet for nothing', async () => { const { file, m } = await load(join(SKILL, 'examples/geneva')), h = build(file, m), maps = JSON.parse(h.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports, code = Object.values(maps).map((x) => Buffer.from(x.split(',')[1], 'base64').toString()); assert.ok(!h.includes('{{')); assert.ok(!code.some((c) => c.includes('{{CREDIT}}'))); for (const c of code) for (const [, s] of c.matchAll(/(?:^|[;\n])\s*(?:import|export)\b[^'"()]*?from\s*['"]([^'"]+)['"]/g)) assert.ok(maps[s], `${s} is not packed`); assert.ok(!/<(script|link|img)[^>]+(src|href)=["']https?:/.test(h)); assert.match(code.join(''), /three\.js r188, MIT License/); });
test('Node only code in a machine is refused', () => { const d = mkdtempSync(join(tmpdir(), 'k-')); writeFileSync(join(d, 'machine.mjs'), "import fs from 'node:fs';\nexport default {};"); assert.throws(() => gather(join(d, 'machine.mjs'), 'machine', d), /browser/); rmSync(d, { recursive: true }); });
test('the bake gives Blender every frame and only what moves', async () => { const { m } = await load(join(SKILL, 'examples/geneva')), b = bake(m); assert.equal(b.frames.length, 240); assert.equal(b.parts.find((p) => p.id === 'base').moves, false); assert.ok(b.frames[7].m.wheel.length === 16 && !b.frames[7].m.base); assert.equal(b.shapes[0].n.length, b.shapes[0].f.flat().length); assert.ok(!JSON.stringify(b).includes('null,null')); const bs = bloodshotManifest(b); assert.equal(bs.spec.schema, 'zoomin.bloodshot.v1'); assert.equal(bs.spec.frames, 240); assert.match(bs.blood, /namespace cutaway_shot/); });
test('soft parts are measured at each new shape, checked at the cycle seam, and baked as forms', () => {
  const path = [[0, 0, 4], [0, 0, 44]], tubeAt = (k) => K.organ(path, [10, 10], { wall: 2, steps: 20, seg: 20, squeeze: () => k });
  const swellClash = make({
    input: { name: 'Wave', range: [0, 100] },
    parts: [{ id: 'base', base: true, shape: K.box(50, 50, 4) }, { id: 'sac', joined: ['base'], shape: tubeAt(1) }, { id: 'bolus', floating: 'inside', shape: K.blob(6.5, { bumps: 0.05, seg: 20 }), at: [0, 0, 24] }],
    pose: (u) => ({ sac: { shape: tubeAt(1 - 0.35 * Math.sin((u / 100) * Math.PI)) } }),
  });
  assert.equal(clashes(swellClash).list[0]?.name, 'bolus + sac');
  const cleanSoft = make({
    input: { name: 'Wave', range: [0, 100] },
    parts: [{ id: 'base', base: true, shape: K.box(50, 50, 4) }, { id: 'sac', joined: ['base'], shape: tubeAt(1) }, { id: 'bolus', floating: 'inside', shape: K.blob(4.5, { bumps: 0.05, seg: 20 }), at: [0, 0, 24] }],
    pose: (u) => ({ sac: { shape: tubeAt(1 - 0.2 * Math.sin((u / 100) * Math.PI)) } }),
  });
  assert.deepEqual(fails(cleanSoft), []);
  const badSeam = make({
    input: { name: 'Wave', range: [0, 100] },
    parts: [{ id: 'base', base: true, shape: K.box(50, 50, 4) }, { id: 'sac', joined: ['base'], shape: tubeAt(1) }],
    pose: (u) => ({ sac: { shape: tubeAt(1 + (0.25 * u) / 100) } }),
  });
  assert.deepEqual(seam(badSeam), ['sac']);
  const b = bake(cleanSoft), sacPart = b.parts.find((p) => p.id === 'sac'), basePart = b.parts.find((p) => p.id === 'base');
  assert.equal(sacPart.soft, true); assert.equal(basePart.soft, false);
  assert.equal(b.frames[Math.floor(b.frames.length / 2)].s.sac.form.length, cleanSoft.byId.sac.shape.v.length * 3);
  assert.equal(b.frames[0].s?.base, undefined);
});
test('new makes a machine that passes, and will not overwrite', () => { const d = mkdtempSync(join(tmpdir(), 'k-')), go = (...a) => spawnSync('node', a, { cwd: d, encoding: 'utf8' }); assert.equal(go(join(SKILL, 'scripts/new.mjs'), 'two').status, 0); assert.equal(go(join(SKILL, 'scripts/check.mjs'), 'two', '--offline').status, 0); assert.match(go(join(SKILL, 'scripts/new.mjs'), 'two').stderr, /will not overwrite/); rmSync(d, { recursive: true }); });
test('options read values and flags', () => assert.deepEqual(options(['a', '--n', '3', '--go', 'b', '--x=1'], ['go']), { _: ['a', 'b'], n: '3', go: true, x: '1' }));
test('dead links are told apart from no internet', async () => { const real = globalThis.fetch; globalThis.fetch = async (u) => { if (u.includes('off')) throw new Error('offline'); return { status: u.includes('gone') ? 404 : 200 }; }; try { const r = await dead({ facts: [{ source: 'https://a.b/ok' }, { source: 'https://a.b/gone' }, { source: 'https://a.b/off' }] }); assert.deepEqual([r.gone, r.unknown], [['https://a.b/gone'], ['https://a.b/off']]); } finally { globalThis.fetch = real; } });
// ---------- the skill as people receive it ----------
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (['.git', 'out', 'node_modules'].includes(e.name) || e.isSymbolicLink() ? [] : e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const ROOT = join(SKILL, '..', '..'), HOW = join(SKILL, '..', 'howitworks');
test('SKILL.md and howitworks/SKILL.md follow the Agent Skills format', () => {
  for (const dir of [SKILL, HOW]) {
    const s = readFileSync(join(dir, 'SKILL.md'), 'utf8'), head = s.split('---')[1], keys = [...head.matchAll(/^(\S+):/gm)].map((x) => x[1]), name = head.match(/^name: (.+)$/m)[1];
    assert.ok(s.startsWith('---\n')); assert.deepEqual(keys.filter((k) => !['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'].includes(k)), []);
    assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/); assert.ok(head.match(/^description: (.+)$/m)[1].length <= 1024);
    if (head.match(/^compatibility: (.+)$/m)) assert.ok(head.match(/^compatibility: (.+)$/m)[1].length <= 500);
    assert.ok(s.split('\n').length < 500);
  }
  assert.ok(existsSync(join(HOW, '..', 'zoomin', 'SKILL.md')));
});
test('every file SKILL.md, README.md and the guides mention exists, and pictures stay small enough for GitHub', () => {
  for (const f of ['SKILL.md', ...readdirSync(join(SKILL, 'references')).map((x) => `references/${x}`)]) for (const [, p] of readFileSync(join(SKILL, f), 'utf8').matchAll(/`(?:node "SKILL\/)?((?:references|scripts|examples|figure|kit|page)\/[\w./-]*)[`"]/g)) assert.ok(existsSync(join(SKILL, p)), `${f} mentions ${p}`);
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8'), pics = [...readme.matchAll(/(?:src="|\]\()((?:docs|assets|examples|skills)\/[^)"#]+)/g)].map((m) => m[1]);
  assert.ok(pics.length >= 4, 'README.md should show docs pictures');
  for (const p of pics) { const full = join(ROOT, p); assert.ok(existsSync(full), `missing ${p}`); assert.ok(statSync(full).isDirectory() || statSync(full).size < 5 * 1024 * 1024, `${p} exceeds 5 MB, GitHub will not show it`); }
});
test('only one SKILL.md inside zoomin, so agents load one main skill there', () => assert.equal(walk(SKILL).filter((f) => f.endsWith('SKILL.md')).length, 1));
test('credits hold both licence notices in full', () => { const c = readFileSync(join(SKILL, 'CREDITS.md'), 'utf8'); for (const f of ['figure/anatomy/LICENSE', 'vendor/three.LICENSE']) assert.ok(c.includes(readFileSync(join(SKILL, f), 'utf8').trim()), f); });
test('no secrets, home folders or private addresses in any file', () => { for (const f of walk(ROOT)) { if (statSync(f).size > 3e6 || /\.(png|jpg|webp|mp4)$/.test(f)) continue; const s = readFileSync(f, 'utf8'); for (const bad of [/\/Users\/[a-z]/i, /\/home\/[a-z]+\//, /@gmail\.com/, /sk-[A-Za-z0-9]{20}/, /ghp_[A-Za-z0-9]{20}/, /AKIA[0-9A-Z]{16}/]) assert.ok(!bad.test(s) || f.endsWith('tools.test.mjs'), `${f}: ${bad}`); } });
