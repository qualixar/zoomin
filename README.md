<p align="center">
  <a href="https://qualixar.github.io/zoomin/"><img src="assets/banner.webp" alt="zoomin: see how anything works, from the inside. A black hole, a gearbox, a stomach and one stomach gland, all made with the skill." width="100%"></a>
</p>

<h1 align="center">zoomin</h1>

<p align="center"><b>See how anything works, from the inside. Type one line in Claude Code, Codex or Antigravity and get a working 3D model you can turn, run, take apart and zoom into — plus unbroken camera-flight films in Blender or Bloodshot (Blood MetalRT).</b><br>human body · organs and cells · engines and gearboxes · locks and everyday objects · space and planets · light and waves · interactive 3D explainers · cutaways · exploded views · Blender &amp; Bloodshot MetalRT films · line drawings for teaching</p>

<p align="center">
  <a href="https://github.com/qualixar/zoomin/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/qualixar/zoomin?style=flat&color=FF5A1F"></a>
  <a href="https://github.com/qualixar/zoomin/releases"><img alt="Release" src="https://img.shields.io/github/v/release/qualixar/zoomin?color=FF5A1F"></a>
  <a href="https://github.com/qualixar/zoomin/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/qualixar/zoomin/actions/workflows/test.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-16130F"></a>
  <img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-FF5A1F">
  <img alt="Codex plugin" src="https://img.shields.io/badge/Codex-plugin-FF5A1F">
  <img alt="Antigravity plugin" src="https://img.shields.io/badge/Antigravity-plugin-FF5A1F">
</p>

<p align="center">
  <a href="https://qualixar.github.io/zoomin/"><b>Open the live gallery</b></a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#made-with-zoomin">Made with it</a> ·
  <a href="#commands-in-each-agent">Commands</a> ·
  <a href="#what-you-can-ask-for">What to ask</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#why-you-can-trust-the-picture">Trust</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="PROOF.md">Proof</a>
</p>

```text
/zoomin how my stomach works
```

<p align="center"><a href="https://qualixar.github.io/zoomin/live/stomach.html"><img src="docs/media/hero-stomach.webp" width="100%" alt="A 3D zoom from the upper body, into the churning stomach, through its wall and into one gastric gland that makes acid"></a></p>

<p align="center"><b>From the whole body to one gland.</b> The stomach churns, the camera goes through its wall, and stops where the acid is made. <a href="https://qualixar.github.io/zoomin/live/stomach.html">Open this model and turn it yourself</a>.<br><sub>Built by Gemini Carbon in Antigravity. The gland is a composite: in the body its yellow hormone cells sit mainly lower down in the stomach.</sub></p>

Most of us learned the stomach, the engine and the phases of the Moon from a flat picture with arrows. `zoomin` gives you the thing itself, working. Your coding agent reads real sources, builds a 3D model from code, measures it so that parts do not pass through each other or float, and hands you one HTML file. It opens in a browser without the internet, so you can send it to a student, a parent, a customer or a friend.

## Quick start

You need [Node.js](https://nodejs.org) 22 or newer, Chrome, Edge or Chromium, and one of these coding agents. Copy the line for yours:

```bash
# Claude Code
npx skills add qualixar/zoomin -g -a claude-code -y

# Codex
npx skills add qualixar/zoomin -g -a codex -y

# Antigravity
npx skills add qualixar/zoomin -g -a antigravity -y

# Gemini CLI
npx skills add qualixar/zoomin -g -a gemini-cli -y
```

Start a new session and type `/zoomin how my stomach works` (in Codex, `$zoomin how my stomach works`). That is all.

The skill is free. Your coding agent needs whatever plan or API key it normally uses.

## Made with zoomin

Every picture below is a recording of a live page. Click one to open the model, turn it, slow it down, switch its views and take it apart.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://qualixar.github.io/zoomin/live/gearbox.html"><img src="docs/media/gearbox.webp" width="100%" alt="How a five-speed gearbox shifts, a moving 3D cutaway made with zoomin"></a><br>
      <b><a href="https://qualixar.github.io/zoomin/live/gearbox.html">How a five-speed gearbox shifts</a></b><br>
      Move the stick yourself. The right gears lock and the output speed follows. 58 parts.<br>
      <code>/howitworks how a five-speed gearbox shifts</code><br><sub>Built by Claude Opus 5.6 in Claude Code</sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://qualixar.github.io/zoomin/live/engine.html"><img src="docs/media/engine.webp" width="100%" alt="Inside a petrol engine, a moving 3D cutaway made with zoomin"></a><br>
      <b><a href="https://qualixar.github.io/zoomin/live/engine.html">Inside a petrol engine</a></b><br>
      Air and petrol in, spark, fire, exhaust out. Four cylinders, 150 parts, all in step.<br>
      <code>/zoomin inside a petrol engine</code><br><sub>Started by Claude Opus 5.6, finished by Gemini Carbon in Antigravity</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://qualixar.github.io/zoomin/live/black-hole.html"><img src="docs/media/black-hole.webp" width="100%" alt="Why a black hole wears a halo, a moving 3D cutaway made with zoomin"></a><br>
      <b><a href="https://qualixar.github.io/zoomin/live/black-hole.html">Why a black hole wears a halo</a></b><br>
      Gravity bends the light from behind. Switch the bending off and the halo goes.<br>
      <code>/zoomin why a black hole wears a halo</code><br><sub>Included example</sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://qualixar.github.io/zoomin/live/heart-valve.html"><img src="docs/media/heart-valve.webp" width="100%" alt="How a heart valve stops blood leaking back, a moving 3D cutaway made with zoomin"></a><br>
      <b><a href="https://qualixar.github.io/zoomin/live/heart-valve.html">How a heart valve stops blood leaking back</a></b><br>
      The mitral valve filling, closing and holding against the squeeze.<br>
      <code>/zoomin how a heart valve works</code><br><sub>Built by Gemini Neon in Antigravity from one line, 298 seconds</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://qualixar.github.io/zoomin/live/moon.html"><img src="docs/media/moon.webp" width="100%" alt="Why the Moon has phases, a moving 3D cutaway made with zoomin"></a><br>
      <b><a href="https://qualixar.github.io/zoomin/live/moon.html">Why the Moon has phases</a></b><br>
      See it from space and from your own window at the same time.<br>
      <code>/zoomin why the Moon has phases</code><br><sub>Built by Claude Sonnet 5.6 from one line, 307 seconds</sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://qualixar.github.io/zoomin/live/door-lock.html"><img src="docs/media/door-lock.webp" width="100%" alt="How a door lock knows your key, a moving 3D cutaway made with zoomin"></a><br>
      <b><a href="https://qualixar.github.io/zoomin/live/door-lock.html">How a door lock knows your key</a></b><br>
      Try the right key, then the wrong one, and see which pin stops you.<br>
      <code>/howitworks how a door lock works</code><br><sub>Built by Claude Sonnet 5.6 from one line, 346 seconds</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://qualixar.github.io/zoomin/live/zip-fastener.html"><img src="docs/media/zip-fastener.webp" width="100%" alt="How a zip joins two rows of teeth, a moving 3D cutaway made with zoomin"></a><br>
      <b><a href="https://qualixar.github.io/zoomin/live/zip-fastener.html">How a zip joins two rows of teeth</a></b><br>
      The wedge and the squeeze inside the slider, cut open.<br>
      <code>/howitworks how a zip works</code><br><sub>Built by Claude Sonnet 5.6 from one line, 222 seconds</sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://qualixar.github.io/zoomin/live/swallow.html"><img src="docs/media/swallow.webp" width="100%" alt="How food moves when you swallow, a moving 3D cutaway made with zoomin"></a><br>
      <b><a href="https://qualixar.github.io/zoomin/live/swallow.html">How food moves when you swallow</a></b><br>
      A wave of muscle, squeezing behind the food and relaxing in front of it.<br>
      <code>/zoomin how swallowing works</code><br><sub>Included example</sub>
    </td>
  </tr>
</table>

There is a tenth in the [live gallery](https://qualixar.github.io/zoomin/): [how a film projector holds each frame still](https://qualixar.github.io/zoomin/live/film-projector.html). The source of every one is in [`examples/`](examples/) and [`skills/zoomin/examples/`](skills/zoomin/examples/).

## Commands in each agent

You get two commands that do the same job. Use whichever words are in your head: `zoomin` or `howitworks`.

| | Claude Code | Codex | Antigravity | Gemini CLI |
|---|---|---|---|---|
| **Type** | `/zoomin how a lock works` | `$zoomin how a lock works` | `/zoomin how a lock works` | `use zoomin to show how a lock works` |
| **Or** | `/howitworks a door lock` | `$howitworks a door lock` | `/howitworks a door lock` | `use howitworks for a door lock` |
| **Or just ask** | "show me how a lock works" | "show me how a lock works" | "show me how a lock works" | "show me how a lock works" |
| **See it in the list** | type `/` | type `/skills` or `$` | type `/` | ask "which skills do you have?" |
| **Pictures it checks** | works at once | say yes when it asks to run Chrome outside its sandbox | works at once | works at once |

### Install as a plugin

If you want your agent to manage updates, install the plugin instead of the `npx` line. You need one or the other, not both.

```bash
# Claude Code
claude plugin marketplace add qualixar/zoomin
claude plugin install zoomin@zoomin

# Codex
codex plugin marketplace add qualixar/zoomin
codex plugin add zoomin@zoomin

# Antigravity
agy plugin install https://github.com/qualixar/zoomin
```

Installed as a Claude Code plugin, the full names are `/zoomin:zoomin` and `/zoomin:howitworks`.

### Which model should I use?

Use the strongest one you have for a rich machine or organ. Smaller models do simpler subjects well: Claude Sonnet 5.6 made the door lock, the Moon and the zip from one line each, in four to six minutes. [PROOF.md](PROOF.md) says which model made what, how long it took, and which runs stopped.

## What you can ask for

| You type | What you get |
|---|---|
| `/zoomin how my stomach works` | The body, the churning stomach, its wall, and one gland making acid |
| `/zoomin how a volcano erupts` | A cutaway of the ground with the magma chamber, the pipe and the gas |
| `/howitworks how a door lock works` | A working lock with a right key and a wrong key to try |
| `/zoomin why the sky is blue` | A light model with a switch for the one thing that matters |
| `make a film of it, follow one drop of petrol` | One unbroken camera flight, rendered to MP4 |
| `give me a line drawing for my handout` | Clean technical line art as SVG |
| `add a slider for the engine speed` | The same page, with the new control wired into the motion |

**Time.** A simple subject takes a few minutes. A cutaway with 50 to 150 parts takes much longer, because the agent photographs every step, looks at its own pictures and fixes what is wrong.

**For films** you also need [Blender](https://www.blender.org/download/) 5.2 or newer and [ffmpeg](https://ffmpeg.org/download.html). Without Blender, `--engine browser` records a simpler film from the page.

### What is on every page

- Steps that take you from the whole thing to the small part doing the work, and back out
- Play, pause and a scrubber for one full cycle, with live numbers
- Four ways to see it: real, see-through, drawing and mesh
- A control that takes the model apart, and a list of its parts
- Sources for the facts, and a plain list of what was simplified
- A layout that works on a phone

## How it works

```mermaid
flowchart LR
  A["/zoomin how my stomach works"] --> B[Read real sources]
  B --> C["machine.mjs<br/>parts, motion, numbers, facts"]
  C --> D{"Measure it"}
  D -- "something clashes or floats" --> C
  D -- passes --> E[Photograph every step and look]
  E -- "wrong, dark or unclear" --> C
  E --> F[3D page, one HTML file]
  C --> G[Blender film]
  C --> H[Line drawing]
```

Everything about a subject lives in one file, `machine.mjs`: its parts, how they move, the numbers, the explanation and the sources. The page, the film and the drawing are all made from that file, so they cannot disagree with each other.

## Why you can trust the picture

An AI model can draw a convincing diagram whose gears jam or whose text contradicts its motion. `zoomin` measures the model before handing it over:

- **Nothing passes through anything.** Solid parts and soft, moving organs are measured in 3D through the whole cycle.
- **Nothing floats by accident.** Every part must rest on something, unless it really floats (a planet, burning gas) and says why.
- **Motion and numbers share one formula.** What moves, what the readouts show and what Blender renders all call the same functions.
- **Every fact names its backing.** It links to a source that was opened, shows how it follows from the geometry, or says that it is assumed.
- **Simplifications stay visible** on the page. Medical models explain normal function. They do not diagnose.

The checker cannot prove that the agent understood the subject. It reads sources first, and it can still misread one. Before you rely on a model for an exam, a repair or engineering work, open the sources on the page.

[PROOF.md](PROOF.md) has the tests, the timings, the models used, and the runs that stopped or failed.

### How it compares

| | Asking your agent for "a 3D animation" | A stock explainer video | zoomin |
|---|---|---|---|
| Your exact question | Yes | Only if someone made it | Yes |
| Turn it, stop it, take it apart | Sometimes | No | Yes |
| Parts measured for clashes | Not unless you ask | Unknown | Every time |
| Sources listed on the page | Not unless you ask | Sometimes | Every time |
| Works without the internet | Depends | After download | Yes |
| Ready at once | No, minutes | Yes | No, minutes |

A professional medical illustrator or a CAD engineer will still beat it. It is for understanding, teaching and explaining.

## FAQ

**Is zoomin free?** Yes, under the MIT licence, for personal and commercial use. The agent that runs it needs its own plan or key.

**Can I use the models in my class, video or product?** Yes. What you make is yours. If you share a page or the code, keep the licence notices that come with it.

**Does it work without Claude?** Yes. It has been run in Claude Code, Antigravity and Codex, and the installer supports Gemini CLI. In Codex, Chrome needs your permission to run outside the sandbox.

**Do I need Blender?** Only for Blender films. The 3D page and the drawing do not need it.

**What about Windows and Linux?** The scripts look for Chrome in the usual places on both, and [the tests](https://github.com/qualixar/zoomin/actions/workflows/test.yml) run on macOS, Windows and Linux. The films have been rendered only on a Mac.

**Does it send my data anywhere?** The page loads nothing from the internet. Your agent and its web searches work as they always do.

**Something will not start.** Run `node skills/zoomin/scripts/doctor.mjs`. It checks Node, Chrome, Blender and ffmpeg, and says what is missing.

## Run the tools by hand

You can build, check, photograph and film a subject without an agent:

```bash
git clone https://github.com/qualixar/zoomin && cd zoomin
node skills/zoomin/scripts/new.mjs my-topic        # makes ./my-topic with a small working example
node skills/zoomin/scripts/check.mjs my-topic      # measures clashes, the cycle, rules and links
node skills/zoomin/scripts/page.mjs my-topic       # makes my-topic/out/index.html
node skills/zoomin/scripts/shoot.mjs my-topic      # photographs every step, on desktop and phone
node skills/zoomin/scripts/film.mjs my-topic --preview
```

## Contributing

A broken model is the most useful report we can get. [Open an issue](https://github.com/qualixar/zoomin/issues) with what you typed, the agent and model you used, and the `machine.mjs` it made. New examples are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). What changed is in the [changelog](CHANGELOG.md), and the design in one page is [here](docs/DESIGN.md).

## Credits

The line-drawing route in `figure/anatomy/` is [Anatomy](https://github.com/wheresryan22/anatomy) by Ryan, MIT licence, kept as it was published. The pages include [three.js](https://threejs.org) r188, MIT licence. We also learned from `teardown`, `inkworks-skill`, `cutaway`, `blender-skills`, `threejs-skills`, `visual-explainer`, `animate` and `VisualLearning.Skill`. [CREDITS.md](CREDITS.md) has the licence texts and [RESEARCH.md](RESEARCH.md) says what we took from where.

This is an independent project. It is not affiliated with or endorsed by Anthropic, Google, OpenAI, the Blender Foundation or the authors above.

## Licence

[MIT](LICENSE). From <a href="https://qualixar.com"><img src="assets/icon.svg" width="16" alt=""> Qualixar</a>, an independent research initiative in AI Reliability Engineering. Also from us: [brief2mp4](https://github.com/qualixar/brief2mp4), a written brief to a finished film, and [SuperLocalMemory](https://github.com/qualixar/superlocalmemory), memory for AI agents that stays on your machine.
