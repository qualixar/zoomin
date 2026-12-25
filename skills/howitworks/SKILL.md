---
name: howitworks
description: The same skill as zoomin under a second name. Use only when the person types /howitworks or asks specifically for howitworks. For any other request to show or explain how something works, use zoomin.
license: MIT
---

# How it works

This is a second door into the **zoomin** skill, for people who think "how it works" rather than "zoom in".

Read `../zoomin/SKILL.md` beside this skill folder (`${CLAUDE_SKILL_DIR}/../zoomin/SKILL.md` in Claude Code, or `../zoomin/SKILL.md` next to the folder you read this file from in Antigravity, Codex and Gemini CLI) and do exactly what it says for this request:

$ARGUMENTS

(If `$ARGUMENTS` above did not expand into text, use what the person asked in their message. Wherever `zoomin/SKILL.md` says `SKILL`, it means that `zoomin` folder, not `howitworks`. If the request is empty, ask what they would like to see inside.)

If the `zoomin` folder is not there, say so and give the install line for their tool:
- Claude Code: `npx skills add qualixar/zoomin -g -a claude-code -y`
- Antigravity: `npx skills add qualixar/zoomin -g -a antigravity -y`
- Codex: `npx skills add qualixar/zoomin -g -a codex -y`
- Gemini CLI: `npx skills add qualixar/zoomin -g -a gemini-cli -y`
