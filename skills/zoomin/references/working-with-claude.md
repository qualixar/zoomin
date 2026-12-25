# Getting the best from your model here

Notes for the person as much as for the agent. Facts about Claude were checked against Anthropic's pages on 25 December 2026; look again if you read this much later.

## Models and tools

- **Claude Opus 5.6 (Claude Code).** Anthropic lists long agentic coding and vision-heavy work among its strengths ([model page](https://platform.claude.com/docs/en/models/opus-5-6/overview)). On 3D and visual scenes it keeps its first draft simple unless asked for more: adding `"Make visuals look better."` improved most visuals in Anthropic's tests and used about 15 to 40 percent more output tokens ([prompting guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6)). Step 6 of `SKILL.md` asks for you, and you can ask again.
- **Gemini Carbon (Antigravity).** Strong on 3D geometry, exact gear trains, linkages, soft-organ splines and diagnosing millimetre clashes or cycle-seam faults from `check.mjs`. Use it when a mechanism or cutaway has tight clearances or many moving parts.
- **Gemini Neon (Antigravity) and Sonnet 5.6 (Claude Code).** Fast and clear for students, teachers and everyday `/zoomin` or `/howitworks` explainers. Let them finish the core working model first, pass `check.mjs`, look at `out/look/`, and add one group of detail at a time.
- **Codex and Gemini CLI.** Use the exact same scripts (`new.mjs`, `check.mjs`, `page.mjs`, `shoot.mjs`, `film.mjs`) and inspect every saved PNG in `out/look/` with the image reader before handing the page over.

## For students and teachers

- **Lead with the plain name**, then put the technical term in brackets: `folded lining (mucosa)`, `slotted wheel (Geneva wheel)`.
- **Answer the common mistake visually.** Most learners think the Earth's shadow causes Moon phases, that engine pistons all fire together, or that the stomach is a still bag of acid. Frame the steps so the real cause is obvious before they read the caption.
- **Keep something from the previous scale in view** on every zoom step, and come back out on the last step so no one gets lost inside.

## Patterns that make this work

1. **One small model drives everything.** Page, motion, readouts, drawing and Blender film read the same `machine.mjs`. A mistake shows up everywhere at once, so it gets caught.
2. **Test the maths before the picture.** Finding out from a render that a ratio or clearance is wrong costs an hour. Finding out from `check.mjs` costs seconds.
3. **Always open the pictures.** A passing script only proves the geometry does not collide. Only looking at `out/look/*.png` tells you a label hides the part, a camera missed the action, or a shape still looks like a plain cylinder.
4. **Small before long.** `--preview`, then `--test 5`, then the full film.
5. **One heavy job at a time.** Two Blender renders together take longer than one after the other and can exhaust memory.
6. **One change, then check.** Three changes and one failure means three suspects.

## Things to say to the agent

- "Make visuals look better. What does a real one have that this does not?"
- "Zoom in on the part that does the real work and explain it for a 14-year-old."
- "Show me what happens when this part fails or wears out."
- "I think step 3 is wrong. Check it against a textbook or primary source."
- "Now make the film. Follow one drop of petrol from inlet to exhaust."
