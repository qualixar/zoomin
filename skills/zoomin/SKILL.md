---
name: zoomin
description: Shows how anything works by building it in 3D and going inside. Name a part of the body (stomach, heart, eye), a living thing or cell, a machine (engine, gearbox, door lock), something in nature or space (volcano, the Moon's phases, a black hole), or an idea, and get a page you can turn, run, take apart and look into, that opens without the internet. The same model can become a Blender or Bloodshot (Blood MetalRT) film with one unbroken camera flight, or an exact line drawing. The model is measured before it is drawn, and its numbers and motion come from one place. Use when someone asks "how does X work", "what happens inside X", "zoom in on", "show me", "visualise", "explain visually", "make a 3D model of", "cutaway", "exploded view", "simulate", or wants a figure, an interactive explainer or a film of a body part, process, machine or physical effect. Also reached by /howitworks.
license: MIT
compatibility: Needs Node.js 22 or newer. Chrome, Edge or Chromium lets it check its own pictures. Films use Blender 5.2+, Bloodshot (Blood MetalRT, optional) or the browser viewer, plus ffmpeg. Works in Claude Code, Antigravity, Codex, Gemini CLI, and any agent that can run commands and read images.
---

# Build the thing, measure it, then show it

It can be anything with an inside: a stomach, a gearbox, a volcano, a cell, the space round a black hole. You describe it once, in one file called `machine.mjs` (we say "machine" for all of them): its parts, how they move, the numbers, the explanation and the sources. A page, a film and a drawing are all made from that file, so they always agree.

`SKILL` below means the folder this file is in: `${CLAUDE_SKILL_DIR}` in Claude Code, or the folder path you read this `SKILL.md` from in Antigravity, Codex, Gemini CLI and other agents.

## Pick the route yourself

| The person wants | Route | Read first |
|---|---|---|
| To understand something, or did not say | **Page**: 3D, turns, runs, comes apart. Always make this first | `references/machine.md`, `references/look.md` |
| Light, space, waves, fields, something with no solid parts | **Page with a field**: one shader inside the same page | `references/field.md` |
| A video, a reel, a cinematic shot | **Page first, then film** from the same file | `references/film.md` |
| A figure for a paper, blog, slide or print | **Drawing**: the page's Drawing view if that is enough, else the exact line-art kit | `references/figure.md` |

Living things use the same page with soft shapes: `references/living.md`.

Do not ask which route. Ask a question only if two readings would give two different machines (a car's gears or a bicycle's?), and then only one.

## Zoom in

This is what the skill is named after, and how it teaches. Start with the whole thing where it lives, then go inside in two to four jumps, each to the part that answers the next question.

> the body with the stomach in it → the stomach cut open, churning → its folded wall → one gland making acid

> the car's engine running → one cylinder cut open → the spark → the fire pushing the piston

Each jump is a step with its own camera (`eye`, `to`), and the last step comes back out. The person must always know where they are, so keep something from the level before in view.

## The work, in order

**1. Say one sentence, then start.** "I'll build a working five-speed gearbox you can shift, as a page that opens in your browser." No plan document, no menu.

**2. Get the truth.** Look up how the real thing works before modelling it. Open at least one page you will name as a source. Write down the real numbers (teeth, lengths, angles, speeds), the one idea the person must leave with, and what you will simplify. `references/truth.md`.

**3. Start the folder and write the machine.** Work in the person's current folder, never inside SKILL.

```bash
node "SKILL/scripts/new.mjs" door-lock     # makes ./door-lock with a small working example
```

Rewrite `door-lock/machine.mjs`. First only the parts that explain the idea, with the right motion. Use the kit for gears, cranks, cams, linkages, organs and waves: it already does the maths. `references/machine.md` has every field and function, so there is no need to read the code in `kit/`, `page/` or `scripts/`.

**4. Measure it.** Fix the machine until this passes. Never quieten a failure by loosening the tolerance or calling parts `joined` when they are not.

```bash
node "SKILL/scripts/check.mjs" door-lock
```

**5. Build the page, photograph it, look.**

```bash
node "SKILL/scripts/page.mjs" door-lock
node "SKILL/scripts/shoot.mjs" door-lock
```

Open the pictures in `door-lock/out/look/` with your image reader, at least every step, `view-apart` and `phone`. Passing the script is not enough. In a sandbox (Codex by default) Chrome may refuse to start: ask to run this one command outside the sandbox, and do not hand over a page you have not looked at without saying so. Ask of each one: would a stranger name this object? Can they see the part the text talks about? Is anything floating, buried, too dark, plain or cut off?

**6. Make it better, once the idea is right.** Make visuals look better. The first version is always too simple: a real machine has a housing, bolts, ribs, bearings and a base, and a real organ has folds, vessels, layers and neighbours. Add what a real one has, one group at a time, and run steps 4 and 5 again. `references/look.md` says what separates a toy from the real thing.

**7. Hand it over.** Give the path to `out/index.html` and open it for them if you can (`open` on a Mac, `xdg-open` on Linux, `start` on Windows). Say in two or three sentences what they can do with it, what you simplified, and anything you could not check. Then offer the next step in one line: a film, a drawing, or one more part.

## Rules

- **The motion comes from the model.** Every moving part is placed by `pose()`, and every number on screen by `readouts()`, from the same functions. Never animate something "to look right".
- **Never fake a result.** If a check fails and you cannot fix it, say so in the hand-over. If you could not open a source, mark the claim `assumed`.
- **Copy no one's design.** Build the general machine, not a brand's product, logo or artwork.
- **One heavy render at a time**, and only after the preview and the test frames look right.
- **Keep the person's folder clean.** Everything you make goes in the machine's own folder.
- If Node is missing or too old, or something will not start, run `node "SKILL/scripts/doctor.mjs"`.

## What is where

| Folder | What it is |
|---|---|
| `kit/` | Shapes, mechanisms, materials, the machine format. Copied into each new machine |
| `scripts/` | `new`, `check`, `page`, `shoot`, `film`, `doctor` |
| `examples/` | `geneva` (parts), `gut-wave` (living), `black-hole` (light). Read the nearest one before you write |
| `figure/anatomy/` | The line-art kit by Ryan (MIT), kept as it was published |
| `references/` | One guide for each route, and `working-with-claude.md` on getting the best across Opus 5.6, Carbon, Neon and Codex |
