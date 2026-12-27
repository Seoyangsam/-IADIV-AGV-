from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser
page = Path(__file__).with_name('AGV-Sculta.html').read_bytes()

class App(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path not in ('/', '/AGV-Sculta.html'):
            return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(page)))
        self.end_headers()
        self.wfile.write(page)

if __name__ == '__main__':
    try:
        server = ThreadingHTTPServer(('127.0.0.1', 8765), App)
    except OSError:
        server = ThreadingHTTPServer(('127.0.0.1', 0), App)
    url = 'http://127.0.0.1:%d/' % server.server_port
    print(url, '  Press Ctrl+C to exit.', flush=True)
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()
