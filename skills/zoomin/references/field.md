# Pictures made of light

Use a field when the thing has no solid parts: a black hole, a rainbow, sound waves, a magnetic field, a star, a flame on its own. If it has solid parts too, build the parts and keep the light for `lamp`, `ember` or `effect: 'fire'`.

Everything else in `machine.mjs` stays the same: input, controls, readouts, steps, rules, facts. Leave out `parts`. See `examples/black-hole/machine.mjs`.

```js
field: {
  size: 20,                    // how big the scene is, in your unit
  samples: 2,                  // 1 fast, 4 smooth
  start: { bend: 1 },          // control values for the first compile
  uniforms: (u, c) => ({ bend: c.bend, clock: u }),   // numbers, or lists of 2 to 4 numbers
  glsl: `vec3 light(vec3 eye, vec3 dir){ ... return colour; }`,
}
```

You write one function: the light that arrives at `eye` from direction `dir`. The person can turn the camera, so it must work from everywhere. Given to you: `time`, your uniforms, `noise(vec3)`, `clouds(vec3)` and `starlight(vec3 dir)`. Set the first camera with `look: { at: { eye: [...], to: [...] }, fov: 40 }`.

- **Follow the physics, then colour it.** Step along the ray and add up light. State the formula in a comment with its source.
- **Bound every loop**, and stop early when the ray has left or the light is used up. 100 to 400 steps is normal.
- **Take small steps where things change fast** and large ones where they do not.
- **Let every term fade to zero** before an edge. A hard cut shows as a line.
- **Give the person a switch** that turns the key effect off. Seeing the halo vanish when light stops bending explains more than any text.
- **Write your own code.** Shadertoy's default licence does not allow commercial use, so do not paste from there. Formulas are free to use.
- Check it from the side, from above and very close. `shoot.mjs` only sees the front.
