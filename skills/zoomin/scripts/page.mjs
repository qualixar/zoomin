#!/usr/bin/env node
// page.mjs FOLDER [--out file.html]: packs a machine, the viewer and three.js into one HTML file that opens without the internet.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { join, dirname, resolve, relative } from 'node:path'; import { SKILL, load, options, run } from './lib.mjs';
const text = (p) => readFileSync(p, 'utf8'), safe = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Follows every import from a file, and gives each file a name the page can look up. */
export function gather(entry, name, root, map = {}) {
  if (map[name]) return map; map[name] = 'pending'; let code = text(entry);
  code = code.replace(/((?:^|[;\n])\s*(?:import|export)\b[^'"()]*?from\s*|(?:^|[;\n])\s*import\s*)(['"])(\.{1,2}\/[^'"]+)\2/g, (_, a, q, spec) => { const file = resolve(dirname(entry), spec), inKit = /(^|\/)kit\/index\.mjs$/.test(file), id = inKit ? 'kit' : relative(root, file).replaceAll('\\', '/').replace(/^(\.\.\/)+/, 'up/'); gather(file, id, inKit ? dirname(file) : root, map); return `${a}${q}${id}${q}`; });
  if (/(?:^|[;\n])\s*import\b[^'"()]*from\s*['"]node:/.test(code)) throw new Error(`${entry} uses Node.js only code. machine.mjs has to run in a browser too.`); map[name] = code; return map;
}
export function build(file, m) {
  const dir = dirname(file), own = gather(file, 'machine', dir), kit = {}, page = {}; gather(join(SKILL, 'kit/index.mjs'), 'kit', join(SKILL, 'kit'), kit);
  for (const f of ['app.mjs', 'viewer.mjs', 'surface.mjs', 'field.mjs']) gather(join(SKILL, 'page', f), `page/${f}`, SKILL, page); const code = { ...own, ...page, ...kit, three: text(join(SKILL, 'vendor/three.min.mjs')) }; const credit = text(join(SKILL, 'page/credit.html')).trim(); code['page/app.mjs'] = code['page/app.mjs'].replace('{{CREDIT}}', credit.replaceAll("'", "\\'"));
  const imports = Object.fromEntries(Object.entries(code).map(([k, v]) => [k, `data:text/javascript;base64,${Buffer.from(v).toString('base64')}`])), d = m.def, fill = { TITLE: safe(d.title), QUESTION: safe(d.question), CSS: text(join(SKILL, 'page/style.css')), MOOD: safe(d.mood ?? 'paper'), MAP: JSON.stringify({ imports }) };
  return text(join(SKILL, 'page/shell.html')).replace(/\{\{([A-Z]+)\}\}/g, (_, k) => fill[k]);
}
if (process.argv[1]?.endsWith('page.mjs')) run(async () => { const o = options(), { file, dir, m } = await load(o._[0]), out = resolve(o.out ?? join(dir, 'out', 'index.html')), html = build(file, m); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html); console.log(`${out}\n${(html.length / 1024).toFixed(0)} KB, opens without the internet`); });
