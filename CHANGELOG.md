# Changelog

## 1.1.0 (2 January 2027)

- **Bloodshot (`Blood` MetalRT) film route (`--engine bloodshot`).** `scripts/film.mjs` now exports SI-metre Bloodshot camera-flight manifests (`out/film/bloodshot-flight.json` + `out/film/cutaway_shot.blood`), detects `bloodshot` in `scripts/doctor.mjs`, and runs `bloodshot qa` (WCAG 2.3.1 flash safety, picture health, and `--seam` cyclic loop continuity) on rendered cutaway films.
- **Tested Blood cutaway package (`skills/zoomin/bloodshot/`).** Pure-Blood (`v0.0.30`) SI camera focal-length and loop-seam verifier (`package.blood`, `cutaway.blood`, `main.blood`, `cutaway_tests.blood`) plus `.gitattributes` Blood language indexing.

## 1.0.0 (25 December 2026)

First public release.

- Two commands for one skill: `/zoomin` and `/howitworks` (`$zoomin` and `$howitworks` in Codex).
- One model file drives the 3D page, the Blender film and the line drawing.
- Rigid machines, soft living shapes that move, and light or space drawn by a shader.
- A checker that measures clashes, floating parts, the cycle, the rules and the sources before you see anything.
- Plugins for Claude Code, Codex and Antigravity, an extension file for Gemini CLI, and one `npx skills add` line for each.
- Ten working examples in a [live gallery](https://qualixar.github.io/zoomin/).

Known limits are in [PROOF.md](PROOF.md#what-remains-unverified).
