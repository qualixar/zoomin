# Films

The film uses the same `machine.mjs`. You add a camera. Blender gets finished positions for every frame, so the machine in the film moves exactly like the one on the page.

```js
film: {
  seconds: 12, fps: 24, size: [1080, 1920],          // tall for phones, [1920, 1080] for wide
  mood: 'night',                                     // can differ from the page
  cycles: 2,                                         // how many times the input range runs. Or input: t => u, or input: [[0, 0], [5, 300], [12, 720]]
  controls: { key: 0 }, loop: true,
  camera: [                                          // [seconds, where it is, what it looks at]
    [0,  { eye: [220, -300, 160], to: [0, 0, 60], lens: 45 }],
    [4,  { eye: [40, -70, 90],    to: [0, 0, 70], lens: 28, blur: 0.4 }],
    [7,  { eye: [0, -8, 75],      to: [0, 20, 70], lens: 20, lamp: 0.6, roll: 12 }],
  ],                                                 // the camera glides through these and, with loop, back to the first
}
```

`lens` is in mm on a 24 mm high frame: 20 is wide, 50 is natural, 85 is close. `blur` is depth blur, 0 to 1. `lamp` is a soft light carried by the camera, for flights inside a machine.

## Always in this order

```bash
node "SKILL/scripts/check.mjs" gearbox                    # includes the camera: empty frames, flying through metal, a jump at the loop
node "SKILL/scripts/film.mjs" gearbox --preview           # 24 small pictures in seconds, no Blender
node "SKILL/scripts/film.mjs" gearbox --test 5            # 5 real frames and a time estimate
node "SKILL/scripts/film.mjs" gearbox                     # everything, then out/film/real.mp4
```

Open `out/film/preview.png` and `out/film/real-test.png` and look. Tell the person the estimate before a long render, and run it in the background. You can stop it and start again: finished frames stay. After you change the machine or the camera, add `--again`, or old and new frames will mix.

**Skin off.** `--look mesh` draws glowing edges and `--look clay` plain grey, with the same camera. Cut from one to the other in an edit and they line up frame for frame.

**No Blender?** `--engine bloodshot` exports SI-metre Bloodshot MetalRT camera keyframes (`out/film/bloodshot-flight.json` + `out/film/cutaway_shot.blood`, backed by the tested Blood package in `bloodshot/`), renders the cutaway flight, and runs `bloodshot qa` (WCAG 2.3.1 flash safety, picture health and `--seam` loop closure) when `bloodshot` is installed. `--engine browser` draws the film with the page's own viewer alone. Films of light (`field`) use `browser` or `bloodshot`.

**Faster:** `--engine eevee`, `--samples 16`, `--scale 50`. **One Blender at a time.** Two at once can run a laptop out of memory.

## One unbroken flight

A single camera move with no cuts is what makes these films hold attention.
- **Give the camera a reason.** Follow one thing: a drop of fuel, the push from the pedal, a ray of light. The viewer always knows where they are.
- **Start on something that moves**, close. Never on a slow approach to a still object.
- **Go through a real opening.** Fly in by the inlet, a window in the housing or between two gears. Walls that slide past make speed.
- **Change scale two or three times.** Whole machine, inside, one detail, and out.
- **Time it to the machine.** Arrive as something happens: the spark, the shift, the click. Slow the input there with `input` keys, so the event lasts long enough to see.
- **End where you began**, so it loops.

## Faults we have made, so you do not have to
- Half a second of empty studio while the camera left the machine. Now checked.
- A small jump at the loop. The last camera must equal the first, and the input must cover whole cycles. Now checked.
- Lamps visible as white dots inside glass. The studio's lamps are now hidden from the camera.
- Fire so bright it was a white patch. Keep `level` near 0.5 for a flame that fills the view, near 1 for one far away.
- Inside shots too dark. Use `lamp: 0.3` to `0.8` rather than raising the whole exposure.
- A long render of a film nobody had looked at small. That is what `--preview` is for.
