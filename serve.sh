#!/bin/sh
# Serve BeatBoxed at http://localhost:8010 (Web MIDI needs localhost or https).
cd "$(dirname "$0")" && exec python3 -m http.server "${1:-8010}" --bind 127.0.0.1
