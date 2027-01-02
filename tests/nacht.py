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
ev("Save.d.hats.push('nacht'); Save.d.hat={matti:'nacht',piet:'nacht'}; UI.load('dus')")
p.wait_for_function("G.st==='play' && G.id==='dus'")
ev("G.paused=true")

import sys
BILD = sys.argv[1] if len(sys.argv) > 1 else None
def bild(n):
    if BILD: ev("render(1/60)"); p.screenshot(path=f"{BILD}/{n}.png")
p.wait_for_function("IMG.f_matti_nacht && IMG.f_piet_nacht && IMG.tr_matti_nacht")
# Jede Haltung ist da und liegt im Bogen
r = ev("""()=>{ const T=ATLAS.matti_nacht, L=[...Array(8).keys()].map(i=>'run'+i).concat('idle idle3 walk1 walk2 up salto down land duck slide hurt ko ride skate surf brems0 brems1 haengt schw0 schw1 schw2 los luft schuss schussl alarm hl0 hl1 hl2 hero face0'.split(' ')), im=IMG.f_matti_nacht;
  return L.filter(n=>!T[n]||T[n][0]+T[n][2]>im.width||T[n][1]+T[n][3]>im.height); }""")
assert r == [], r
# freie Strecke in Düsseldorf: Gegner weg, damit nur der Schwung zählt
start = """(who)=>{ Save.d.two=false; Save.d.hero=who; startLevel('dus'); G.st='play'; G.paused=true; const P=G.P[0]; let x=1500;
  G.L.ents=G.L.ents.filter(e=>!ZAEH.has(e.type)&&!e.solid&&!['cone','barrier','crate'].includes(e.type)); G.L.plats=[];
  while([...Array(30).keys()].some(i=>!isFinite(G.L.raw(x+i*50))||Math.abs(G.L.raw(x+i*50)-G.L.raw(x))>30)) x+=50; P.x=x; P.y=G.L.raw(x); P.gr=true; UI.hudInit(); UI.hud(); camSnap(); return P.who; }"""
lauf = """([n,halt])=>{ const P=G.P[0], aus=[]; for(let i=0;i<n;i++) { P.pad.j=P.pad.k=halt; P.pad.kp+=1/120; P.pad.jp+=1/120; P.pad.sp+=1/120; sim(1/120); const B=G.buddy?.o; if(P.fs) window.randOk=(window.randOk??true)&&P.fs.y<G.cam.y; aus.push([P.x,P.y,P.fs?1:0,poseOf(P).an,B&&P.fs?.t>.25?Math.hypot(B.x-P.x,B.y-P.y):999]); } return aus; }"""
for who in ('matti', 'piet'):
    assert ev(start, who) == who
    x0 = ev("G.P[0].x"); ev("G.P[0].pad.r=1; G.P[0].pad.jp=0; G.P[0].pad.j=true"); a = ev(lauf, [20, True]); ev("G.P[0].pad.jp=0"); a += ev(lauf, [60, True])
    n = 0
    while not a[-1][2] and n < 90: a += ev(lauf, [1, True]); n += 1
    assert a[-1][2], 'kein Schwung'
    for i in range(3): a += ev(lauf, [30, True]); bild(f'schwung_{who}_{i}')
    a += ev(lauf, [60, True]); bild(f'los_{who}'); n = 0
    while a[-1][3] != 'helden' and n < 260: a += ev(lauf, [1, False]); n += 1
    a += ev(lauf, [14, False]); bild(f'landung_{who}'); a += ev(lauf, [100, False])
    sch = sum(1 for u, v in zip(a, a[1:]) if v[2] and not u[2]); print(who, 'Schwünge', sch, 'Weite', round(a[-1][0]-x0), {q[3] for q in a})
    print('Bruder nächster Abstand', round(min(q[4] for q in a))); assert min(q[4] for q in a) > 60      # der Bruder schwingt dahinter, nicht im Spieler
    assert 1 <= sch <= 2 and a[-1][0]-x0 > 900 and {'schwung', 'los', 'helden'} <= {q[3] for q in a} and ev('randOk')      # Faden hängt über dem Bildrand
    ev("G.P[0].pad.r=0"); ev(lauf, [120, False]); assert ev("G.P[0].gr && !G.P[0].fs"), 'nicht gelandet'
if BILD:
    ev("async()=>{ Save.d.hat.piet='none'; await loadFigs(); }"); ev(start, 'matti'); ev("G.P[0].pad.r=1; G.P[0].pad.jp=0"); a = ev(lauf, [80, True])
    while not a[-1][2] and len(a) < 200: a += ev(lauf, [1, True])
    ev(lauf, [70, True]); bild('ohne'); ev("async()=>{ Save.d.hat.piet='nacht'; await loadFigs(); }")
# Nach dem Landen klappt der nächste Schwung wieder; ein Treffer beendet ihn
ev(start, 'matti'); sch = []
for i in range(2):
    ev("G.P[0].pad.r=0; G.P[0].pad.j=false"); ev(lauf, [150, False]); ev("G.P[0].x-=300; G.P[0].pad.jp=0"); a = ev(lauf, [110, True]); sch.append(any(q[2] for q in a))
    if i: ev("G.P[0].inv=0; G.P[0].dash=0; hurt(G.P[0])"); ev(lauf, [2, True]); assert ev("!G.P[0].fs")
    ev(lauf, [170, False])
print('Schwung 1 und 2', sch); assert sch == [True, True]
# Heldenlandung nur aus großer Höhe, sofort wieder steuerbar, und nur mit diesem Kostüm
fall = "([hoch,hut])=>{ Save.d.hat.matti=hut; const P=G.P[0]; P.pad.r=0; P.vx=0; P.gr=false; P.gipfel=undefined; P.y-=hoch; }"
for hoch, hut, soll in ((450, 'nacht', True), (150, 'nacht', False), (450, 'none', False)):
    ev(start, 'matti'); ev(fall, [hoch, hut]); a = ev(lauf, [170, False]); an = [q[3] for q in a]; print('Fall', hoch, hut, an.count('helden')); assert ('helden' in an) == soll
    if soll: assert 70 <= an.count('helden') <= 90
ev(start, 'matti'); ev(fall, [450, 'nacht'])
for i in range(200):
    if ev(lauf, [1, False])[0][3] == 'helden': break
ev(lauf, [5, False]); y = ev("G.P[0].y"); ev("G.P[0].pad.jp=0"); a = ev(lauf, [12, True]); assert a[-1][1] < y - 20 and a[-1][3] != 'helden', a[-1]
# Ohne Halten kein Schwung; auf Brett und Tier ebenso
ev(start, 'matti'); ev("G.P[0].pad.jp=0"); assert not any(q[2] for q in ev(lauf, [120, False]))
assert ev("(()=>{G.P[0].mode='skate'; const a=Nacht.bereit(G.P[0]); G.P[0].mode='foot'; return a})()") is False
# Fadenschuss trifft auch schräg oben und bei Matti wie Piet; ohne Gegner holt er Sterne
for who in ('matti', 'piet'):
    ev(start, who)
    r = ev("""()=>{ const P=G.P[0]; G.L.ents.push({type:'hover',x:P.x+430,y:P.y-190,x0:P.x+430,y0:P.y-190,amp:4}); P.scd=99; const tipp=(t,n)=>{P.pad[t]=0; for(let i=0;i<n;i++){P.pad.sp+=1/120; P.pad.kp+=1/120; sim(1/120);}}; const e=G.L.ents.at(-1); tipp('sp',14); tipp('sp',14); const eins=!!P.fd; tipp('kp',5); return [eins,!!P.fd,poseOf(P).an]; }""")
    print(who, 'Schuss', r); assert r == [False, True, 'schuss']
    ev("()=>{for(let i=0;i<12;i++) sim(1/120)}"); bild('schuss_' + who)
    assert ev("()=>{for(let i=0;i<60;i++) sim(1/120); return !G.L.ents.some(e=>e.type==='hover'&&!e.dead) && !G.P[0].fd}")
    s = ev("""()=>{ const P=G.P[0]; P.dcd=P.kcd=0; P.croc=null; P.vx=0; G.L.stars=[1,2,3].map(i=>({x:P.x+P.f*(150+i*70),y:P.y-160})); sim(1/120); const n=G.stars; Nacht.schuss(P); for(let i=0;i<40;i++){P.pad.sp=9; sim(1/120);} return G.stars-n; }""")
    assert s >= 3, s
# Springen allein schwingt nicht mehr; ein kurzer Tipp im Sprung schwingt bis zur Mitte und gibt Schub
tipp = "([n,j])=>{ const P=G.P[0], aus=[]; for(let i=0;i<n;i++) { P.pad.j=j; P.pad.k=0; P.pad.kp+=1/120; P.pad.jp+=1/120; sim(1/120); aus.push([P.fs?1:0,P.vy]); } return aus; }"
for mit in (False, True):
    ev(start, 'matti'); ev("G.P[0].pad.jp=0"); ev(tipp, [20, True]); ev("G.P[0].pad.jp=0"); ev(tipp, [45, True])
    if mit: ev("G.P[0].pad.kp=0")
    a = ev(tipp, [140, True]); assert any(q[0] for q in a) == mit; assert not mit or min(q[1] for q in a) < -500
# Spürsinn: warnt rechtzeitig, bremst nur Gegner, lädt nach
ev(start, 'matti')
r = ev("""()=>{ const P=G.P[0], e={type:'kiesel',x:P.x+400,y:P.y,x0:P.x+400,y0:P.y}; G.L.ents.push(e); P.pad.r=1; let i=0; while(!P.sinn&&i++<200) sim(1/120); sim(1/120); const d=e.x-P.x, z=G.zl, hp=P.hp; P.pad.r=0; for(let k=0;k<20;k++) sim(1/120); return [Math.round(d),z,P.scd>4,P.hp===hp]; }"""); print('Spürsinn', r); bild('sinn')
assert 150 < r[0] < 300 and r[1] == .45 and r[2] and r[3]
assert ev("()=>{ G.L.ents=[]; for(let i=0;i<300;i++) sim(1/120); return G.zl===1 && !(G.P[0].sinn>0) }")
# Ohne Kostüm bleibt alles beim Alten
ev("Save.d.hat={matti:'none',piet:'none'}"); ev(start, 'matti'); ev("G.P[0].pad.jp=0"); assert not any(q[2] for q in ev(lauf, [160, True]))
# Kauf im Kleiderschrank
ev("Save.d=Save.neu(); Save.d.bank=1300; Save.put()"); p.reload(); p.wait_for_function("UI.cur==='title'"); p.wait_for_timeout(500)
ev("async()=>{ await Promise.all([UI.menu,loadImg('vor','fig/vorschau.webp')]); UI.hut('matti'); }"); p.wait_for_function("UI.cur==='hut' && document.querySelectorAll('#hutliste button').length===OUTFITS.length"); p.wait_for_timeout(300)
if BILD: p.evaluate("$('hutliste').scrollTop=9999"); p.wait_for_timeout(300); p.screenshot(path=f"{BILD}/laden.png")
p.locator('#hutliste button').last.click(); p.wait_for_timeout(250)
if BILD: p.screenshot(path=f"{BILD}/kauf.png")
ev("$('k-ja').click()"); p.wait_for_timeout(900)
if BILD: p.screenshot(path=f"{BILD}/an.png")
assert ev("[Save.d.bank,Save.d.hat[UI.hw],Save.d.hats.includes('nacht')]") == [100, 'nacht', True]
assert not errors, errors
print('Nachtspinne OK')
b.close(); pw.stop(); server.shutdown()
