#!/usr/bin/env node
// doctor.mjs: says which routes this computer can use.
import { spawnSync } from 'node:child_process'; import { say } from './lib.mjs'; import { findChrome } from './chrome.mjs'; import { findBlender, hasFfmpeg } from './film.mjs';
const node = +process.versions.node.split('.')[0], chrome = findChrome(), blender = findBlender(), version = blender && spawnSync(blender, ['--version'], { encoding: 'utf8' }).stdout.split('\n')[0];
say(node >= 22, 'Node.js', `${process.version}${node >= 22 ? '' : ', please install version 22 or newer'}`); say(!!chrome || null, 'Chrome, Edge or Chromium', chrome ?? 'not found. Pages still work, but I cannot look at my own pictures'); say(!!blender || null, 'Blender (only for films)', version || 'not found. Films can be drawn by the browser instead: --engine browser'); say(hasFfmpeg() || null, 'ffmpeg (only for films)', hasFfmpeg() ? 'found' : 'not found. Frames cannot be joined into an MP4');
console.log(node >= 22 ? '\nReady to make pages.' : '\nNot ready yet.'); process.exit(node >= 22 ? 0 : 1);
