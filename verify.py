"""Verify recovered asset integrity and local route/server behavior."""
import hashlib
import json
import threading
import urllib.error
import urllib.request
from pathlib import Path
from http.server import ThreadingHTTPServer
from serve import Handler

root=Path(__file__).resolve().parent
manifest=json.loads((root/'source-manifest.json').read_text(encoding='utf-8'))
changes=json.loads((root/'local-changes.json').read_text(encoding='utf-8'))
changed={r['file'] for r in changes}
removed={r['file'] for r in changes if r.get('removed')}
for record in manifest['files']:
    assert 'error' not in record, record
    path=root/'public'/record['path']
    if path.relative_to(root).as_posix() in removed:
        assert not path.exists(), path
        continue
    assert path.is_file(), path
    if path.relative_to(root).as_posix() not in changed:
        assert hashlib.sha256(path.read_bytes()).hexdigest()==record['sha256'], path

portrait=root/'public/hero-portrait.png'
assert portrait.read_bytes().startswith(b'\x89PNG\r\n\x1a\n'), portrait

server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
thread=threading.Thread(target=server.serve_forever,daemon=True)
thread.start()
base=f'http://127.0.0.1:{server.server_port}'
try:
    for route in ['/', '/me', '/fav-anime', '/my-edits', '/best-ai-tools']:
        with urllib.request.urlopen(base+route) as response:
            assert response.status==200
            assert response.url==base+route, 'Unexpected clean-route redirect'
            html=response.read().decode()
            assert 'connect-src' in html
            assert 'https://static.cloudflareinsights.com/beacon.min.js' not in html
    with urllib.request.urlopen(base+'/basis/basis_transcoder.wasm') as response:
        assert response.headers['Content-Type']=='application/wasm'
    try:
        urllib.request.urlopen(urllib.request.Request(base+'/api/contact',data=b'test'))
        raise AssertionError('Contact POST unexpectedly accepted')
    except urllib.error.HTTPError as error:
        assert error.code==503
    print(f'PASS: {len(manifest["files"])} captured assets, 7 clean routes, WASM MIME, and local POST rejection.')
finally:
    server.shutdown()
    server.server_close()
