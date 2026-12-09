#!/bin/sh
# Serve BeatBoxed at http://localhost:8010 (Web MIDI needs localhost or https). No caching, so a reload always
# gets the latest files.
cd "$(dirname "$0")" && exec python3 -c '
import http.server, sys
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
http.server.ThreadingHTTPServer.request_queue_size = 128   # (the page loads every song at once: the default 5 drops some)
http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), H).serve_forever()
' "${1:-8010}"
