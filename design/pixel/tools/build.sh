#!/bin/bash
# Regenerates the scene art and the bottle/prop sprites into assets/scenery (needs Node 18+).
set -e
D="$(cd "$(dirname "$0")/.." && pwd)"
node "$D/tools/scene.mjs" "$D/assets/scenery"
