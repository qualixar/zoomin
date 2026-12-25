// lib.mjs: things every script shares.
import { pathToFileURL, fileURLToPath } from 'node:url'; import { resolve, dirname, join } from 'node:path'; import { existsSync, statSync } from 'node:fs';
import { prepare } from '../kit/index.mjs';
export const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/** Reads `--name value` and `--flag` options. Everything else is a plain word. */
export function options(argv = process.argv.slice(2), flags = []) {
  const o = { _: [] }; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (!a.startsWith('--')) { o._.push(a); continue; } const [k, v] = a.slice(2).split('='); o[k] = v ?? (flags.includes(k) || argv[i + 1] === undefined || argv[i + 1].startsWith('--') ? true : argv[++i]); } return o;
}
export function machineFile(where = '.') { const p = resolve(where), f = existsSync(p) && statSync(p).isDirectory() ? join(p, 'machine.mjs') : p; if (!existsSync(f)) throw new Error(`I cannot find ${f}. Make one with: node ${join(SKILL, 'scripts/new.mjs')} my-machine`); return f; }
export async function load(where) { const file = machineFile(where), mod = await import(`${pathToFileURL(file)}?t=${statSync(file).mtimeMs}`); if (!mod.default) throw new Error(`${file} must end with: export default { ... }`); return { file, dir: dirname(file), m: prepare(mod.default) }; }
export const run = (main) => main().catch((e) => { console.error(`\nStopped: ${e.message}`); if (process.env.DEBUG) console.error(e.stack); process.exit(1); });
export const say = (ok, name, text = '') => console.log(`${ok === true ? ' ok ' : ok === null ? 'note' : 'FAIL'}  ${name}${text ? `: ${text}` : ''}`);
