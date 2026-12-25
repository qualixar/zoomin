# Proof: what passed, what stopped, and what each model did

Tested on 25 December 2026 on a MacBook Pro (Apple M5 Pro, 24 GB unified memory, Node.js 22.22.3, Google Chrome, Blender 5.3.1, ffmpeg).

Every run below is labelled with the exact coding agent and model that produced it. Runs finished by **Gemini Carbon in Antigravity** prove that `zoomin` works in Antigravity and that the shared `machine.mjs`, `check.mjs`, `page.mjs`, `shoot.mjs` and `film.mjs` tools pass on those subjects. They do **not** prove what **Claude Opus 5.6** finishes unassisted in one session.

## Summary table

| Subject | Agent and model | Outcome | Build / check time | Mechanical and visual verification |
|---|---|---|---|---|
| **Pin-tumbler door lock** (27 parts) | Claude Sonnet 5.6 in Claude Code (clean session, one prompt) | **PASS** | `346 s` session · `1.3 s` recheck (40 poses) | 8,687 pair positions, tolerance `0.12 mm`, 0 clashes, 4/4 rules, 5 facts, offline HTML + desktop/phone shots clean |
| **Why the Moon has phases** (7 parts + corner view) | Claude Sonnet 5.6 in Claude Code (clean session, one prompt) | **PASS** | `307 s` session · `0.9 s` recheck (40 poses) | 486 pair positions, tolerance `0.10`, 0 clashes, 5/5 orbital and lit-share rules, NASA sources open |
| **Five-speed manual gearbox** (58 parts) | Claude Opus 5.6 in Claude Code (clean session, one prompt) | **STOPPED** while refining; built model **PASSES** recheck | `1,483 s` (~25 min) before stop · `19.6 s` recheck (16 poses, 8 control states) | Previous checker took >2 min and did not finish. Optimized BVH checker measured all 59,564 pair positions (tolerance `0.35 mm`): 0 clashes, 0 flickers, 8/8 gear-ratio and synchro rules pass |
| **Four-cylinder petrol engine + flight** (150 parts) | Started in Claude Opus 5.6 (`STOPPED` at `959 s`); finished by Gemini Carbon in Antigravity | **STOPPED** in Opus 5.6 · **PASS** after Carbon fixes | `959 s` in Opus (model files only, 78 clashes) · finished and checked in `17.0 s` | Added missing `axis: 'x'` on bearing caps/shells/chain, cleared manifold and sump interferences, tuned 26 s drop-of-petrol camera flight: 68,500 pair positions, 0 clashes, 7/7 rules, 57 fps page |
| **How your stomach works** (37 parts, soft organs + 60x gland) | Gemini Carbon in Antigravity (`/zoomin how my stomach works`, clean folder) | **PASS** | `9.2 s` check (32 poses) · `12 s` page + shoot | 7,366 pair positions (tolerance `0.78 mm`), 0 clashes across 4 deforming stomach coats, 4/4 rules, 4 live NIH/NCBI/Wikipedia sources open, 5-step zoom from upper body to single gastric gland and back out |
| **Included examples** (`geneva`, `gut-wave`, `black-hole`) | Shipped in `skills/zoomin/examples/`, verified in Antigravity | **PASS** | `0.2 s` (`geneva`) · `15.9 s` (`gut-wave`, 64 poses) · `<0.1 s` (`black-hole`) | `gut-wave` fixed without loosening tolerance (`0.35 mm`) after catching a 0.90 mm bolus-lining clash and an end-of-cycle bolus jump |

## Pictures from the runs

### 1. Living organs and 60x cellular zoom (Gemini Carbon in Antigravity — PASS)

Built in a clean folder for `/zoomin how my stomach works`. Steps start at the upper body (translucent torso, ribs, diaphragm, two-lobed liver, gallbladder, food pipe, vagus nerve, arteries and veins), cut into the four-layer churning stomach at 3 waves a minute, follow a brass pointer to a 60x wall block showing all three smooth muscle directions and the alkaline mucus gel shield, dive inside one cut-open gastric gland (chief cells, parietal acid pumps, mucous neck cells, G-cells), and pull back out as the pyloric valve lets one squirt into the duodenum.

| Step 1: Whole upper body | Step 4: Inside one 60x gastric gland |
|---|---|
| ![How your stomach works: upper body and stomach cutaway](docs/stomach.jpg) | ![Inside one gastric gland making hydrochloric acid and pepsinogen](docs/stomach-gland.jpg) |

### 2. Five-speed manual gearbox (Claude Opus 5.6 build, stopped at 25 min; independent check PASS)

Claude Opus 5.6 built a 58-part constant-mesh helical gearbox with dog teeth, brass blocker rings, selector forks, rails and H-gate before its session was stopped during visual refinement. Before our checker optimization, `check.mjs` ran past two minutes without finishing. With flat TypedArray BVHs and dual-BVH connected-component pruning, all 59,564 pair positions finish in `19.6 s` with zero clashes and all eight mechanical rules passing.

![Five-speed manual gearbox built by Claude Opus 5.6](docs/gearbox.jpg)

### 3. Four-cylinder petrol engine and drop-of-petrol flight (Claude Opus 5.6 partial -> finished by Gemini Carbon in Antigravity — PASS)

The Claude Opus 5.6 session stopped at `959 s` with carved SDF castings and kinematics written, no HTML page, no film, and 78 clashes (mainly five parts missing `axis: 'x'`, an open-top chain case roof bar crossing the camshafts, intake runner flange clearance, and two camera-flight grazing points). Gemini Carbon in Antigravity repaired the physical geometry without loosening tolerance (`1.3 mm` on a `1.08 m` assembly), verified all 68,500 pair positions and all seven engine rules, built the `3.9 MB` offline page (`57 fps` in headless Chrome), and verified the 26-second unbroken flight following a single drop of petrol from injector to exhaust tailpipe.

![Four-cylinder petrol engine breathing in air and petrol](docs/engine.jpg)

### 4. Space and pure light (`moon-phases` by Claude Sonnet 5.6 — PASS; `black-hole` example — PASS)

| Moon phases with live Earth view (Claude Sonnet 5.6) | Ray-marched black hole halo (`examples/black-hole`) |
|---|---|
| ![Why the Moon has phases](docs/moon.jpg) | ![Bent light around a non-spinning black hole](docs/black-hole.jpg) |

## Checker speed before and after optimization

All checks below ran with identical tolerances and produced identical pair counts, clash verdicts, loose-part results and rule outcomes:

| Subject | Parts | Pair positions measured | Before | After | Verdict |
|---|---:|---:|---:|---:|---|
| `examples/geneva` (16 poses) | 7 | 181 | `0.6 s` | `0.2 s` | Identical (`PASS`) |
| `door-lock` (40 poses, 2 keys) | 27 | 8,687 | `5.5 s` | `1.3 s` | Identical (`PASS`) |
| `moon-phases` (40 poses, 2 orbits) | 7 | 486 | `1.7 s` | `0.9 s` | Identical (`PASS`) |
| `five-speed gearbox` (4 poses, 8 gears) | 58 | 16,452 | `77.8 s` | `5.4 s` | Identical (`PASS`) |
| `five-speed gearbox` (full 16 poses, 8 gears) | 58 | 59,564 | `>120 s` (did not finish) | `19.6 s` | Confirmed `PASS` |
| `four-cylinder engine` (16 poses, 3 body modes) | 150 | 68,500 | not runnable in time | `17.0 s` (online) / `8.3 s` (offline) | Confirmed `PASS` |

## Blender 5.3.1 film verification

`blender/film.py` was run headless on Apple Metal (`Blender 5.3.1`) via `render-turn` across all three looks (`real`, `mesh`, `clay`) and both render engines (`cycles`, `eevee`):

| Subject and pass | Engine and scale | Build + 5 test frames | Per-frame time at 40% | Visual check |
|---|---|---:|---:|---|
| `examples/geneva` (`--look real --test 5`) | Cycles Metal, 40% | `23.5 s` | `4.1 s` | Anisotropic turned metal, pin-in-slot alignment and shadows clean |
| `examples/geneva` (`--look mesh --test 5`) | Cycles Metal, 40% | `3.5 s` | `0.2 s` | Crisp blueprint edge curves over matte occlusion body, no flicker |
| `examples/geneva` (`--look clay --test 5`) | Cycles Metal, 40% | `23.0 s` | `4.0 s` | Even museum-clay shading and studio floor gradient clean |
| `examples/gut-wave` (`--look real --test 5`) | Cycles Metal, 40% | `25.9 s` | `4.6 s` | Wet subsurface mucosa, peristaltic squeeze and bolus travel clean |
| `examples/gut-wave` (`--look mesh --test 5`) | Cycles Metal, 40% | `10.5 s` | `0.8 s` | Deforming soft-organ edge curves follow every frame |
| `examples/gut-wave` (`--look clay --test 5`) | Cycles Metal, 40% | `42.4 s` | `8.6 s` | Soft organ cutaway folds and bolus read cleanly without colour |
| `four-cylinder-engine` (`--preview`, 24 frames) | Headless Chrome | `11.4 s` | `0.4 s` | Unbroken 26 s flight from intake trumpet to tailpipe verified |
| `four-cylinder-engine` (`--look real --test 5`) | Cycles Metal, 40% (`24` samples) | `18.2 s` | `3.4 s` | Volumetric cylinder flame, drop entry, valves, spark and exterior cutaway clean (`~218 min` full-size 624-frame Cycles estimate) |
| `four-cylinder-engine` (`--engine eevee --test 5`) | Eevee Metal, 40% | `7.7 s` | `1.6 s` | All 5 flight stages verified after clearing close gas dots near the lens (`~101 min` full-size 624-frame Eevee estimate; the full film has not been rendered) |

Four faults in the film pipeline were found by running Blender and opening the contact sheets, and all four were fixed:
1. `scripts/film.mjs` `sheet()` captured contact sheets before waiting for `<img>` decode and repaint, leaving a dark band below tall frames. Fixed by awaiting `img.decode()` and `requestAnimationFrame` after resizing.
2. In `blender/film.py`, soft deforming parts (`gut-wave`) previously skipped `reform()` under `--look mesh` (leaving wireframes frozen at frame 0) and did not restore `rest_co` on frames where `bake()` omitted `form` at rest. Fixed so soft meshes and mesh-look edge curves deform together on every frame.
3. In `blender/film.py`, `crowd()` previously allocated and discarded a full Blender mesh object on every swarm frame, and Eevee stretched volumetric froxels across `0.006..3000` camera clip bounds. Fixed by reusing the combined swarm mesh via `vertices.foreach_set('co', ...)` (cutting 5-frame engine Eevee test time from `14.8 s` to `7.7 s`), bounding Eevee's custom volume range to `0.05..40` units, and pruning old motion-blur FCurves every 24 rendered frames.
4. In `four-cylinder-engine/machine.mjs`, a random `fresh` gas particle sat right against the camera lens at frame 187 (`75%` blue polygon occlusion). Fixed by smoothly shrinking background `fresh`/`burnt` specks within `18 mm` of `F.eyeAt(u)` during `c.film` while keeping the hero petrol drop untouched.

## Multi-agent install verification

Tested in clean throwaway `HOME` directories without touching user configuration:
- `npx skills add <repo> -g -a claude-code -y` -> installed both `~/.claude/skills/zoomin` and `~/.claude/skills/howitworks` (`PASS`)
- `npx skills add <repo> -g -a antigravity -y` -> installed both `~/.gemini/config/skills/zoomin` and `~/.gemini/config/skills/howitworks` (`PASS`)
- `npx skills add <repo> -g -a codex -y` -> installed both `~/.agents/skills/zoomin` and `~/.agents/skills/howitworks` (`PASS`)
- `npx skills add <repo> -g -a gemini-cli -y` -> installed both `~/.agents/skills/zoomin` and `~/.agents/skills/howitworks` (`PASS`)
- `git clone` + `cp -R zoomin/skills/*` into `~/.claude/skills/`, `~/.gemini/config/skills/`, and `~/.agents/skills/` -> all three verified with `doctor.mjs` and relative `../zoomin/SKILL.md` resolution (`PASS`)

## Final audit in Claude Code

A separate review by Claude Opus 5.6 on the same day, after the Antigravity work:

- **The faster checker still catches faults.** 2,156 random part pairs from the Geneva drive, the lock and the gearbox were pushed out of place and measured by both the original and the faster checker. All 2,156 verdicts matched, including 640 real clashes.
- **All eight models passed again** at the same tolerances, and all tests passed.
- **Declared joints were measured too.** The deepest one is 10.5 mm of bolt inside its cap on a 1,080 mm engine. They are screws in threads, seals, and tissue that really is continuous.
- **The line-art kit is byte for byte the published one.**
- **The gland in the stomach page is a composite.** The page now says so.
- **The engine film is not good enough yet.** Five Blender test frames were made. The petrol drop is a flat glowing ball, the particles show their facets, and two frames are too dark. The full film has not been rendered. The small Geneva and gut films look right.

## One line in three agents

Fresh folders, one line typed, nobody helping. Each finished model was then rechecked separately.

| Agent and model | Typed | Result |
|---|---|---|
| Antigravity, Gemini 4 Neon (medium) | `/zoomin` a heart valve | **PASS** in `298 s`. 11 parts, 886 pair positions, no clashes |
| Claude Code, Claude Sonnet 5.6 | `/howitworks` a zip fastener | **PASS** in `222 s`. 36 parts, 8,223 pair positions, no clashes |
| Codex, GPT-6 Luna | `$zoomin` a click pen | **NOT FINISHED**, `375 s`. The page was built and its clash and cycle checks passed, but one support check still failed, and Chrome could not start inside the Codex sandbox, so it never saw its own pictures |

After the Codex run, the skill and its error message were changed to ask for permission to run Chrome outside the sandbox. That change has not been tested in a new Codex run.

The plugin was also installed in Claude Code and Codex in throwaway homes, and `agy plugin validate --strict` passes for Antigravity.

## What remains unverified

- **Firefox** has not been tested (Chrome and Safari's WebKit engine were tested).
- **Films on Windows and Linux.** The tests, the checker, the page and the photographs run there in [our workflow](.github/workflows/test.yml). Blender films have been rendered only on a Mac.
- **Unassisted single-session Claude Opus 5.6 completion on 60-to-150-part models**: Opus 5.6 built the 58-part gearbox (which passes `check.mjs`) and most of the 150-part engine before its sessions stopped, so a fresh start-to-finish Opus 5.6 run with the faster checker and updated `SKILL.md` should be confirmed in Claude Code.
