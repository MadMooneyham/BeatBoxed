#!/bin/sh
# Serve BeatBoxed Next at http://localhost:8020 (the editor at /editor.html). BeatBoxed 1.x keeps 8010.
cd "$(dirname "$0")" && exec python3 serve.py "${1:-8020}"
