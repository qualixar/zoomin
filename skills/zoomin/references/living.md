# Living things

A body part is a machine that changes shape. Everything in `machine.md` still holds. These are the differences.

## Soft shapes

- `organ(points, radii, { wall, open, face, squeeze, steps, seg })`: a soft tube through a few points with a thickness at each. Stomachs, guts, veins, hearts' chambers, arms, roots, stems. `wall` makes it hollow. `open: 140` leaves out 140 degrees so the inside shows, with the gap turned towards `face`.
- `blob(r, { bumps, scale, seed, stretch })`: a lumpy ball. Cells, food, organs, fruit.
- `deform(shape, ([x, y, z]) => [x, y, z])`: folds, dents and bumps on any shape.
- Materials: flesh, muscle, lining, skin, fat, bone, nerve, artery, vein, blood, leaf, acid, cell. They let a little light in, as tissue does.

## Movement that changes the shape

`pose()` can give a part a new `shape` at each moment:

```js
const gut = (u) => organ(PATH, RADII, { wall: 2.2, open: 130, face: [0, -1, 0],
  squeeze: (t) => 1 - 0.4 * Math.exp(-(((t - wave(u)) / 0.06) ** 2)) });     // one ring that tightens and travels
pose: (u) => ({ gut: { shape: gut(u) }, food: { at: along(PATH, wave(u) + 0.08) } })
```

- Give the same number of `steps` and `seg` every time. Blender needs it.
- Keep moving shapes light: under about 5,000 faces for each part, so phones cope. `steps: 60, seg: 36` is plenty.
- The end of the cycle must match the start. Let a wave leave one end before a new one enters the other.
- What moves inside (food, blood, air) must follow the same function that moves the wall. Then it cannot pass through.

## Being right

- **Sources matter more here.** Use medical schools, national health sites, textbooks, and journals. Never a forum or a shop.
- **Shapes vary between people.** Say "typical" and give a range when you give a size.
- **This explains. It does not diagnose.** If the person asks about their own pain or illness, make the picture if it helps, and tell them plainly to see a doctor. Never suggest a treatment.
- **Be calm and respectful.** A clean cutaway in tissue colours. No gore, no real person's likeness, nothing sexual.
- **Colour by custom:** arteries red, veins blue, nerves yellow. Say on the page that real veins are not blue, if veins show.
- Organs touch and press on each other. If the check reports neighbours that only press together, leave a small gap (a thin film of fluid is there in life) rather than calling them `joined`. Use `joined` where tissue really is continuous, such as the gullet and the stomach.
- `floating: 'held by tissue that is not shown'` is honest for a single organ shown alone. Write in `simplified` what is not shown.

## What to show

Pick the one process: acid breaking food down, a valve that stops blood going back, light landing on the retina. Show the organ in its place first, in a pale see-through body outline if you can (a `backdrop` or `cover` part), then cut it open. Readouts that work well: time since the meal, acidity, beats a minute, litres a minute, with typical values and a source.
