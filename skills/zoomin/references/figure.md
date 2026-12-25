# Drawings

Two ways, quickest first.

**1. The page's Drawing view.** Every machine has one: clean lines, hidden edges removed, the focused part in the accent colour. For a still picture:

```bash
node "SKILL/scripts/shoot.mjs" door-lock      # out/look/view-line.png
```

This is enough for a slide, a note or a chat.

**2. The line-art kit.** For a figure that has to be exact and sharp at any size (a paper, a landing page, a printed poster), use the kit in `figure/anatomy/`. It is the Anatomy skill by Ryan, MIT licence, kept as published. It writes real SVG with correct overlaps and has its own geometry audit.

- Read `figure/anatomy/GUIDE.md` first, then `figure/anatomy/references/craft.md`.
- Three of its examples are here, in `figure/anatomy/examples/`. Its guide names more, and they are at https://github.com/wheresryan22/anatomy.
- It takes much longer than a page. Its own guide allows up to an hour for a simple figure and two to four hours for a dense one. Tell the person before you start.
- If you already have a `machine.mjs`, take its numbers and `pose()` from there, so the drawing and the page agree.
- Its scripts are run the same way: `node "SKILL/figure/anatomy/scripts/capture.mjs" page.html --out picture.png`.
- Its guide mentions a community gallery script. That script is not included here.
