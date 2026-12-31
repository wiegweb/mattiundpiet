"""Lokaler Integrationstest mit Python, Playwright und Chromium. Keine echten Spielstände."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import threading
import shutil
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
p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
p.goto('http://127.0.0.1:%s' % server.server_port)
p.wait_for_timeout(450)
ev = p.evaluate
p.wait_for_function("UI.cur==='title'")
ev("UI.load('ost')")
p.wait_for_function("G.st === 'play' && G.id === 'ost'")
ev("G.paused = G.skip = true")

# Ab dem letzten Stück Deich läuft die normale Spielphysik. Die drei Wege
# unterscheiden sich nur darin, wann die Sprungtaste losgelassen wird.
for kind in ['matti', 'piet']:
    for gas in [0, 1]:
        daten = ev("""([wer, gas]) => ['oben', 'ringe', 'tee'].map(weg => {
          Save.d = Save.neu(); Save.d.hero = wer; Save.d.grade[wer] = 1;
          startLevel('ost'); G.t = 0; G.st = 'play'; G.skip = G.paused = true;
          Input.clear(); UI.hudInit(); UI.hud();
          const p = G.P[0], L = G.L, start = L.zones.find(z => z.mode === 'kite').x;
          const x = start - 180, tee = L.items[2], ringe = L.ents.filter(e => e.type === 'ring' && e.x > start).slice(0, 3);
          const ende = weg === 'oben' ? L.zones.find(z => z.x > start).x :
                       weg === 'tee' ? tee.x + 60 : ringe[2].x + 60;
          Object.assign(p, { x, y: L.raw(x), gr: true, vx: 345 });
          camSnap();
          const hp = p.hp;
          for (let i = 0; i < 4500 && p.x < ende && G.st === 'play'; i++) {
            const fliegt = p.mode === 'kite', dx = p.x - start;
            // Die erste Spur am Scheitel verlassen, im ersten Ring kurz steigen.
            const halten = weg === 'oben' || (weg === 'tee' ? p.x < tee.x - 510 :
              dx < 700 || (p.x >= ringe[0].x && p.x < ringe[0].x + 90));
            p.pad.r = fliegt ? gas : 1;
            if (fliegt && halten && !p.pad.j) p.pad.jp = 0;
            p.pad.j = +(fliegt && halten);
            G.fr++; sim(1/120); p.pad.jp += 1/120;
          }
          return { ziel: p.x >= ende && p.hp === hp, zahl: L.stars.length,
            sterne: L.stars.filter(s => s.got).length, tee: !!G.items[2],
            ringe: ringe.filter(r => r.done).length };
        })""", [kind, gas])
        oben, ringe, tee = daten
        print(kind, gas, daten)
        assert all(q['ziel'] and q['zahl'] == 318 for q in daten)
        assert oben['sterne'] >= 12 and not oben['tee'] and oben['ringe'] == 0
        assert ringe['sterne'] >= 15 and ringe['ringe'] == 3
        assert tee['tee'] and tee['sterne'] >= 15

# Am Ende darf man auf Leicht und Mittel oben bleiben. Ab Schwer
# rechtzeitig loslassen und unter der Wolke wieder an Höhe gewinnen.
for stufe in range(4):
    for gas in [0, 1]:
        daten = ev("""([stufe, gas]) => [false, true].map(sinken => {
          Save.d = Save.neu(); Save.d.hero = 'matti'; Save.d.grade.matti = stufe;
          startLevel('ost'); G.st = 'play'; G.skip = G.paused = true;
          Input.clear(); UI.hudInit(); UI.hud();
          const p = G.P[0], L = G.L, hp = p.hp;
          const landeplatz = L.zones.find(z => z.mode === 'foot' && z.x > 0).x;
          const wolke = landeplatz - 2800 + 940, x = wolke - 1450;
          Object.assign(p, { x, y: L.raw(x) - 860, mode: 'kite', vx: 385 + gas * 110 });
          camSnap();
          for (let i = 0; i < 1400 && p.x < landeplatz; i++) {
            p.pad.r = gas;
            const halten = !sinken || p.x < wolke - 880 || p.x > wolke + 40;
            if (halten && !p.pad.j) p.pad.jp = 0;
            p.pad.j = +halten;
            G.fr++; sim(1/120); p.pad.jp += 1/120;
          }
          return [p.x >= landeplatz, L.stars.length, hp - p.hp, L.stars.filter(s => s.got).length];
        })""", [stufe, gas])
        oben, sinkflug = daten
        print(stufe, gas, daten)
        assert oben[:3] == [True, 318, int(stufe >= 2)]
        if stufe >= 2:
            assert sinkflug[:3] == [True, 318, 0] and sinkflug[3] >= 7

# Letzter Sprung im Hafen: gut abgesprungen und nach rechts gelenkt gibt es alle Sterne des Bogens und die Mitte.
hafen = ev("""() => [0,1,3].map(g => {
  Save.d.hero='matti'; Save.d.grade.matti=g; startLevel('dus'); G.st='play'; G.skip=true; UI.hudInit(); UI.hud();
  const L=G.L, e=L.ents.find(e=>e.type==='schwung'), z=L.ents.find(e=>e.type==='landeplatz'), q=G.P[0], X=e.x-260;
  Object.assign(q,{x:X,y:L.raw(X),gr:true,mode:'skate',vx:600}); G.zone=zoneAt(X); camSnap(); let ab=0;
  for(let t=0;t<720 && q.landung!==z;t++) {
    q.pad.jp+=1/120; q.pad.r=1;
    if(!ab && q.x>e.kante-150) { ab=1; q.pad.j=1; q.pad.jp=0; } else if(q.pad.jp>.3) q.pad.j=0;
    G.fr++; sim(1/120);
  }
  const S=L.stars.filter(s=>s.arc && s.x>e.kante && s.x<z.x); return [S.filter(s=>s.got).length, S.length, Math.round(q.x-z.x)];
})""")
print('Hafensprung', hafen)
assert all(n >= 6 and r == n and abs(d) < 110 for r, n, d in hafen)

# Hafenkran: Ohne Zutun kommt man trocken hinüber, im richtigen Augenblick gibt es alle drei Ringe.
kran = ev("""() => [0,1,3].flatMap(g => [0,1].map(gut => {
  Save.d.hero='matti'; Save.d.grade.matti=g; startLevel('dus'); G.st='play'; G.skip=true; UI.hudInit(); UI.hud();
  const L=G.L, e=L.ents.find(e=>e.type==='kran'), q=G.P[0], X=e.x-1300; let blase=0, hing=0;
  Object.assign(q,{x:X,y:L.raw(X),gr:true,mode:'skate',vx:600}); G.zone=zoneAt(X); camSnap();
  for(let t=0;t<1500 && q.x<e.x+1200;t++) {
    q.pad.jp+=1/120; q.pad.r=1; q.pad.j=0;
    if(q.kran) { hing=1; const s=E.kran.seil(q.kz); if(gut && s.auf && s.a>.54) q.pad.j=1; }
    G.fr++; sim(1/120); if(q.bub) blase=1;
  }
  return [gut, hing, blase, q.x>e.x+1100, L.ents.filter(r=>r.type==='ring' && r.x>e.x && r.x<e.x+800 && r.done).length];
}))""")
print('Hafenkran', kran)
assert all(h and not b and an and (r == 3 if gut else True) for gut, h, b, an, r in kran)

# Lianen: Früh, spät und zu zweit kommt man an, weites Schwingen lohnt sich.
lianen = ev("""() => [0,1,3].flatMap(g => [.2,.7].flatMap(A => [false,true].map(two => {
  Save.d.two=two; Save.d.hero='matti'; Save.d.grade={matti:g,piet:g}; startLevel('tha'); G.st='play'; G.skip=true; UI.hudInit(); UI.hud();
  const L=G.L, K=L.ents.filter(e=>e.type==='liane'), X=K[0].x0-500, Z=K.at(-1).land; let blase=0;
  G.P.forEach((p,i)=>Object.assign(p,{x:X-i*50,y:L.raw(X-i*50),gr:true,mode:'foot',vx:0})); G.zone=zoneAt(X); camSnap(); const s0=G.stars;
  for(let t=0,n=0;t<2400 && n<30;t++) {
    if(G.P.every(p=>p.x>=Z-20)) n++;
    for(const p of G.P) { p.pad.jp+=1/120; p.pad.r=1; p.pad.j=p.kran && p.kran.a>=A ? 1 : 0; }
    G.fr++; sim(1/120); UI.hud(); if(G.P.some(p=>p.bub)) blase=1;
  }
  const da=G.P.every(p=>p.x>=Z-20); Save.d.two=false; return [A, blase, da, G.stars-s0];
})))""")
print('Lianen', lianen)
assert all(da and not b for A, b, da, s in lianen)
assert min(s for A, b, da, s in lianen if A > .5) > max(s for A, b, da, s in lianen if A < .5) + 18

assert not errors, errors
b.close()
a.stop()
server.shutdown()
