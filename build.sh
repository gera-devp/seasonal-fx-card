#!/bin/sh
# Joins src/*.js into dist/seasonal-fx-card.js (no bundler needed).
set -e
cd "$(dirname "$0")"
cat src/01-core.js src/02-engine.js src/03-themes.js src/04-birds.js src/04b-stories.js src/05-card.js > dist/seasonal-fx-card.js
echo "built dist/seasonal-fx-card.js ($(wc -l < dist/seasonal-fx-card.js) lines)"
