"""Loopback-only launcher for the recovered static frontend. No packages needed."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import json
import os
import threading
import time
import traceback
import urllib.error
import urllib.request
import webbrowser

ROOT = Path(__file__).resolve().parent / 'public'
ENV_FILE = Path(__file__).resolve().parent / '.env'


def load_dotenv():
    if not ENV_FILE.is_file():
        return
    for line in ENV_FILE.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if not line or line.startswith('#') or '=' not in line:
            continue
        key, value = line.split('=', 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


load_dotenv()


def local_fallback_answer(question):
    q = question.lower()
    if any(w in q for w in ('copy', 'reverse', 'why', 'grok', 'built', 'portfolio')):
        return (
            'Built a full website by reverse-engineering an existing front-end as a deliberate learning exercise '
            '(my portfolio even says "I am a copy user").\n\n'
            'Used Grok live to analyze the structure, layout, interactions, and logic, then recreated it as a '
            'working, responsive site with Astro + Grok assistance. Grok helped break down the original design, '
            'suggest better structure, write cleaner code, and iterate fast. It also helped me write the '
            'reverse-engineering report/documentation.\n\n'
            'Beyond the recreation, I added a custom Grok-powered Q&A modal using the xAI API, a serverless '
            'proxy, and vanilla JS. You can see the full reverse-engineering process on the live site and the '
            'custom Grok integration code in my GitHub repo.\n'
            'Through this build I gained practical experience with API latency and prompt reliability — happy to share feedback.'
        )
    if any(w in q for w in ('ai', 'tool', 'claude', 'codex', 'antigravity', 'manus')):
        return (
            "Zakir's top AI tools are: 1) Claude, 2) Codex, 3) Antigravity, and 4) Manus AI. "
            "He uses them for coding, research, and rapid prototyping."
        )
    if any(w in q for w in ('edit', 'video', 'vfx', 'motion', 'cut')):
        return (
            "Zakir creates high-energy video edits with beat-synced cuts, custom motion curves, "
            "camera shake, and frame-by-frame visual effects."
        )
    if any(w in q for w in ('anime', 'manga', 'manhwa', 'football', 'ronaldo', 'orv', 'lookism', 'fav')):
        return (
            "Zakir's favorites include 1) Omniscient Reader's Viewpoint (ORV), 2) Lookism, "
            "3) Jujutsu Kaisen, 4) Dragon Ball, and 5) Cristiano Ronaldo."
        )
    if any(w in q for w in ('contact', 'instagram', 'insta', 'email', 'reach', 'social')):
        return (
            "You can reach Zakir on Instagram at @zakirh.2008 "
            "(https://www.instagram.com/zakirh.2008) or via zakir5954b@gmail.com."
        )
    return (
        "Zakir Hussain is a Creative Developer & Digital Artist building interactive websites, "
        "3D scenes, and frame-by-frame video edits (https://zakirhu2008.web.app/). "
        "Ask about his AI tools, video edits, favorites, or Instagram!"
    )


def local_fallback_answer(question):
    q = question.lower()
    if any(w in q for w in ('copy', 'reverse', 'why', 'grok', 'built', 'portfolio')):
        return (
            'Built a full website by reverse-engineering an existing front-end as a deliberate learning exercise '
            '(my portfolio even says "I am a copy user").\n\n'
            'Used Grok live to analyze the structure, layout, interactions, and logic, then recreated it as a '
            'working, responsive site with Astro + Grok assistance. Grok helped break down the original design, '
            'suggest better structure, write cleaner code, and iterate fast. It also helped me write the '
            'reverse-engineering report/documentation.\n\n'
            'Beyond the recreation, I added a custom Grok-powered Q&A modal using the xAI API, a serverless '
            'proxy, and vanilla JS. You can see the full reverse-engineering process on the live site and the '
            'custom Grok integration code in my GitHub repo.\n'
            'Through this build I gained practical experience with API latency and prompt reliability — happy to share feedback.'
        )
    if any(w in q for w in ('ai', 'tool', 'claude', 'codex', 'antigravity', 'manus')):
        return (
            "Zakir's top AI tools are: 1) Claude, 2) Codex, 3) Antigravity, and 4) Manus AI. "
            "He uses them for coding, research, and rapid prototyping."
        )
    if any(w in q for w in ('edit', 'video', 'vfx', 'motion', 'cut')):
        return (
            "Zakir creates high-energy video edits with beat-synced cuts, custom motion curves, "
            "camera shake, and frame-by-frame visual effects."
        )
    if any(w in q for w in ('anime', 'manga', 'manhwa', 'football', 'ronaldo', 'orv', 'lookism', 'fav')):
        return (
            "Zakir's favorites include 1) Omniscient Reader's Viewpoint (ORV), 2) Lookism, "
            "3) Jujutsu Kaisen, 4) Dragon Ball, and 5) Cristiano Ronaldo."
        )
    if any(w in q for w in ('contact', 'instagram', 'insta', 'email', 'reach', 'social')):
        return (
            "You can reach Zakir on Instagram at @zakirh.2008 "
            "(https://www.instagram.com/zakirh.2008) or via zakir5954b@gmail.com."
        )
    return (
        "Zakir Hussain is a Creative Developer & Digital Artist building interactive websites, "
        "3D scenes, and frame-by-frame video edits (https://zakirhu2008.web.app/). "
        "Ask about his AI tools, video edits, favorites, or Instagram!"
    )

PORTFOLIO_CONTEXT = (
    "You are an assistant embedded on Zakir Hussain's portfolio website (https://zakirhu2008.web.app/). "
    "Answer concisely in 2-4 sentences based on these facts:\n"
    "- Name: Zakir Hussain, Creative Developer & Digital Artist.\n"
    "- Instagram: @zakirh.2008.\n"
    "- Showcase sections:\n"
    "  1) ME: Personal visual showcase of Zakir Hussain.\n"
    "  2) FAV ANIME, MANGA, MANHWA & FOOTBALL PLAYER: 1) Omniscient Reader's Viewpoint (ORV), "
    "2) Lookism, 3) Jujutsu Kaisen, 4) Dragon Ball, 5) Cristiano Ronaldo.\n"
    "  3) MY EDITS: High-energy video edits, beat-synced cuts, custom motion curves, camera shake, and VFX.\n"
    "  4) BEST AI TOOLS: 1) Claude, 2) Codex, 3) Antigravity, 4) Manus AI.\n"
    "- Why 'I am a copy user': Zakir reverse-engineered an existing Astro front-end as a deliberate "
    "learning exercise using Grok to analyze the structure, layout, interactions, and logic, then "
    "recreated and customized it with his own content and added a custom Grok-powered Q&A modal "
    "(xAI API + local Python proxy + vanilla JS), gaining hands-on experience with API latency and "
    "prompt reliability.\n"
    "- If asked something outside these facts, say you only have info from Zakir's portfolio."
)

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

    def _send_json(self, status, payload):
        body = json.dumps(payload).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path != '/api/grok':
            self._send_json(503, {'error': 'Local reconstruction: contact delivery is not configured.'})
            return

        try:
            length = int(self.headers.get('Content-Length', '0'))
            raw = self.rfile.read(min(length, 4096))
            data = json.loads(raw.decode('utf-8'))
            question = str(data.get('question', '')).strip()
        except Exception:
            self._send_json(400, {'error': 'Invalid JSON request body.'})
            return

        if not question or len(question) > 300:
            self._send_json(400, {'error': 'Question must be between 1 and 300 characters.'})
            return

        api_key = os.environ.get('XAI_API_KEY', '').strip()
        if not api_key:
            started = time.perf_counter()
            answer = local_fallback_answer(question)
            latency_ms = round((time.perf_counter() - started) * 1000)
            self._send_json(200, {
                'answer': answer,
                'model': 'local-fallback (set XAI_API_KEY for live Grok API)',
                'latencyMs': latency_ms,
            })
            return

        model = os.environ.get('GROK_MODEL', 'grok-3-mini')
        base_url = os.environ.get('GROK_BASE_URL', 'https://api.x.ai/v1/chat/completions').strip()
        req_body = json.dumps({
            'model': model,
            'messages': [
                {'role': 'system', 'content': PORTFOLIO_CONTEXT},
                {'role': 'user', 'content': question},
            ],
            'temperature': 0.3,
            'max_tokens': 220,
        }).encode('utf-8')

        req = urllib.request.Request(
            base_url,
            data=req_body,
            headers={
                'Content-Type': 'application/json',
                'Authorization': f'Bearer {api_key}',
            },
            method='POST',
        )

        started = time.perf_counter()
        try:
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
            with opener.open(req, timeout=20) as resp:
                result = json.loads(resp.read().decode('utf-8'))
            answer = result['choices'][0]['message']['content'].strip()
            latency_ms = round((time.perf_counter() - started) * 1000)
            self._send_json(200, {'answer': answer, 'model': model, 'latencyMs': latency_ms})
        except urllib.error.HTTPError as exc:
            self._send_json(exc.code, {'error': f'xAI API returned HTTP {exc.code}.'})
        except Exception:
            self._send_json(502, {'error': 'Failed to reach xAI Grok API.'})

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
