# Offline-Vorrat: erster Besuch, Pause beim Levelstart, Start ohne Netz, neue Fassung samt veralteter Datei vom Server, Spielstand bleibt
import shutil, subprocess, sys, tempfile, threading, time, pathlib
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
T = pathlib.Path(tempfile.mkdtemp()); W = T / 'web'
shutil.copytree(ROOT, W, ignore=shutil.ignore_patterns('.git', 'tests', '*.md'))
def liste(): subprocess.run([sys.executable, '-I', 'offline.py'], cwd=W, check=True, stdout=subprocess.DEVNULL)
liste(); log, alt = [], {}
class H(SimpleHTTPRequestHandler):
    def __init__(self, *a): super().__init__(*a, directory=str(W))
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'max-age=600'); super().end_headers()
    def do_GET(self):
        n = self.path.split('?')[0].lstrip('/'); log.append((time.time(), self.path, self.headers.get('Referer', '')))
        time.sleep(.02)
        if n in alt and '?v=' in self.path: b = alt[n]; self.send_response(200); self.send_header('Content-Type', 'text/javascript'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
        super().do_GET()
server = ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=server.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{server.server_port}/'
pw = sync_playwright().start(); b = pw.chromium.launch(executable_path=shutil.which('chromium')); c = b.new_context(viewport=dict(width=1180, height=820)); p = c.new_page(); errors = []
p.on('pageerror', lambda e: errors.append(str(e)))
titel = lambda: p.wait_for_function("typeof UI!=='undefined' && UI.cur==='title'", timeout=20000)
p.goto(U); titel(); p.evaluate("Save.d.bank=777; Save.put()")
p.wait_for_function("navigator.serviceWorker.getRegistration().then(r=>!!r?.installing)", timeout=15000)
p.evaluate("UI.load('ost')"); p.wait_for_function("G.st==='play'", timeout=30000); p.evaluate("G.st='menu'; G.paused=true; UI.show('title')")
p.wait_for_function("!!navigator.serviceWorker.controller", timeout=60000)
n = {}
for _, u, _ in log: k = u.split('?')[0]; n[k] = n.get(k, 0) + 1
doppelt = [k for k, v in n.items() if v > 1 and k.endswith('.webp')]; print('Anfragen', len(log), 'Bilder doppelt', doppelt); assert len(doppelt) <= 6, doppelt
# ohne Netz neu starten und ein nie geladenes Level öffnen
c.set_offline(True); p.reload(); titel(); p.evaluate("UI.load('tha')"); p.wait_for_function("G.st==='play' && G.id==='tha'", timeout=30000); assert p.evaluate("Save.d.bank") == 777; p.evaluate("G.st='menu'; G.paused=true; UI.show('title')"); print('ohne Netz OK')
# neue Fassung, in einem Rutsch wie beim Veröffentlichen (Netz noch aus, sonst holt das Spiel eine halb geschriebene Fassung); der Server liefert eine Datei unter der neuen Adresse zuerst noch alt
v = p.evaluate("VERSION"); alt['nacht.js'] = (W / 'nacht.js').read_bytes()
for f in [*W.glob('*.html'), *W.glob('*.js')]: f.write_text(f.read_text(encoding='utf-8').replace(v[3:], 'test99'), encoding='utf-8')
(W / 'nacht.js').write_text((W / 'nacht.js').read_text(encoding='utf-8') + '\nwindow.NEUFASSUNG = 1;\n', encoding='utf-8'); liste(); time.sleep(1.1); log.clear(); c.set_offline(False)
p.reload(); titel(); ende = time.time() + 40      # einzeln nachfragen: das Spiel lädt sich dabei selbst neu, ein durchgehendes Warten bliebe daran hängen
while True:
    p.wait_for_timeout(400)
    try: neu = p.evaluate("typeof VERSION!=='undefined' && VERSION==='?v=test99' && window.NEUFASSUNG===1 && typeof UI!=='undefined' && UI.cur==='title'")
    except Exception: neu = False
    if neu: break
    assert time.time() < ende, 'neue Fassung kommt nicht an'
geladen = [u for _, u, _ in log if '.webp' in u]; print('Update: Anfragen', len(log), 'Bilder', len(geladen)); assert not geladen, geladen[:5]
c.set_offline(True); p.reload(); titel(); assert p.evaluate("window.NEUFASSUNG") == 1 and p.evaluate("Save.d.bank") == 777
assert not errors, errors
b.close(); pw.stop(); server.shutdown(); shutil.rmtree(T)
print('Offline-Vorrat OK')
