"""Loopback-only launcher for the recovered static frontend. No packages needed."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import json
import threading
import webbrowser
import urllib.request
import traceback

ROOT = Path(__file__).resolve().parent / 'public'

class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      '.js':'text/javascript', '.wasm':'application/wasm',
                      '.ktx2':'image/ktx2', '.avif':'image/avif', '.webp':'image/webp',
                      '.glb':'model/gltf-binary', '.woff2':'font/woff2'}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def translate_path(self, path):
        result = Path(super().translate_path(path))
        # Serve route documents at clean URLs, without a trailing-slash redirect.
        if result.is_dir() and (result/'index.html').is_file():
            result = result/'index.html'
        return str(result)

    def end_headers(self):
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def do_POST(self):
        body=json.dumps({'error':'Local reconstruction: contact delivery is not configured.'}).encode()
        self.send_response(503)
        self.send_header('Content-Type','application/json')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=4173)
    parser.add_argument('--open', action='store_true', help='Open the default Windows browser')
    args=parser.parse_args()
    try:
        server=ThreadingHTTPServer(('127.0.0.1',args.port),Handler)
    except OSError:
        error=traceback.format_exc()
        (ROOT.parent/'preview-error.log').write_text(error,encoding='utf-8')
        print(error,flush=True)
        raise SystemExit(1)
    url=f'http://127.0.0.1:{server.server_port}'
    print(f'Local reconstruction: {url}',flush=True)
    print('Press Ctrl+C to stop.',flush=True)
    def check_and_open():
        try:
            opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
            with opener.open(url,timeout=5) as response:
                if response.status != 200:
                    raise RuntimeError(f'Preview returned HTTP {response.status}')
            print(f'HTTP check passed: {url}',flush=True)
            if args.open:
                webbrowser.open(url)
        except Exception:
            error=traceback.format_exc()
            (ROOT.parent/'preview-error.log').write_text(error,encoding='utf-8')
            print(error,flush=True)
    threading.Thread(target=check_and_open,daemon=True).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
