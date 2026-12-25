#!/bin/bash
# Rebuilds vendor/three.min.mjs from the public npm package. Only needed when three-entry.mjs changes.
set -e; here="$(cd "$(dirname "$0")" && pwd)"; tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
npm install --prefix "$tmp" --no-audit --no-fund --ignore-scripts three@0.188.0 >/dev/null; npm install --prefix "$tmp" --no-audit --no-fund esbuild@0.28.2 >/dev/null
cp "$here/three-entry.mjs" "$tmp/entry.mjs"; cp "$tmp/node_modules/three/LICENSE" "$here/three.LICENSE"
"$tmp/node_modules/.bin/esbuild" "$tmp/entry.mjs" --bundle --minify --format=esm --legal-comments=none --banner:js="/* three.js r188, MIT License, Copyright (c) 2010-2026 three.js authors. https://threejs.org/license */" --outfile="$here/three.min.mjs"
