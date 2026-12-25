# Getting it right

A moving 3D model convinces people. If it is wrong, it teaches the wrong thing very well.

## Before you build
1. **Read a real source.** Manufacturer pages, textbooks, standards bodies, patents, museums and university pages first, then Wikipedia. Open the page. A link you did not open is not a source.
2. **Find out what a real one looks like inside.** Read the description or parts list of a cutaway, a patent drawing or a repair manual, and write down the main proportions: how long to how wide, how thick the walls are, how many bolts. Machines made up from a sentence come out generic.
3. **Write the one idea** in a sentence a 14-year-old would follow. Everything on the page serves it.
4. **Find the common mistake.** Most people think the pistons in an engine push all together, or that the Earth's shadow makes the Moon's phases. Show the truth so clearly that the mistake cannot survive.
5. **Decide what to simplify**, and list it. Slower than real life, bigger gaps, fewer teeth, no oil: all fine when said.

## Facts
Every claim in the text, the notes and the numbers needs one of three things:
- `source`: a page you opened that says it.
- `derived`: how it follows from the model.
- `assumed`: a typical value you chose, and why. Say "typical" in the text too.

## Rules
`rules` are the machine's own laws, tested on every check. Write the ones a sceptical engineer would ask for:
- lengths that must not change (a rod, a chain)
- ratios (teeth in, turns out)
- order (the valve opens before the piston goes down)
- what must be impossible (the lock turns with the wrong key)

A rule gets `{ m, poseAt, cycle }`. `poseAt(u, c)[id].matrix` is where a part is (numbers 12, 13 and 14 are x, y, z), and `cycle` is a list of input values.

## When the check fails

| It says | Usually |
|---|---|
| A pair runs into each other all the time | The hole is missing or smaller than the shaft, or a part is placed wrongly |
| Only at some positions | The timing or the reach is wrong. The message says where and when: go and look there |
| Gears clash | Different modules, a wrong centre distance, or `meshed` was not used |
| Parts are floating | Something real is missing: a bearing, a bracket, a washer. Add it |
| The cycle does not join | The range is not a whole cycle. Use the smallest range after which every part is back, or set `symmetry` |
| Parts declared joined move | They are not joined. Take it out and make a real joint |

Small gaps are normal in machines: 0.1 to 0.3 mm on a small one. The tolerance is about a thousandth of the machine's size.

The check cannot know whether the idea is right. It measures what you built, not what you should have built. That part is on you.
