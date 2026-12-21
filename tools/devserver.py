"""Static dev server for the game with caching turned off, so every reload picks up edits.

Usage: python3 tools/devserver.py [port]   (serves ./src)
"""
import functools
import http.server
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent / "src"
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5180


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(NoCache, directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as httpd:
        print(f"Missing Piece dev server: http://localhost:{PORT}")
        httpd.serve_forever()
