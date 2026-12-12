#!/usr/bin/env python3
"""Serve BeatBoxed Next for playing and chart editing: http://localhost:8020 (Web MIDI needs localhost or https).

    python3 serve.py [port]

No caching, so a reload always gets the latest files. The chart editor saves through it: PUT a chart to
/songs/<id>/charts/<level>.json, or the timing to /songs/<id>/song.json (only the "timing", "sections" and
"preview" keys (and sectionsLocked) are taken from it; everything else in song.json stays as it is). Nothing else can be written, and
it only listens on this computer.
"""
import http.server, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
LEVELS = ('easy', 'normal', 'hard', 'expert')


class Handler(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'     # (connections stay open: a page asks for a hundred files)

    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def guess_type(self, path):
        if path.endswith('.ogg'):
            return 'audio/ogg'
        if path.endswith('.mjs'):
            return 'text/javascript'
        return super().guess_type(path)

    def do_PUT(self):
        m = re.fullmatch(r'/songs/([a-z0-9-]{1,60})/(charts/(easy|normal|hard|expert)\.json|song\.json)', self.path)
        song_dir = os.path.join(ROOT, 'songs', m.group(1)) if m else None
        if not m or not os.path.isfile(os.path.join(song_dir, 'song.json')):
            self.send_error(403, 'Only a song\'s charts and timing can be saved')
            return
        n = int(self.headers.get('content-length', 0))
        if n > 4_000_000:
            self.send_error(413)
            return
        try:
            data = json.loads(self.rfile.read(n))
        except ValueError:
            self.send_error(400, 'Not JSON')
            return
        if m.group(3):                                  # a chart: written as sent (the editor formats it)
            if not isinstance(data, dict) or not isinstance(data.get('notes'), list):
                self.send_error(400, 'A chart needs "notes"')
                return
            text = data.pop('_text', None) or json.dumps(data, indent=1)
            path = os.path.join(song_dir, 'charts', f'{m.group(3)}.json')
            os.makedirs(os.path.dirname(path), exist_ok=True)
        else:                                           # song.json: only its timing, sections and preview change
            path = os.path.join(song_dir, 'song.json')
            song = json.load(open(path))
            for k in ('timing', 'sections', 'sectionsLocked', 'preview'):
                if k in data:
                    song[k] = data[k]
            text = json.dumps(song, indent=1, ensure_ascii=False) + '\n'
        tmp = path + '.tmp'
        with open(tmp, 'w') as f:
            f.write(text)
        os.replace(tmp, path)
        self.send_response(200)
        self.send_header('Content-Length', '0')
        self.end_headers()

    def log_message(self, fmt, *a):
        if a and 'PUT' in str(a[0]):
            super().log_message(fmt, *a)


if __name__ == '__main__':
    http.server.ThreadingHTTPServer.request_queue_size = 128
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8020
    print(f'BeatBoxed Next: http://localhost:{port}  (editor: http://localhost:{port}/editor.html)', flush=True)
    http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()
