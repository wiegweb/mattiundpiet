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
    if(who==='matti') for(const zeit of [0,.1,.2]) {
      const m=neu({vx:345});
      Input.touch[0]={s:1,r:1}; lauf(Math.round(zeit*hz));
      Input.touch[0].j=1; lauf(1);
      pruefe(m.vy<-700 && m.vx>345 && m.dj && !m.gr && m.dash<=0 && m.dcd>0,'Turbo-Sprung '+zeit);
    }
    G.paused=true;
  }
}""")
# Ein eigener Tastendruck mitten im Turbo soll den laufenden Sprint in einen Sprung überführen.
ev("""()=>{
  const p=G.P[0]=new Player('matti',0);
  Object.assign(p,{x:420,y:G.L.raw(420),gr:true,vx:345});
  Input.clear(); Input.poll(0,false); camSnap();
}""")
p.keyboard.down('ArrowRight')
p.keyboard.press('x')
ev("""()=>{
  G.paused=false;
  for(let i=0;i<6;i++) tick(1/60);
  G.paused=true;
  if(!(G.P[0].dash>0 && G.P[0].vx>800)) throw Error('Turbo fehlt');
}""")
p.keyboard.down('Space')
ev("""()=>{
  G.paused=false; tick(1/60); G.paused=true;
  const p=G.P[0];
  if(!(p.vy < -800 && p.vx>345 && !p.gr && p.dj && p.dash<=0 && p.dcd>0)) throw Error('Sprung im Turbo');
}""")
p.keyboard.up('Space')
p.keyboard.up('ArrowRight')

# Vor und direkt im ersten Takt der Kantenbremse muss derselbe Sprung gelingen.
ev('''()=>{
  for(const start of [226,223]) for(const springt of [true,false]){
    Save.d=Save.neu(); startLevel('ost');
    G.st='play';G.skip=true; UI.hudInit(); UI.hud();
    const p=G.P[0],g=G.L.gaps[0],x=g.x0-start;
    Object.assign(p,{x,y:G.L.raw(x),gr:true,vx:345});
    Input.clear();Input.poll(0,false);camSnap();
    Input.touch[0]={s:1,r:1};
    for(let i=0;i<12;i++)tick(1/120);
    Input.touch[0].j=+springt;tick(1/120);
    if(springt && (p.vx<800||p.vy>=0||!p.dj))throw Error('Kantenbremse verschluckt Sprung');
    for(let i=0;i<110&&(!springt||!p.gr)&&!p.bub;i++)tick(1/120);
    if(!p.gr||p.bub||(springt?p.x<=g.x1:p.x>=g.x0))throw Error([start,springt,p.x,'Kantenbremse']);
  }
  G.paused=true;
}''')
# Echte Dachhälften. Im Koop laufen die Brüder gleichzeitig von beiden Seiten über den First.
ev("""()=>{
  for(const id of ['ost','atl','tha']) {
    Save.d=Save.neu(); Save.d.two=true; startLevel(id);
    G.st='play'; G.skip=true; UI.hudInit(); UI.hud();
    const L=G.L, wand=L.ents.find(e=>e.type==='sperre');
    const links=L.plats.find(q=>q.x+q.w===wand.x), rechts=L.plats.find(q=>q.x===wand.x);
    G.near=[links,rechts];
    for(const d of [-6,6]){
      const p=G.P[0], dach=d<0?links:rechts, x=wand.x+d;
      Object.assign(p,{x,y:oben(dach,x)-8,vy:1080,gr:false,on:null});
      vertical(p,1/120,false);
      if(p.on!==dach||p.y!==oben(dach,x))throw Error([id,d,'Landung am First']);
    }
    for (const hz of [20,30,60,120,144]) {
      Input.clear(); Input.poll(0,true);
      for (const p of G.P) {
        const q=p.i?rechts:links, x=p.i?q.x+q.w-4:q.x+4;
        Object.assign(p,{x,y:oben(q,x),vx:0,vy:0,gr:true,on:q});
      }
      camSnap(); Input.keys.KeyD=Input.keys.ArrowLeft=true;
      const weg=p=>(p.x-wand.x)*(p.i?-1:1);
      for(let i=0;i<hz && weg(G.P[0])<50;i++) {
        tick(1/hz);
        for(const p of G.P) {
          const q=p.x<wand.x?links:rechts;
          if(!p.gr || Math.abs(p.y-oben(q,p.x))>.01) throw Error([id,hz,p.who,'Dachkontakt',weg(p)]);
        }
      }
      if(G.P.some(p=>weg(p)<50)) throw Error([id,hz,'First blockiert']);
      Input.keys.KeyW=Input.keys.ArrowUp=true; tick(1/hz);
      if(G.P.some(p=>p.gr||!p.dj||p.vy>=-700)) throw Error([id,hz,'Absprung vom Dach']);
    }
  }
  G.paused=true;
}""")
assert not errors, errors
print('Mitnahme, Landung, Luftsprung, Durchfallen, Anlauf und Dachwechsel im Koop bei 20/30/60/120/144 Hz sowie Turbo-Sprung per Tastatur OK')
b.close()
a.stop()
server.shutdown()
