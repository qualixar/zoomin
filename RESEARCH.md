# Research: what already exists, and what we take from it

Checked on 25 December 2026 for **zoomin** (and its second command, **/howitworks**). Stars and dates come from the GitHub API. Licences were read from each repository's own LICENSE file. "Ran it" means it was run on a Mac (M5 Pro, Node 22, Blender 5.3.1) for this review.

## Used in this skill

| Source | Commit | Licence | What we checked | What we take | What we leave |
|---|---|---|---|---|---|
| [wheresryan22/anatomy](https://github.com/wheresryan22/anatomy), 33,029 stars | `1482e846`, 18 Oct 2026 | MIT, (c) 2026 Ryan | Ran it. Built the dial gauge, audited the rocket engine (267 solids, 1.7 million overlaps, passed), 270 test files green once React is installed | Its kit, scripts and guides, unchanged, as our line-drawing route in `figure/anatomy/`. The idea that the object is the explanation | Its gallery publishing script, large PDF and HTML examples, name and look |
| [mrdoob/three.js](https://github.com/mrdoob/three.js) r188 | npm `three@0.188.0` | MIT, (c) 2010-2026 three.js authors | Ran it | Bundled into `vendor/` so a finished page opens with no internet | Everything the viewer does not call |

## Learned from, nothing copied

| Source | Commit | Licence | Useful lesson |
|---|---|---|---|
| [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills), 7,397 stars | `04fbfe6f`, 22 Dec 2026 | MIT | Ran its tools. Best current notes on what changed in Blender 5.x. One headless process per job, results as JSON, reopen the output before saying it worked |
| [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills), 5,643 stars | `9dd1234d`, 23 Dec 2026 | MIT | Lists what three.js r160 to r188 removed or renamed, which is where models most often write code that no longer runs |
| [andrewalumkal/VisualLearning.Skill](https://github.com/andrewalumkal/VisualLearning.Skill), 306 stars | `14799af2`, 23 Oct 2026 | MIT | Teach the basics first, put sources on the page, label every simplification |
| [cth9191/animate](https://github.com/cth9191/animate), 3,120 stars | `7e5eb56f`, 5 Oct 2026 | MIT | Same frame number, same picture, always. Look at small test tiles before a long render |
| [elvarofficial/teardown](https://github.com/elvarofficial/teardown), 5,432 stars | `a91262ac`, 25 Nov 2026 | MIT | **The strongest rival.** A 3D page of a real machine that comes apart, with its film recorded from the same browser code and its maths kept in one place. Lesson: a machine imagined from a sentence comes out generic, so study a cutaway drawing or photo of a real one first |
| [Moh4696/inkworks-skill](https://github.com/Moh4696/inkworks-skill), 1,177 stars | `8769b7d4`, 25 Nov 2026 | MIT | One small file for each machine, drawn like an engineering sheet. Lesson: phase boundaries must come from the physics, never from a neat split |
| [Nyxera0x/cutaway](https://github.com/Nyxera0x/cutaway), 677 stars | `5d8f1c6e`, 6 Nov 2026 | MIT | The closest neighbour: builds a robot animal from one picture and films it opening up. Its goal is matching a look, not showing how a real machine works, and it has no mechanical check. Lesson: a dense core behind separate plates with gaps reads as real, a smooth shell reads as a toy |
| [nicobailon/visual-explainer](https://github.com/nicobailon/visual-explainer), 11,919 stars | `916b2121`, 25 Nov 2026 | MIT | One self-contained HTML file is the easiest thing to hand over |

## Looked at and set aside

| Source | Why |
|---|---|
| [scottstts/Threejs-Awesome-Graphics-Agent-Skills](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills), 1,160 stars, `9384ecd3` | The LICENSE file says MIT, but its own third-party notice lists GPL-3.0 material and one source with "no license observed", treated as MIT "by project rule". Not safe to redistribute from |
| [MiniMax-AI/skills](https://github.com/MiniMax-AI/skills) `shader-dev`, `02853d88` | MIT, but 49 files refer to Shadertoy and none says where its code came from. Origin unclear, so nothing is copied |
| [ahujasid/mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) (was `blender-mcp`), 41,190 stars | GPL-3.0, so its code cannot go into an MIT skill. It also needs a live Blender window, and we want headless |
| [ProfRino/Blender-MCP-Assembly-Skill](https://github.com/ProfRino/Blender-MCP-Assembly-Skill), 122 stars | No licence |
| [earthtojake/text-to-cad](https://github.com/earthtojake/text-to-cad), `505e299a` | MIT and good for parts you will manufacture. That is a different job from explaining |
| [Yusuke710/manim-skill](https://github.com/Yusuke710/manim-skill), 252 stars | MIT. Strong for mathematics, not for machines |

## Where zoomin stands

What others already do well, so we do not claim it: 3D machine pages that come apart (Teardown, Inkworks), one model behind both a page and a browser-recorded film (Teardown), audited line drawings (Anatomy).

What we did not find together in the skills we read, after searching their files for it:

1. **An automatic 3D geometry check across rigid parts and soft living organs.** Teardown tells the agent to fix collisions by moving parts, but does not measure them. Inkworks tests its page for errors, not the 3D solids. Anatomy measures its 2D drawings, not a turning or deforming 3D model or a camera flight. `zoomin` measures every pair of parts (including soft `organ`, `blob` and `deform` shapes that change form at each step of the cycle), finds parts that nothing holds, checks coplanar face flicker, verifies the camera does not clip walls or stare at empty air, and runs the subject's own mathematical or physiological rules.
2. **Living things, machines, space and light in one format.** Soft tubes with travelling waves (such as peristalsis in the gut or stomach), multi-layer anatomical cutaways, involute gear trains and ray-marched light fields all live in `machine.mjs`.
3. **One file for the offline web page and for Blender.** Browser-recorded films are fast, and `zoomin` offers that fallback, while its main film route bakes exact per-frame transforms and soft-mesh vertex forms from `machine.mjs` into headless Blender 5.2+ (`real`, `mesh` and `clay` passes that match frame for frame).
4. **Opening the sources.** Several skills ask for sources. `check.mjs` fetches each URL to check that the page actually exists.
5. **Two commands (`/zoomin` and `/howitworks`) across coding agents**, with the route (page, living cutaway, field, film or drawing) chosen automatically.

This is a statement about the skills listed here on the date above, not about everything that exists.

## Facts about agents and models used in the guides

- The open Agent Skills layout (`skills/zoomin/SKILL.md` and `skills/howitworks/SKILL.md`) installs both commands at once via `npx skills add`: into `~/.claude/skills/` for Claude Code (`-a claude-code`), `~/.gemini/config/skills/` for Antigravity (`-a antigravity`), and `~/.agents/skills/` for Codex (`-a codex`) and Gemini CLI (`-a gemini-cli`). Keep `SKILL.md` under 500 lines and `description` within 1,024 characters so every harness loads it cleanly. [Claude Code skills](https://code.claude.com/docs/en/skills)
- Claude Opus 5.6 was released on 21 December 2026. On visual work and 3D scenes it "keeps its work simple unless you ask for more". Adding "Make visuals look better." improved most visuals in Anthropic's testing and used about 15 to 40 percent more output tokens. [Prompting Claude Opus 5.6](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6)
- Multimodal agents (Claude Opus 5.6 and Sonnet 5.6, Gemini Carbon and Neon in Antigravity, Codex, and Gemini CLI) read the PNGs saved by `shoot.mjs` and `film.mjs`, which lets them inspect and fix their own framing, labels and renders. [Opus 5.6 model page](https://platform.claude.com/docs/en/models/opus-5-6/overview)
