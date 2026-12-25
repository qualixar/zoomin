# Making it look real

On 3D and visual work Claude Opus 5.6 "keeps its work simple unless you ask for more", says [Anthropic's own guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6), and the line "Make visuals look better." improved most of them in its tests. So the first version is a draft. Ask yourself for more.

## What separates a toy from the real thing

| A toy | The real thing |
|---|---|
| One smooth block | Plates and castings that meet, with a seam and bolts along it |
| A wheel | A rim, a thin web with windows, a hub, a key or a set screw |
| A shaft that stops in the air | A shaft in a bearing, with a collar, and a flat or thread at its end |
| Everything steel | Cast iron body, steel shafts, brass bushes, one painted part, rubber where it seals |
| A box round it | A housing cut open so the work shows, with thick walls and red cut faces |
| Floating in space | A base with feet and bolts |

- **Dense centre, calm outside.** Put the detail where the eye should go. 25 to 60 parts is a good page. Repeats count: 8 bolts are one shape.
- **Vary size.** Large, middle and tiny parts together make scale believable. Bolts, washers and rivets do the tiny job.
- **One accent.** Paint the part that matters. If three things are red, none is.
- **Round what a hand would touch, bevel the rest.** The kit bevels edges so they catch light. Use bigger bevels on castings (1 to 2) and small ones on machined parts (0.2 to 0.5).
- **Smooth curves.** Raise `seg` on big round parts (96 to 160) and leave small ones at 32.

## Zooming in
Each jump goes about 3 to 6 times closer and keeps something from the level before in view. If a detail is far too small to see at its true size (a gland, a cell), build a second, larger piece of it beside the real spot, joined to it by a thin line or a frame, and say "enlarged" on the page.

## Choosing the picture
- `paper` for tools, household things and anything mostly dark metal. `night` for fire, light, glass and drama. `space` for planets: one sun and black shadow.
- Look from slightly above, turned so that the working side faces the camera. If a housing hides the work, cut it or make it a `cover`.
- Fill 70 to 85 percent of the view.
- When the idea is "the same thing looks different from over there" (the Moon from Earth, the road from the driver's seat, the works from above), add an `inset`: a live second view in the corner.
- For each step, choose a close camera (`eye`, `to`) if the part is small. Go back to the wide view for the last step.

## Words on the page
- Title: what it is, in a few words. Question: what a curious person would really ask.
- 3 to 6 steps. A title of 2 to 4 words and at most two or three short sentences each. Say what to watch, then why it matters.
- Plain names first: "slotted wheel (Geneva wheel)", not the other way round.
- 2 to 4 readouts. Only numbers that change or that surprise.

## Judging your own pictures
Open them one at a time and be unkind. Common faults: the subject is small and lost; the important part is behind something; dark parts on a dark background; a label covers the thing it names; two parts share a colour and melt together; a part looks like a plain cylinder because it is one.
