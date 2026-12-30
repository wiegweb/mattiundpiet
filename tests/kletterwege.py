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
ev("UI.load('kor')")
p.wait_for_function("G.st==='play' && G.id==='kor'")
ev("G.paused=true")
runs=ev("""()=> {
const out=[];
for (const stufe of [0,1,2,3]) for (const who of ['matti','piet']) for (const weg of [0,1,2]) for(const d of [35,55]) {
  Save.d=Save.neu();Save.d.hero=who;Save.d.done={ost:1,dus:1,atl:1};
  Save.d.grade[who]=stufe;
  startLevel('kor');G.st='play';G.skip=G.paused=true;UI.hudInit();UI.hud();
  const L=G.L,p=G.P[0], k=L.kor, tor=L.ents.find(e=>e.type==='spalte');
  const simse=L.plats.filter(q=>weg===0?q.steg:q.x>k.granit && (q.x>k.grat)===(weg===2));
  const erste=simse[0], letzte=simse.at(-1), luecke=L.gaps.filter(g=>weg===2?g.x0<erste.x:g.x1<erste.x).at(-1);
  // Ab Superschwer sind die Felsen schmal: nie in der Lücke davor beginnen.
  const x=Math.max(luecke.x0-145,...L.gaps.filter(g=>g.x1<luecke.x0).map(g=>g.x1+15));
  // Nur den Einstieg setzen. Alle Sprünge und Landungen folgen aus der Eingabe.
  Object.assign(p,{x,y:L.raw(x),gr:true,inv:0});
  G.zone=zoneAt(x); camSnap();
  let sprung=-500, vorher=null, doppelt=false, wisp=false;
  const log=[], hp=p.hp, wolke=L.ents.find(e=>e.type==='hover' && e.x>tor.x && e.x<letzte.x);
  for(let i=0;i<1200 && p.x<letzte.x+letzte.w+240;i++){
    const q=p.on, j=simse.indexOf(q), naechste=simse[j+1];
    if(q && q!==vorher)log.push([j,Math.round(p.x)]);
    vorher=q;
    if(p.gr && p.x>=(q?q.x+q.w-d:weg===0?luecke.x1+65:luecke.x0-d)){
      sprung=i; doppelt=!q || naechste && naechste.x-q.x-q.w>185;
      p.pad.jp=0;
    }
    if(i-sprung===41 && doppelt && !p.gr)p.pad.jp=0;
    p.pad.j=+((!p.gr || i===sprung) && i-sprung!==40);p.pad.r=1;p.pad.jp+=1/120;
    G.fr++;sim(1/120);
    if(wolke?.dead&&!wisp){ wisp=true; sprung=i;doppelt=true;log.push(['Wisp',p.x|0]);}
    if(p.bub || hp!==p.hp){log.push(['Fehler',p.x|0,p.y|0]);break;}
  }
  if(weg===0 && simse.some(q=>[q.x+30,q.x+q.w-30].some(x=>!isFinite(L.raw(x)))))
    throw Error('Steg ohne Halt');
  const ring=L.ents.some(e=>e.type==='ring'&&e.done);
  const erwartet=['0,1','0,1,2,3,4',wolke?'0,1,Wisp,3':'0,1,2,3'][weg];
  if(log.map(t=>t[0]).join()!==erwartet || ring!==(weg!==2) || p.x<letzte.x+letzte.w)
    throw Error(JSON.stringify({who,stufe,weg,d,log,ring,erwartet}));
  out.push([L.stars.length, L.ents.filter(e=>e.type==='ring').length]);
}
return out;
}""")
assert len(runs)==48
print(len(runs), "Kletterwege ohne Treffer und Rettungsblase. Sterne und Ringe", set(map(tuple,runs)))
assert not errors,errors
b.close()
a.stop()
server.shutdown()
