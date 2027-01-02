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
pw = sync_playwright().start()
b = pw.chromium.launch(executable_path=shutil.which('chromium'))
p = b.new_page(viewport={'width':1024, 'height':768}, has_touch=True, service_workers='block')
errors = []
p.on('pageerror', lambda e: errors.append(e.stack))
p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
p.goto('http://127.0.0.1:%s' % server.server_port)
p.wait_for_timeout(450)
ev = p.evaluate
p.wait_for_function("UI.cur==='title'")
import sys
BILD = sys.argv[1] if len(sys.argv) > 1 else None
def bild(n):
    if BILD: ev("G.L && render(1/60)"); p.screenshot(path=f"{BILD}/{n}.png")
def laden(ort, hut):
    ev("([o,h])=>{ Save.d.hats=[...new Set([...Save.d.hats,h])]; Save.d.hat={matti:h,piet:h}; UI.load(o); }", [ort, hut]); p.wait_for_function("o=>G.st==='play' && G.id===o", arg=ort); ev("G.paused=true"); p.wait_for_function("h=>IMG['f_matti_'+h] && IMG['f_piet_'+h]", arg=hut)
r = ev("""async()=>{ const aus=[]; for(const h of ['dino','feuer']) { Save.d.hat={matti:h,piet:h}; Save.d.hats.push(h); await loadFigs(); for(const w of ['matti','piet']) { const T=ATLAS[w+'_'+h], im=IMG['f_'+w+'_'+h];
  for(const n of [...Array(8).keys()].map(i=>'run'+i).concat('idle idle3 walk1 walk2 up salto down land duck slide hurt ko ride skate surf brems0 brems1 haengt hero face0'.split(' '), h==='dino'?['br0','br1','br2','br3','sw0','sw1','sw2']:['sp0','sp1','sp2','du0','du1'])) if(!T[n]||T[n][0]+T[n][2]>im.width||T[n][1]+T[n][3]>im.height) aus.push(w+h+n); } } return aus; }""")
assert r == [], r
# freie Strecke; Gegner ist eine Wolke im gewünschten Abstand
start = """([who,ab])=>{ Save.d.two=false; Save.d.hero=who; startLevel('dus'); G.st='play'; G.paused=true; const P=G.P[0]; let x=1500;
  const vor=G.L.ents.find(e=>e.type==='wisp')||G.L.ents.find(e=>STAMPFBAR.includes(e.type)); G.L.ents=G.L.ents.filter(e=>!ZAEH.has(e.type)&&!e.solid&&!['cone','barrier','crate'].includes(e.type)); G.L.plats=[];
  while([...Array(30).keys()].some(i=>!isFinite(G.L.raw(x-300+i*50))||Math.abs(G.L.raw(x-300+i*50)-G.L.raw(x))>30)) x+=50; P.x=x; P.y=G.L.raw(x); P.gr=true; P.f=1; UI.hudInit(); UI.hud(); camSnap();
  window.geg=(ab||[]).map(a=>{ const e={...vor,type:vor.type,x:x+a,x0:x+a,y:P.y,y0:P.y,dead:0,frei:0}; G.L.ents.push(e); return e; }); return vor.type; }"""
lauf = """([n,k])=>{ const P=G.P[0], aus=[]; for(let i=0;i<n;i++) { P.pad.j=!!k.j; P.pad.r=k.r||0; P.pad.d=k.d||0; P.pad.k=k.k||0; P.pad.kp+=1/120; P.pad.jp+=1/120; P.pad.sp+=1/120; G.fr=(G.fr||0)+1; sim(1/120); aus.push([P.x,P.y,poseOf(P).an,P.hp]); } return aus; }"""
def power():      # Power-Taste antippen, mitten im Sprint und mit leerer Sprintladung: beides darf sie nicht stören
    ev("G.P[0].kcd=0; G.P[0].dcd=3; G.P[0].dash=.3; G.P[0].pad.kp=0"); return ev(lauf, [1, {}])
tot = "geg.map(e=>!!e.dead)"
# ---------- Dino ----------
laden('dus', 'dino')
for who in ('matti', 'piet'):
    ev(start, [who, [-190, 330, 900]]); power(); ev(lauf, [40, {}]); bild(f'bruell_{who}'); a = ev(lauf, [120, {}]); d = ev(tot); print(who, 'Brüller', d); assert d == [True, True, False]
    assert a[0][2] == 'bruell' and a[-1][2] != 'bruell'
    typ = ev(start, [who, [-130, 130, 400]]); ev(lauf, [16, {'d': 1}]); bild(f'schwanz_{who}'); ev(lauf, [20, {'d': 1}]); a = ev(lauf, [30, {'d': 1}]); d = ev(tot); print(who, 'Schwanz', typ, d); assert d == [True, True, False]
    assert a[-1][2] in ('duck', 'slide')      # gehalten: danach ganz normal geduckt
ev(start, ['matti', []]); hp = ev("G.P[0].hp"); assert ev("(()=>{ const P=G.P[0]; P.inv=0; return hurt(P) })()") is False and ev("G.P[0].hp") == hp
bild('haut'); assert ev("(()=>{ const P=G.P[0]; P.inv=0; return hurt(P) })()") is True and ev("G.P[0].hp") < hp; ev("(()=>{ const P=G.P[0], k=G.L.checks.find(k=>!k.on); P.x=k.x+20; P.y=G.L.raw(P.x); P.inv=9; })()"); ev(lauf, [10, {}]); assert ev("(()=>{ const P=G.P[0]; P.inv=0; return hurt(P) })()") is False; print('Dickhaut OK, nach der Fahne wieder frisch')
# ---------- Feuerwehrmann ----------
laden('dus', 'feuer')
for who in ('matti', 'piet'):
    ev(start, [who, [-150, 260, 800]]); power(); ev(lauf, [26, {}]); bild(f'strahl_{who}'); ev(lauf, [100, {}]); d = ev(tot); print(who, 'Strahl', d); assert d == [False, True, False]
    y = []
    for halt in (False, True):
        ev(start, [who, []]); ev("G.P[0].pad.jp=0"); a = ev(lauf, [30, {'j': 1, 'r': 1}]); a += ev(lauf, [100, {'j': 1, 'k': halt, 'r': 1}])
        if halt: bild(f'duese_{who}')
        a += ev(lauf, [220, {'j': 1, 'k': halt, 'r': 1}]); y.append(next(i for i in range(12, len(a)) if a[i][2] in ('run', 'walk', 'land')))
        assert any(q[2] == 'duese' for q in a) == halt
    print(who, 'Luftzeit ohne/mit Düse', y); assert 90 < y[1] - y[0] < 260
# Lava wird zu Stein, trägt und verschwindet wieder
laden('lan', 'feuer')
r = ev("""()=>{ startLevel('lan'); G.st='play'; G.paused=true; UI.hudInit(); UI.hud(); const L=G.L, P=G.P[0], g=L.gaps.find(g=>g.kind==='lava'&&zoneAt(g.x0).mode==='foot'); L.ents=L.ents.filter(e=>!ZAEH.has(e.type)&&e.type!=='fire'&&!e.solid); P.x=g.x0-60; P.y=L.raw(P.x); P.gr=true; P.f=1; camSnap(); window.gap=g; return [g.x0,g.x1,L.plats.length]; }""")
power(); ev(lauf, [60, {}]); k = ev("G.L.plats.filter(q=>q.kalt).map(q=>[q.x,q.w,q.y])"); print('Lava', r, k); assert k; bild('lava')
ev("(()=>{ const P=G.P[0], q=G.L.plats.find(q=>q.kalt); P.wsr=0; P.x=q.x+q.w/2; P.y=q.y-60; P.vy=0; P.gr=false; })()"); ev(lauf, [60, {}]); assert ev("!!G.P[0].on?.kalt && !G.P[0].bub"); bild('stein')
ev("G.P[0].x=gap.x0-60; G.P[0].on=null; G.P[0].y=G.L.raw(gap.x0-60)"); ev(lauf, [800, {}]); assert ev("G.L.plats.length") == r[2]
# Ohne Kostüm: keine der Kräfte
ev("Save.d.hat={matti:'none',piet:'none'}"); power(); a = ev(lauf, [60, {'d': 1}]); assert not {q[2] for q in a} & {'bruell', 'schwanz', 'strahl', 'duese'}
# ---------- Power-Taste: Pirat, Superheld und Batman; Extras helfen aus; grau ohne Kraft ----------
for hut, an in (('pirate', 'wirbel'), ('hero', 'flug')):
    laden('dus', hut)
    for who in ('matti', 'piet'):
        ev(start, [who, [150] if an == 'wirbel' else []]); y = ev("G.P[0].y"); power(); a = ev(lauf, [20, {}]); assert an in {q[2] for q in a}, (hut, a[-1]); a += ev(lauf, [60, {}]); print(who, hut, an, round(y - min(q[1] for q in a)))
        assert ev(tot) == [True] if an == 'wirbel' else y - min(q[1] for q in a) > 250
        ev("G.P[0].pad.kp=0"); a = ev(lauf, [60, {}]); ev(lauf, [200, {}]); assert ev("G.P[0].kcd") < 2.1      # lädt noch: kein zweites Mal
        # Sprint und Croc zweimal schnell lösen nur noch Sprint und Croc aus
        ev(start, [who, []]); ev("G.P[0].kcd=0; G.P[0].dcd=0; G.P[0].pad.sp=0"); ev(lauf, [12, {}]); ev("G.P[0].pad.sp=0"); assert an not in {q[2] for q in ev(lauf, [30, {}])}
        ev("G.P[0].dash=0; G.P[0].pad.jp=0"); ev(lauf, [25, {'j': 1}]); ev("G.P[0].pad.jp=0"); ev(lauf, [25, {'j': 1}]); ev("G.P[0].pad.jp=0"); assert an not in {q[2] for q in ev(lauf, [30, {'j': 1}])}
laden('dus', 'batman')
for taste in ('j', 'k'):
    ev(start, ['matti', []]); ev("t=>{ G.P[0].pad[t+'p']=0; }", taste); a = ev(lauf, [150, {taste: 1}]); print('Batman', taste, {q[2] for q in a}); assert ('segel' in {q[2] for q in a}) == (taste == 'k')
ev("Save.d.hat={matti:'none',piet:'none'}"); ev(start, ['matti', []]); ev("UI.keys(); UI.laden()"); assert ev("UI.btns.find(b=>b.k==='k').e.classList.contains('aus')"); power(); ev(lauf, [5, {}]); assert ev("!G.P[0].st && !(G.P[0].kcd>0)")
ev(lauf, [150, {}]); ev("G.P[0].sz='stampf'; G.P[0].pad.jp=0"); ev(lauf, [30, {'j': 1}]); ev("UI.laden()"); assert ev("!UI.btns.find(b=>b.k==='k').e.classList.contains('aus')"); ev("G.P[0].pad.kp=0"); ev(lauf, [2, {'j': 1}]); assert ev("G.P[0].st")
ev(start, ['matti', []]); ev("G.P[0].sz='gleit'; G.P[0].pad.jp=0"); a = ev(lauf, [60, {'j': 1}]); a = ev(lauf, [60, {'k': 1}]); assert 'gleit' in {q[2] for q in a}, {q[2] for q in a}
# Jede aktive Kraft hat Karte, Text und Auslöser; alle Tasten bleiben im Bild und überdecken sich nicht
assert ev("OUTFITS.flatMap(o=>o.kraft||[]).filter(k=>AUSLOESER[k][0]==='k').every(k=>KARTEN[k] && KRAFT[k] && Kraft.ANGRIFF.concat(Kraft.LUFT).includes(k))")
for w, h in ((1180, 820), (1024, 768), (1366, 1024), (844, 390), (667, 375)):
    p.set_viewport_size({'width': w, 'height': h}); p.wait_for_timeout(120)
    for two in (False, True):
        r = ev("two=>{ Save.d.two=two; UI.keys(); const B=UI.btns, f=[]; for(const a of B) { if(a.x-a.r<0||a.x+a.r>innerWidth||a.y+a.r>innerHeight||a.y<innerHeight*.3) f.push(a.k); for(const b of B) if(a!==b && Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r-4) f.push(a.k+b.k+Math.round(Math.hypot(a.x-b.x,a.y-b.y)-a.r-b.r)); } return f; }", two); assert r == [], (w, h, two, r)
p.set_viewport_size({'width': 1024, 'height': 768}); ev("Save.d.two=false; UI.keys()"); print('Power-Taste OK')
# Kauf im Kleiderschrank
for hut, preis in (('feuer', 400), ('dino', 800)):
    ev("n=>{ Save.d=Save.neu(); Save.d.bank=n; Save.put(); }", preis + 50); p.reload(); p.wait_for_function("UI.cur==='title'"); ev("async()=>{ await Promise.all([UI.menu,loadImg('vor','fig/vorschau.webp')]); UI.hut('piet'); }"); p.wait_for_timeout(400); bild(f'laden_{hut}')
    ev("h=>document.querySelectorAll('#hutliste button')[OUTFITS.findIndex(o=>o.id===h)].click()", hut); p.wait_for_timeout(300); bild(f'kauf_{hut}'); ev("$('k-ja').click()"); p.wait_for_timeout(500); assert ev("Save.d.bank") == 50 and ev("Save.d.hats").count(hut) == 1; bild(f'an_{hut}')
assert not errors, errors
b.close(); pw.stop(); server.shutdown()
print('Dino und Feuerwehrmann OK')
