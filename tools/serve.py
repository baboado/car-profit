"""Shows the app on this Mac at http://localhost:8790, always the newest version."""
import functools, http.server, pathlib

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

root = str(pathlib.Path(__file__).resolve().parent.parent)
http.server.ThreadingHTTPServer(('127.0.0.1', 8790), functools.partial(Handler, directory=root)).serve_forever()
