# Design

**Goal.** A person types one line, such as `/zoomin how my stomach works` or `/howitworks how a gearbox works`. They get a file that opens, shows the thing working from the outside in, and is measured before they see it.

**Scope.** Anything with an inside or a process: bodies and cells, nature and space, machines, waves and light. We call the single source file `machine.mjs` for all of them.

**One idea.** `machine.mjs` describes the subject once: rigid or soft parts (or a light field), how they move or deform, readouts, zoom-in steps, rules and sources. Every route reads that one file.

| Route | Output | Needs | First result |
|---|---|---|---|
| Page (default) | One offline HTML file: turn it, run it, take it apart, see through outer coats, zoom inside | Node 22+ | Minutes |
| Living (same page) | Soft organs, folds and travelling waves (`organ`, `blob`, `deform`) measured at every pose | Node 22+ | Minutes |
| Field | Light, space, waves: a shader inside the same page | Node 22+ | Minutes |
| Figure | Quick Drawing view from the page, or exact SVG line art (`figure/anatomy/`) for print | Node 22+ | Minutes to hours |
| Film | One unbroken camera flight, real light, plus mesh and clay passes | Blender 5.2+, ffmpeg | Render time |

**Commands and agents.** One install gives two doors into the same skill: `/zoomin` and `/howitworks`. Built in the open Agent Skills format so it installs cleanly in Claude Code, Antigravity (Carbon and Neon), Codex and Gemini CLI.

**Truth gate.** `check.mjs` must pass before a route is finished: the cycle closes seamlessly (including soft deforming shapes), nothing passes through anything, nothing floats without a stated physical reason, no two faces fight on the same plane, every claim has an opened source, derivation or stated assumption, and the model's own rules hold.

**Look gate.** `shoot.mjs` photographs the page across the cycle, at every zoom-in step, taken apart, in Drawing and Mesh views, and on a phone screen. The agent opens those pictures and fixes what it sees.

**Not now.** General physics solvers, rigged characters, editing existing CAD assemblies, or publishing without explicit approval.
