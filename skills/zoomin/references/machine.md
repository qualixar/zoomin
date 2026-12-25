# The machine file

`machine.mjs` ends with `export default { ... }`. It has to run in a browser as well as in Node, so import only from `./kit/index.mjs` or your own files beside it. Split it (`parts.mjs`, `motion.mjs`) when it passes about 400 lines.

**Space.** Any unit you like, z points up. Angles are in degrees. The input (`u`) is the one thing that drives everything: a crank angle, a key's travel, a day of the month.

```js
export default {
  title: 'Pin lock', question: 'Why does only one key work?',   // short, and a real question
  mood: 'paper',                       // paper (light studio), night (dark studio), space (one far sun)
  look: { eye: [1, -1.5, 0.8], accent: '#d9480f', fill: 0.8 },  // camera direction, one marking colour, how much of the view to fill
  input: { name: 'Key', unit: ' mm', range: [0, 40], seconds: 8 },  // range is one full cycle. once: true if it does not repeat
  controls: [{ id: 'key', label: 'Key', options: [{ label: 'Right key', value: 0 }, { label: 'Wrong key', value: 1 }], value: 0 },
             { id: 'load', label: 'Load', range: [0, 10], value: 2, unit: 'kg' }],
  parts: [ ... ],
  pose: (u, c) => ({ plug: { turn: angle(u, c) }, key: { at: [u, 0, 0] } }),   // c holds the controls: c.key, c.load
  readouts: (u, c) => [{ label: 'Turned', value: angle(u, c), unit: '°', digits: 0 }],
  steps: [{ at: 0, title: 'Locked', text: 'Two short sentences.', focus: ['pin1'], eye: [..], to: [..], view: 'glass', apart: 0 }],
  inset: { label: 'From above', view: (u, c) => ({ eye: [0, 0, 300], to: [0, 0, 0], up: [0, 1, 0], fov: 20 }) },   // optional: the same moment seen from a second place, in the corner. Return null to hide it
  rules: { 'the pins line up only with the right key': ({ m, poseAt, cycle }) => true || 'what went wrong' },
  facts: [{ claim: '...', source: 'https://...', name: 'Site, page' }, { claim: '...', derived: 'how you worked it out' }, { claim: '...', assumed: 'why' }],
  simplified: ['What is left out or exaggerated.'],
  film: { ... },                       // see film.md
};
```

## A part

| Field | Meaning |
|---|---|
| `id`, `name`, `note` | `name` and `note` are what the person reads. Give every part they may ask about a plain name |
| `shape` | From the kit. Two parts can share one shape object: that is faster |
| `material` | A name from the list below, or `{ base: 'steel', color: '#8899aa', rough: 0.5 }` |
| `at`, `rot` | Where it rests. `rot: [x, y, z]` in degrees |
| `axis` | `'x'` or `'y'` lays a shape that was built along z on its side. An outline `[a, b]` then means `[y, z]` or `[z, x]` |
| `within: 'id'` | Rides on another part, like a pin on a wheel. Its `at` is measured from that part |
| `cover: true` | A lid or housing. It turns to glass in the See through view |
| `joined: ['id']` | Really fixed into that part (pressed, welded, screwed). Not measured against it, but it must never move against it |
| `base: true` | Stands on the ground. Everything has to be held by something that reaches it |
| `floating: 'reason'` | True only for things that really float, such as a planet |
| `symmetry: 24` | Looks the same after 1/24 of a turn. Lets a gear end its cycle on another tooth |
| `explode: [x, y, z]` | Which way it goes when taken apart. Left out, a sensible direction is chosen |
| `effect: 'fire'` | Burning gas inside this shape, spreading from the part's origin. Drive it with `fire: { level, front }` in `pose()`, both 0 to 1 |
| `swarm: 200` | Many small copies (drops, electrons, balls). `pose()` returns `points: [[x, y, z, size], ...]` |
| `backdrop: true` | Scenery. Not counted, not labelled |

`pose()` returns, for each part that moves: `at` (new place), `move` (added to its place), `turn` (degrees round its own axis), `rot`, `aim` (point its z axis along a direction: good for rods), `scale`, `show`, `glow`, `fire`, `points`, `shape` (a new form at this moment, for things that squeeze or swell). It must depend only on `u` and `c`. No clocks, no random numbers.

## Shapes

`plate(outline, height, { holes, bevel, twist, taper })` · `lathe([[r, z], ...], { bore, from, to })` · `cyl(r, h, { bore, z, from, to })` · `box(w, d, h, { round, holes })` · `ball(r)` · `tube(points, r, { wall, bendR })` · `spring({ r, wire, turns, length })` · `sweep(outline, path)` · `bolt({ r, length })` · `link({ length, r1, r2, bore1, h })` · `gear({ teeth, module, width, bore, hub, hubWidth, windows, helix })` · `ringGear({ teeth, module, width, rim })` · `rack({ teeth, module, width })` · `thread({ core, outer, lead, length })`

Soft and living: `organ(points, radii, { wall, open, squeeze })` · `blob(r, { bumps })` · `deform(shape, fn)`. See `living.md`.

Outlines: `circle(r, n, [x, y])`, `rect(w, d, round, [x, y])`, `arc(r, from, to)`, `hull(points)`, `place(outline, [x, y], turn)`, `roundCorners(outline, r)`.
Put together: `join(a, b)`, `move(shape, [x, y, z])`, `spin(shape, 'z', deg)`, `around(shape, count)`, `flip(shape, 'x')`, `lay(shape, 'x')`.

- **Holes are real.** A shaft needs a `bore` or a hole to go through, a little bigger than itself. There is no cutting of one solid by another: make the hole in the outline or the section.
- **Cutaways.** `lathe` and `cyl` take `from` and `to` in degrees. The cut faces turn red like a museum model (`cutMaterial` changes that). A plate shows its inside if you give it a hole or build the front half only.
- **Never end two parts on the same plane.** They flicker. Let one stand 0.3 higher.

## Mechanisms (all return plain numbers)

| Call | Gives |
|---|---|
| `meshed({ a, b, turn, dir })` | Turn of gear b driven by gear a. `dir`: direction from a's centre to b's |
| `pitchRadius(teeth, module)` | Distance between two centres is `pitchRadius(a + b, module)` |
| `insideRing({ ring, gear, turn, dir })`, `planetary({ sun, planet, planets, turn, hold })` | Ring gears and planet sets, with the ratio |
| `rackSlide({ teeth, module, turn })` | Rack and pinion |
| `sliderCrank({ throw, rod, turn })` | Pin position, piston position, rod angle |
| `fourBar({ ground, crank, coupler, rocker, turn })` | Joints and angles of a linkage |
| `geneva({ slots, turn, centre })`, `camLift(turn, { rise, hold, fall })`, `camOutline(base, lift)` | Stop-go wheel, cams that really push |
| `settle(t, { hz, damping })` | A weight on a spring coming to rest |
| `track([[u, value], ...], u)`, `smooth(a, b, u)` | Smooth moves between known positions. Use for hands, keys and levers, never in place of a mechanism |

These give an error in plain words when the machine is impossible, such as bars that cannot join or a cam that would fold over itself. Believe the error and change the design.

## Materials

steel, polished, darksteel, blackoxide, castiron, aluminium, brass, bronze, copper, gold, chrome, lead · red, blue, green, yellow, orange, cream, grey, white, black (paint and plastic) · rubber, wood, stone, felt · flesh, muscle, lining, skin, fat, bone, nerve, artery, vein, blood, leaf, acid, cell · glass, amber, water, oil · lamp, ember, signal, sunlight (give light) · cutface
