"""Lokaler Integrationstest mit Python, Playwright und Chromium. Keine echten Spielstände."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import threading
import shutil
import sys
from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(Path(__file__).resolve().parents[1]), **kwargs)

    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
a = sync_playwright().start()
b = a.chromium.launch(executable_path=shutil.which('chromium'))
p = b.new_page(viewport={'width':1024, 'height':768}, has_touch=True, service_workers='block')
errors = []
p.on('pageerror', lambda e: errors.append(e.stack))
p.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
p.goto('http://127.0.0.1:%s' % server.server_port)
p.wait_for_function("UI.cur==='title'")

# Jeden Ort und jedes Bonuslevel echt laden und Bild für Bild abfahren: Es darf kein gemaltes Bild fehlen.
# Aufruf: python3 -B tests/requisiten.py [Ort …]
fehlt = {}
for ort in sys.argv[1:] or ['ost', 'dus', 'atl', 'kor', 'tur', 'lan', 'tha', 'boss']:
    for bonus in ['false', 'true']:
        errors.clear()
        p.evaluate("Save.d = Save.neu(); Save.d.grade.matti = 2; UI.load('%s', %s)" % (ort, bonus))
        p.wait_for_function("G.st === 'play' && G.id === '%s' && !!G.bonus === %s" % (ort, bonus), timeout=40000)
        n = p.evaluate("""() => {
          G.skip = G.paused = true; const L = G.L, q = G.P[0]; let n = 0;
          for (let x = 300; x < L.len - 300; x += 700) {
            const y = L.raw(x); q.x = x; q.y = y < 1e8 ? y : L.raw(x - 300) < 1e8 ? L.raw(x - 300) : 600; q.bub = null; q.hp = 9; q.inv = 9;
            G.zone = zoneAt(x); if (G.bgB !== G.zone.bg) setBG(G.zone.bg); camSnap(); G.bub = null;
            G.near = L.plats.filter(o => o.x < x + 1400 && o.x + o.w > x - 900);
            G.act = L.ents.filter(e => !e.dead && Math.abs(e.x - x) < 1400 + (e.bw || 0) / 2);
            render(.016); n++;
          }
          return n; }""")
        if errors:
            fehlt[ort, bonus] = sorted(set(errors))[:6]
        print(ort, bonus, n, 'Bilder', fehlt.get((ort, bonus), 'OK'), flush=True)
b.close(); a.stop(); server.shutdown()
assert not fehlt, fehlt
