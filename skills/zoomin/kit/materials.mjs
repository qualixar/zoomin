// materials.mjs: one list of named materials, read by both the browser page and Blender.
// color: sRGB hex. metal, rough: 0..1. coat: clear varnish. grain: fine surface unevenness. glass: 0..1 see-through. glow: light given off. soft: light that sinks in, as in skin.
const m = (color, metal, rough, extra = {}) => ({ color, metal, rough, coat: 0, grain: 0.15, glass: 0, glow: 0, soft: 0, ...extra });
export const MATERIALS = {
  steel: m('#c3c7cc', 1, 0.28), polished: m('#dfe2e6', 1, 0.1, { grain: 0.05 }), darksteel: m('#565b63', 1, 0.38), blackoxide: m('#24262a', 0.85, 0.42), castiron: m('#4b4e53', 0.75, 0.62, { grain: 0.6 }), aluminium: m('#d3d6da', 1, 0.36, { grain: 0.25 }),
  brass: m('#d9a94f', 1, 0.24), bronze: m('#b98a55', 1, 0.3), copper: m('#d07a4e', 1, 0.26), gold: m('#f0c15a', 1, 0.18), chrome: m('#eef0f2', 1, 0.05, { grain: 0 }), lead: m('#6d7177', 0.9, 0.6),
  red: m('#b3201c', 0, 0.34, { coat: 0.8, grain: 0.05 }), blue: m('#1f4fa3', 0, 0.34, { coat: 0.8, grain: 0.05 }), green: m('#2f6b3c', 0, 0.36, { coat: 0.7, grain: 0.05 }), yellow: m('#e0a512', 0, 0.36, { coat: 0.7, grain: 0.05 }), orange: m('#d9601a', 0, 0.36, { coat: 0.7, grain: 0.05 }), cream: m('#e9dfca', 0, 0.42, { coat: 0.5, grain: 0.05 }), grey: m('#7d8288', 0, 0.5, { coat: 0.3 }),
  cutface: m('#c2332b', 0, 0.55, { grain: 0.05 }), white: m('#ecebe6', 0, 0.35, { coat: 0.4, grain: 0.05 }), black: m('#17181b', 0, 0.42, { coat: 0.2 }), rubber: m('#1b1b1d', 0, 0.82, { grain: 0.5 }), wood: m('#8a5a34', 0, 0.55, { grain: 0.5 }), stone: m('#8f8b84', 0, 0.85, { grain: 0.8 }), felt: m('#5d2f38', 0, 0.95, { grain: 0.6 }),
  glass: m('#f2fbff', 0, 0.03, { glass: 0.96, grain: 0 }), amber: m('#e08a1c', 0, 0.06, { glass: 0.75, grain: 0 }), water: m('#a9d8ee', 0, 0.04, { glass: 0.9, grain: 0 }), oil: m('#b98a1f', 0, 0.08, { glass: 0.7, grain: 0 }),
  flesh: m('#c9655c', 0, 0.42, { coat: 0.45, grain: 0.35, soft: 0.25 }), muscle: m('#9c3a34', 0, 0.45, { coat: 0.35, grain: 0.5, soft: 0.2 }), lining: m('#e39a8c', 0, 0.3, { coat: 0.7, grain: 0.3, soft: 0.3 }), skin: m('#c98f6b', 0, 0.55, { coat: 0.1, grain: 0.3, soft: 0.25 }), fat: m('#ecc873', 0, 0.45, { coat: 0.3, grain: 0.4, soft: 0.3 }), bone: m('#e8dcc0', 0, 0.6, { grain: 0.4, soft: 0.1 }), nerve: m('#e6c23c', 0, 0.45, { coat: 0.3, soft: 0.15 }), artery: m('#b8231f', 0, 0.35, { coat: 0.6, soft: 0.2 }), vein: m('#3f5a9a', 0, 0.35, { coat: 0.6, soft: 0.2 }), blood: m('#8f0f12', 0, 0.12, { coat: 0.9, grain: 0.02 }), leaf: m('#4b8a3a', 0, 0.45, { coat: 0.3, grain: 0.3, soft: 0.3 }), acid: m('#d3d75a', 0, 0.05, { glass: 0.7, grain: 0 }), cell: m('#f0b7a8', 0, 0.12, { glass: 0.72, grain: 0 }),
  lamp: m('#ffd9a0', 0, 0.5, { glow: 6, grain: 0 }), ember: m('#ff5a14', 0, 0.5, { glow: 5, grain: 0 }), signal: m('#ff9d2e', 0, 0.4, { glow: 2.2, grain: 0 }), sunlight: m('#fff0cf', 0, 0.5, { glow: 9, grain: 0 }),
};
/** A name from the list, or your own { base: 'steel', color: '#...' }. */
export function material(x) {
  if (typeof x === 'string') { if (!MATERIALS[x]) throw new Error(`There is no material called "${x}". Use one of: ${Object.keys(MATERIALS).join(', ')}.`); return { name: x, ...MATERIALS[x] }; }
  const { base = 'steel', ...own } = x ?? {}; return { ...material(base), ...own, name: own.name ?? `${base}-${Object.values(own).join('-').replace(/[^\w-]/g, '')}` };
}
