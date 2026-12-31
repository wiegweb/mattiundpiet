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
ev("UI.load('dus')")
p.wait_for_function("G.st==='play' && G.id==='dus'")
ev("G.paused=true")
# Zwölf Ringe je Level, auf jeder Stufe dieselben, je drei nah beieinander
fund = ev("""()=>{ const aus={}; for(const id of RINGLEVEL) { let alt; for(let g=0;g<4;g++) { Save.d=Save.neu(); Save.d.grade={matti:g,piet:g}; startLevel(id); const R=G.L.ringe;
  if(R.length!==RINGE) throw Error(id+' Stufe '+g+': '+R.length+' Ringe');
  for(let k=0;k<RINGE;k+=3) if(R[k+2].x-R[k].x>1900) throw Error(id+' Stufe '+g+': Gruppe '+(k/3+1)+' zu weit '+Math.round(R[k+2].x-R[k].x));
  if(R.some(e=>e.x<0||e.x>G.L.goalX)) throw Error(id+' Ring außerhalb');
  aus[id]=R.map(e=>Math.round(e.x)); } } return aus; }""")
for k, v in fund.items(): print(k, v)
# Schub, geladene Kraft, Windrausch fürs ganze Team, danach wieder normal
r = ev("""()=>{ Save.d=Save.neu(); Save.d.two=true; startLevel('dus'); G.st='play'; const [p,q]=G.P, R=G.L.ringe, aus=[];
  for(let i=0;i<3;i++) { p.dcd=3; p.x=R[i].x; p.y=R[i].y+60; E.ring.u(R[i],1/120); aus.push([p.dcd,p.boost>0,p.stark>0,q.stark>0]); }
  const m=!!hat(p,'magnet'), hp=p.hp; hurt(p); const heil=p.hp===hp; p.stark=0; return [aus,m,heil,!!hat(p,'magnet'),ringMaske(G.L)]; }""")
print('Windrausch', r)
assert r == [[[0,True,False,False],[0,True,False,False],[0,True,True,True]],True,True,False,7], r
# Sammeln über mehrere Läufe; mit dem 72. Ring bleibt der Magnet, ein gekaufter wird erstattet
r = ev("""()=>{ Save.d=Save.neu(); const d=Save.d; for(const id of RINGLEVEL) d.ringe[id]=RINGVOLL; d.ringe.dus=RINGVOLL^3; d.specials=['magnet','drei']; d.spez.matti='magnet'; d.spez2.matti='drei'; const aus=[];
  for(const n of [0,1]) { startLevel('dus'); G.st='play'; G.L.ringe[n].done=1; const v=d.bank; goalWin(); aus.push([ringAlle(),d.magnetfrei,G.ringNeu,d.bank-v,d.spez.matti,d.specials.join()]); }
  startLevel('ost'); aus.push(hat(G.P[0],'magnet')); Save.heil(); aus.push(d.ringe.dus===RINGVOLL&&d.magnetfrei); d.ringe.dus='x'; Save.heil(); aus.push(d.ringe.dus); return aus; }""")
print('Sammeln', r)
assert r[0] == [71,False,False,0,'magnet','magnet,drei'] and r[1] == [72,True,True,300,'drei','drei'] and r[2:] == [True,True,0], r
assert not errors, errors
print('Windringe OK')
b.close(); a.stop(); server.shutdown()
