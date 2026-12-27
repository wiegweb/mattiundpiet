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
assert ev("""()=>{
 const old={done:{atl:1},best:{atl:{stars:11}},bank:17};
 localStorage.setItem(Save.key,JSON.stringify(old)); Save.load();
 if(!UI.open('lan') || !UI.open('kor') || Save.d.bank!==17 || Save.d.best.atl.stars!==11)return false;
 Save.put(); Save.load(); if(!UI.open('lan'))return false;
 Save.d=Save.neu();
 for(const [i,id] of ORDER.entries()){
   if(!UI.open(id) || ORDER.slice(i+1).some(k=>UI.open(k)))return false;
   Save.d.done[id]=1;
 }
 Save.d=Save.neu();Save.put();UI.karte();return true;
}"""
)
p.wait_for_timeout(600)
assert ev("document.querySelectorAll('#post .pk').length") == 7
for id in ['ost','dus','atl','lan','tha','boss','kor']:
    ev("UI.load('%s')" % id)
    p.wait_for_function("G.st==='play'",timeout=7000)
    ev("G.paused=true;render(0)")
    assert ev('G.id')==id
    assert not errors,errors
print('Freischaltung, Migration, Levelstarts OK')
# Tastendruck über echte Touchpunkte mit zwei Fingern
cdp=p.context.new_cdp_session(p)
for keys in ['rj','ld']:
    points=ev("UI.btns.filter(b=>'"+keys+"'.includes(b.k)).map(({x,y})=>({x,y}))")
    cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=points))
    assert ev("Input.poll(.01,false);[Input.pads[0]."+keys[0]+",Input.pads[0]."+keys[1]+"]")==[1,1]
    cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    if keys=='rj':
        ev("bonusRein(null);render(0)")
ev("""()=>{
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[{axes:[.8,-.9],buttons:[]}]});
  Input.clear(); Input.poll(.01,false);
  if(!G.P[0].pad.r||!G.P[0].pad.j) throw Error('Gamepad');
  delete navigator.getGamepads;
}""")
for size in [(390,844),(844,390),(1024,768)]:
    p.set_viewport_size(dict(width=size[0],height=size[1]))
    ev("resize();UI.keys();render(0)")
    assert ev("G.P[0].x<VW&&getComputedStyle(document.querySelector('.leben svg')).display!=='none'")
print('Touch, Gamepad und Größenwechsel OK')
assert ev("""()=>{
 G.skip=true;
 for(const fps of [20,30,60,120]){
   bonusNeu();G.paused=false;
   const p=G.P[0],q=p.tauch,hp=p.hp,run=s=>{for(let i=0;i<fps*s;i++)tick(1/fps)};
   run(8);if(q.luft!==0||p.hp!==hp || Math.abs(G.cam.x-1200)>.001)return false;
   UI.togglePause();const x=G.cam.x;run(3);
   if(x!==G.cam.x||p.hp!==hp)return false; UI.togglePause();
   run(1);if(p.hp!==hp-.5)return false;
   run(1);if(p.hp!==hp-1)return false;
   p.y=155;run(.5);if(Math.abs(q.luft-1.6)>.001)return false;
   run(2);if(q.luft!==8)return false;
   Input.keys.ArrowDown=true;run(.5);if(q.luft>=8)return false;
 }
 Tauchen.aufraeumen();return true;
}""")
print('Luft, Schaden und Pause bei 20/30/60/120 Hz OK')
lauf=(ev("""()=>['matti','piet'].map(w=>{
Save.d.hero=w;startLevel('kor');G.st='play';G.skip=true; UI.hudInit();UI.hud();
const L=G.L,p=G.P[0], log=[];let sprung=-500,stuck=0,last=0;
for(let i=0;i<38000 && G.st==='play';i++){
  const g=L.gaps.find(g=>g.x0>=p.x-5), d=g?g.x0-p.x:1e5;
  const e=L.ents.find(e=>e.type==='crate'&&!e.dead && e.x>p.x && e.x<p.x+115);
  const ho=L.raw(p.x+44)<p.y-36;
  if(p.gr&&(d<=33||e||ho)) {p.pad.jp=0;sprung=i;}
  p.pad.j=1;p.pad.r=1;p.pad.jp+=1/120;
  if(i-sprung===41&&!p.gr && L.gaps.some(a=>a.x1-a.x0>=195&&p.x>a.x0&&p.x<a.x1))p.pad.jp=0;
  if(i%180===0) {if(Math.abs(last-p.x)<3)stuck++;else stuck=0;last=p.x;if(stuck>=3)break;}
  G.fr++;sim(1/120);
  if(p.bub) { log.push([Math.round(p.x),Math.round(p.y),p.safe.x]); if(log.length>6)break; }
  if(i%400===0)render(.1);
}
return [w,p.x,p.y,p.hp,p.gr,G.time,G.st,G.items,log,L.gaps.filter(g=>Math.abs(g.x0-p.x)<330)]
})"""))
print('Hauptstrecke',lauf)
assert all(row[6]=='win' and row[7][1] and not row[8] for row in lauf)
tauch=(ev("""()=>['matti','piet'].map(w=>{
Save.d.hero=w;startLevel('kor');G.st='play';G.skip=true; UI.hudInit();UI.hud();
const L=G.L,p=G.P[0], log=[],tor=L.ents.find(o=>o.type==='spalte');bonusRein(tor);
let hp=p.hp,m=8;
for(let i=0;i<11000 && G.st==='play';i++){
  let x=p.x;
  let y= x>11155&&x<12120? (x<11530?375:x<11810?456:364):
    x>9560&&x<10450?(x<9970?360:x<10170?438:356):
    x>4000&&x<4580?381:x>5340&&x<6000?380:x>6800&&x<7580?355:x>7980&&x<8500?364:120;
  p.pad.j=+(p.y+p.vy*.09>y+3); p.pad.d=+(p.y+p.vy*.09<y-3);
  G.fr++;sim(1/120);
  if(p.hp<hp) {log.push([x,Math.round(p.y),p.tauch.luft]);hp=p.hp;}
  if(x>9500)m=Math.min(m,p.tauch.luft);
  if(i%300===0)render(.01);
}
const ok=G.L.erfolg;
for(let i=0;i<400;i++){ if(G.blende)blendeSchritt(1/120);else sim(1/120); }
return [w,ok,log,m,G.L===L,!!G.bonus,!!p.tauch,p.x,p.hp]
})"""))
print('Tauchen',tauch)
assert all(r[1] and not r[2] and r[3]>0 and r[4] and not r[5] and not r[6] for r in tauch)
assert ev("""()=>{
 Save.d.two=true; startLevel('kor');G.st='play';G.skip=false;G.paused=true;
 UI.hudInit();UI.hud();const L=G.L,p=G.P[0],tor=L.ents.find(o=>o.type==='spalte');
 p.hp=2; p.x=tor.x;p.y=tor.y;p.gr=true;p.pad.d=1;
 sim(.005);if(!G.blende)return false;
 for(let i=0;i<14 && G.blende;i++)blendeSchritt(.1);
 if(!G.bonus || document.querySelectorAll('.luft').length!==2)return false;
 G.skip=true;
 for(let i=0;i<3000&&!G.blende;i++)sim(1/120);
 if(!G.blende||G.L.erfolg)return false;
 G.skip=false;for(let i=0;i<14 && G.blende;i++)blendeSchritt(.1);
 return L===G.L && !G.bonus && !p.tauch && p.hp===2 && !document.querySelector('.luft') && G.P.every(q=>q.x>tor.x && isFinite(L.raw(q.x)));
}""")
assert not errors, errors
print('Bonuszugang und Rückkehr nach Fehlschlag zu zweit OK')
b.close()
a.stop()
server.shutdown()
