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
p.locator('#b-startbild').click()
p.wait_for_function("UI.cur==='title'")
ev("UI.load('kor')")
p.wait_for_function("G.st==='play' && G.id==='kor'")
ev("G.skip=G.paused=true")
# Physik auf einem freien Abschnitt am Strand, mit echten Eingaben über Input.poll und tick.
ev("""()=>{
  const L=G.L;
  L.ents=[]; L.stars=[]; L.plats=[];
  for(const who of ['matti','piet']) for(const hz of [20,30,60,120,144]) {
    const pruefe=(ok,fall)=>{if(!ok) throw Error([who,hz,fall].join(' '))};
    const neu=(zustand,plats=[])=>{
      const p=G.P[0]=new Player(who,0);
      L.plats=plats; G.t=0;
      Object.assign(p,{x:420,y:L.raw(420),gr:true},zustand);
      Input.clear(); Input.poll(0,false); camSnap();
      return p;
    };
    const lauf=n=>{for(let i=0;i<n;i++) tick(1/hz)};
    G.paused=false;
    // Fahrender, geneigter Sims. Auch der letzte tragende Pixel fährt in beide Richtungen mit.
    for(const dir of [-1,1]) {
      const q={x:390,x0:390,y:300,y0:330,w:70,sl:-.18,kind:'holz',ax:dir*120,ay:60,T:1.6};
      const rel=dir>0?-rd(q):q.w+rd(q);
      const p=neu({x:q.x+rel,y:oben(q,q.x+rel),on:q},[q]);
      for(let i=0;i<hz*2;i++) {
        lauf(1);
        pruefe(p.on===q && p.gr && Math.abs(p.x-q.x-rel)<.001 && p.y===oben(q,p.x),'Mitnahme');
      }
    }
    const q={x:390,y:300,w:70,sl:.18,kind:'holz'};
    for(const dj of [true,false]) {
      const p=neu({gr:false,y:oben(q,420)-12,vy:600,dj},[q]);
      Input.keys.Space=true; lauf(Math.ceil(hz*.09));
      pruefe(p.vy<-660 && p.dj && !p.on && !p.gr,'Sprung bei Landung');
    }
    const p=neu({gr:false,x:478,y:oben(q,478)-12,vy:600},[q]);
    Input.keys.Space=true; lauf(1);
    pruefe(!p.dj && p.vy<0,'Luftsprung neben Kante');
    const r=neu({x:420,y:oben(q,420),on:q},[q]);
    Input.keys.Space=Input.keys.ArrowDown=true; lauf(Math.ceil(hz*.1));
    pruefe(!r.on && r.y>oben(q,420),'Durchfallen');
    const s=neu({vx:345}), y=s.y;
    Input.keys.Space=Input.keys.ArrowRight=true;
    let hoch=0;
    for(let i=0;i<hz;i++){
      lauf(1); hoch=Math.max(hoch,y-s.y);
      if(s.gr)break;
    }
    pruefe(s.gr && hoch>=161 && hoch<=165 && Math.abs(s.x-420-250)<19,'Grundsprung');
    G.paused=true;
  }
}""")
assert not errors, errors
print('Mitnahme, Landung, Luftsprung, Durchfallen und Anlauf bei 20/30/60/120/144 Hz OK')
b.close()
a.stop()
server.shutdown()
