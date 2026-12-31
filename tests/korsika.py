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
assert ev("document.querySelectorAll('#land .ort').length") == 7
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
   run(12);if(q.luft!==0||p.hp!==hp || Math.abs(G.cam.x-1800)>.001)return false;
   UI.togglePause();const x=G.cam.x;run(3);
   if(x!==G.cam.x||p.hp!==hp)return false; UI.togglePause();
   run(1);if(p.hp!==hp-.5)return false;
   run(1);if(p.hp!==hp-1)return false;
   p.y=155;run(.5);if(Math.abs(q.luft-2.4)>.001)return false;
   run(2);if(q.luft!==12)return false;
   Input.keys.ArrowDown=true;run(.5);if(q.luft>=12)return false;
 }
 Tauchen.aufraeumen();return true;
}""")
print('Luft, Schaden und Pause bei 20/30/60/120 Hz OK')
# Alle Rinnen tragen sicher hinab: ohne Eingabe im Rutschen, mit Gegensteuerung, Turbo und Dauersprung in Hüpfern.
assert ev("""()=>{
  for(const who of ['matti','piet']){
    Save.d.hero=who;startLevel('kor');G.st='play';G.skip=true; UI.hudInit();UI.hud();
    const L=G.L,p=G.P[0], k=L.kor, rinnen=k.teile.filter(t=>t.art==='rutsche');
    if(rinnen.length!==1 || k.bruecken.some(q=>!q.hinten && q.x>=k.bavella)) return false;
    for(const q of rinnen) for(const luft of [false,true]) {
      const x=q.x+1;
      Object.assign(p,{x,y:L.raw(x)-(luft?120:0),gr:!luft,vx:0,vy:luft?-500:0,
          on:null,bach:false,bub:null,inv:0,slide:0,dash:luft ? .2 : 0});
      G.zone=zoneAt(x);camSnap();
      let boden=false;
      for(let i=0;i<1800 && p.x<q.x+q.w;i++) {
        // Gegensteuern im Strom, auf den Felsrücken der Gabelung läuft der Springer selbst weiter.
        const alt=p.x, frei=i>30&&!p.bach;Object.assign(p.pad,{l:+(luft&&!frei),r:+frei,j:+luft,jp:luft?0:9,sp:luft?0:9});
        G.fr++;sim(1/120);
        if(p.bach && p.x<=alt || p.bub || !Number.isFinite(p.y)) throw Error('Rinne '+[q.x,p.x,p.y,!!p.bub]);
        if(p.x>=q.x+q.w) break;
        if(!luft && (!p.bach || poseOf(p).an!=='slide') || p.bach && p.gr && poseOf(p).an!=='slide' || p.bach && p.gr && Math.abs(L.raw(p.x)-p.y)>1)
          throw Error('Haltung '+[q.x,p.x,p.y,L.raw(p.x),poseOf(p).an]);
        boden ||= p.gr;
      }
      if(!boden || p.x<q.x+q.w) return false;
    }
    const g=L.gaps.find(g=>g.x0>k.meer && g.kind==='water');
    p.x=(g.x0+g.x1)/2; p.y=g.see-3; p.gr=false; p.vy=160;p.on=null;
    vertical(p,1/120,true); if(p.bub) return false;
    G.cam.y=g.see-VH-200;
    p.y=g.see+64;vertical(p,1/120,true); if(!p.bub || p.bub.sy<g.see) return false;
    const watt=k.teile.find(q=>q.art==='watt');
    G.parts.length=0;dust(watt.x+150,watt.y);if(G.parts.length) return false;
  }
  Input.clear();return true;
}""")
print('Wasserrutsche, Landungen aus der Luft, Wasser und Rettungsblase OK')

# Kiesel visiert einen festen Punkt an und zieht sich nach dem Wurf hinter den Stein zurück.
assert ev("""()=>{
  startLevel('kor'); G.st='play'; G.skip=true; UI.hudInit(); UI.hud();
  const p=G.P[0], e=G.L.ents.find(q=>q.type==='kiesel'), hp=p.hp, x=e.x-230;
  Object.assign(p,{x,y:G.L.raw(x),gr:true,inv:0});
  camSnap();
  const lauf=n=>{for(let i=0;i<n;i++){G.fr++;sim(1/120);}render(0);};
  lauf(80);
  if(e.phase!=='wurf' || Math.abs(e.ziel-x)>1) return false;
  lauf(100);
  if(!G.L.ents.some(q=>q.type==='wurfstein' && !q.dead)) return false;
  lauf(120);
  return p.hp===hp-.5 && e.phase==='versteckt' && e.h<.1;
}""")
print('Kiesel, Wurfziel, Treffer und Deckung OK')

# Der Läufer schaut im Flug voraus wie ein Kind: Reicht es nicht bis zum Fels, folgt der Doppelsprung,
# reicht es ohne Schwung, lässt er den Knopf los. Die Abstände sind jetzt zu verschieden für feste Zeiten.
lauf=(ev("""()=>['matti','piet'].map(w=>{
Save.d.hero=w;startLevel('kor');G.st='play';G.skip=true; UI.hudInit();UI.hud();
const L=G.L,p=G.P[0], log=[];let stuck=0,last=0;
let sturzbahn=0;
const flug=(r)=>{
  let {x,y,vx,vy}=p;
  for(let i=0;i<100;i++){
    const alt=y;vx=r?Math.min(345,vx+33):Math.max(0,vx-12);
    if(L.raw(x+17)<y-32)vx=0;
    x+=vx/60;vy=Math.min(1150,vy+(vy>0?2650:2300)/60);y+=vy/60;
    if(vy<=0)continue;
    const g=L.raw(x);
    if(g<1e8&&y>=g)return L.raw(x+14)<1e8&&L.raw(x-14)<1e8;
    if(L.plats.some(s=>x>s.x+6&&x<s.x+s.w-6&&alt<=oben(s,x)+8&&y>=oben(s,x)))return true;
  }
  return false;
};
// Steilwand: immer auf den nächsthöheren Tritt springen, vor dem Mufflon warten, dann durchs Loch und in die Tiefe.
const wand=L.kor.steilwand, tritte=[...L.plats.filter(q=>q.kind==='vorsprung'&&q.w!==170).map(q=>({q,x:q.x+q.w/2,y:q.y})),...L.ents.filter(e=>e.type==='federast'&&!e.fall).map(e=>({x:e.x,y:e.y})),{x:wand.x+wand.w+120,y:wand.y-wand.h}].sort((a,b)=>b.y-a.y);
let zielTritt=null, hoch=false;
const klettern=()=>{
  const P=p.pad; P.l=0;
  if(p.x>wand.x+wand.w) { P.r=1; if(p.gr) { P.j=+(p.x>=L.kor.loch.kante-190); if(P.j) P.jp=0; } /* zur Kastanie und mit demselben Sprung hinaus */ return; }
  if(!p.gr) {
    if(p.vy<-1150 && !hoch) { hoch=true; zielTritt=tritte.find(z=>z.y<p.y-330); }
    if(zielTritt) { const d=zielTritt.x-p.x; P.r=+(d>18); P.l=+(d< -18); if(p.vy>-60&&p.dj&&p.y>zielTritt.y-20) {P.j=1;P.jp=0} else P.j=+(p.vy<0); } return;
  }
  hoch=false; zielTritt=tritte.find(z=>z.y<p.y-20&&!z.q?.gone); const d=zielTritt.x-p.x;
  if(p.y-zielTritt.y>300) { const m=L.ents.find(e=>e.type==='mufflon'); P.r=+(p.x<m.x0-120); P.j=0; zielTritt=null; return; }
  P.r=+(d>0); P.l=+(d<0); if(Math.abs(d)<250) {P.j=1;P.jp=0} else P.j=0;
};
for(let i=0;i<46000 && G.st==='play';i++){
  if(G.blende || p.durch || p.sturz || p.x>wand.x+40 && p.x<L.kor.sturz.x) {
    klettern(); p.pad.jp+=1/120; G.fr++; if(G.blende) blendeSchritt(1/120); else sim(1/120);
    if(i%400===0)render(.1);
    if(i%180===0) { if(!G.blende && Math.abs(last-p.x)+Math.abs((p.lasty||0)-p.y)<3)stuck++; else stuck=0; last=p.x; p.lasty=p.y; if(stuck>=6)break; }
    if(p.sturz) sturzbahn++; continue;
  }
  p.pad.l=0;
  let r=1,neu=false;
  // Auf dem Delfin stehen bleiben, bis er am Ufer ankommt
  const delfin=L.ents.find(e=>e.type==='delfin');
  if(p.on===delfin.q && delfin.st!=='ufer') { delfin.ritt=1; p.pad.r=p.pad.j=0; G.fr++; sim(1/120); if(i%400===0)render(.1); last=p.x; continue; }
  if(p.bach) neu=p.gr&&L.ents.some(e=>e.type==='treibholz'&&!e.dead&&e.x>p.x&&e.x-p.x<Math.max(120,p.vx*.27));
  else if(p.gr) {
    const g=L.gaps.find(g=>g.x0>=p.x-5), d=g?g.x0-p.x:1e5;
    const e=L.ents.find(e=>['crate','wisp','knuff','hopsi'].includes(e.type)&&!e.dead && e.x>p.x && e.x<p.x+115 && Math.abs(e.y-p.y)<120);
    const loch=L.kor.blau.x-p.x;      // am Felsloch springt der Läufer hinüber
    neu=d<=26&&!p.on||e||L.raw(p.x+44)<p.y-36||p.on&&p.x>p.on.x+p.on.w-26;
    if(L.kor.blau.weg&&loch>82&&loch<330) neu=loch<112;
  } else if(!p.bub && p.x>delfin.a-330 && p.x<delfin.a+1700 && delfin.st==='da') {
    r=+(p.x<delfin.a-12); p.pad.l=+(p.x>delfin.a+12);
  } else if(!p.bub) {
    const weit=flug(1),kurz=flug(0);
    r=+(weit||!kurz);neu=!weit&&!kurz&&p.dj&&p.vy>-60;
  }
  p.pad.j=1;p.pad.r=r;p.pad.jp=neu?0:p.pad.jp+1/120;
  if(i%180===0) {if(Math.abs(last-p.x)<3)stuck++;else stuck=0;last=p.x;if(stuck>=3)break;}
  G.fr++;sim(1/120);
  if(p.bub) { log.push([Math.round(p.x),Math.round(p.y),p.safe.x]); if(log.length>6)break; }
  if(i%400===0)render(.1);
}
if(!p.gipfel || sturzbahn<240) throw Error('Kanonenloch nicht durchsprungen '+[p.x-wand.x,wand.y-p.y,p.hp,sturzbahn]);
if(!L.ents.find(e=>e.type==='delfin').ritt) throw Error('Kein Delfinritt '+JSON.stringify([p.x,p.y,G.st,p.hp,log,p.safe.x,L.ents.find(e=>e.type==='delfin').a]));
return [w,p.x,p.y,p.hp,p.gr,G.time,G.st,G.items,log,L.gaps.filter(g=>Math.abs(g.x0-p.x)<330)]
})"""))
print('Hauptstrecke',lauf)
# Kanonenloch: Laufen und Sprinten enden an der Kante, der Sprung führt hinaus. Im Becken platscht es nur bei der Landung groß.
assert ev('''()=>[1,2].every(n=>{
  Save.d.two=n===2; startLevel('kor'); G.st='play'; G.skip=true; UI.hudInit(); UI.hud(); Input.clear();
  const L=G.L,h=L.kor.loch,st=L.kor.sturz,p=G.P[0],lauf=(z,f)=>{for(let i=0;i<z;i++){for(const q of G.P)q.pad.jp+=1/120;f&&f(i);G.fr++;if(G.blende)blendeSchritt(1/120);else sim(1/120);}};
  G.P.forEach((q,i)=>Object.assign(q,{x:h.kante-300-i*50,y:L.raw(h.kante-300),gr:true,vx:0,inv:0})); G.zone=zoneAt(p.x); camSnap();
  lauf(480,i=>{p.pad.r=1;if(i%90===0)p.pad.f=1;else p.pad.f=0;});
  if(p.x!==h.kante||p.durch||!p.gr||G.blende) throw Error('Kante hält nicht '+[p.x-h.kante,!!p.durch,p.gr]);
  lauf(1,()=>{p.pad.j=1;p.pad.jp=0;}); lauf(60,()=>{p.pad.j=1;});
  if(!G.P.every(q=>q.durch)) throw Error('Sprung zählt nicht für alle');
  p.pad.r=p.pad.j=0; for(let i=0;i<40&&!G.P.every(q=>q.unten&&q.gr);i++) lauf(60);
  if(!G.P.every(q=>q.unten)) throw Error('nicht gelandet '+G.P.map(q=>[q.x-st.x,q.y-st.see,q.sturz]));
  lauf(120); const t=st.platsch.t,s=G.stars;
  for(let k=0;k<3;k++) lauf(150,i=>{p.pad.j=+(i<30);if(!i)p.pad.jp=0;});
  Save.d.two=false; if(st.platsch.t!==t||G.stars-s>3) throw Error('Hüpfer platscht '+[G.stars-s]); return true;
})''')
print('Kante, Sprung und Becken OK')
assert all(row[6]=='win' and row[7][1] and not row[8] for row in lauf)
assert ev("""()=>{
  for(const who of ['matti','piet']){
    Save.d.hero=who; startLevel('kor');G.st='play';G.skip=true;UI.hudInit();UI.hud();
    bonusRein(null);
    const p=G.P[0],L=G.L;
    p.pad.r=1;for(let i=0;i<40;i++) sim(1/120);
    const v=p.vx;p.pad.r=0;for(let i=0;i<20;i++)sim(1/120);
    if(!(p.vx>0 && p.vx<v && p.vx>v*.4)) return false;
    const tiere=L.tiere;
    for(const art of ['fisch','igel','mur']){
      const o=tiere.find(o=>o.art===art);
      L.stars=[];G.stars=5;L.tiere=[o];p.inv=0;p.hurt=0;
      if(art==='mur') o.angriff=.85;
      p.x=art==='mur'?o.wx-128:o.x; p.y=art==='mur'?o.wy-16:o.y+(o.a?o.a*Math.sin((G.time+1/120)*2+o.x):0);
      G.cam.x=p.x-214;const hp=p.hp;
      sim(1/120);sim(1/120);render(0);
      if(p.hp!==hp-.5 || G.stars!==2)throw Error(art+' '+[p.hp,hp,G.stars,p.x,p.y,o.x,o.y,o.dy]);
    }
    Tauchen.aufraeumen();
  }
  return true;
}""")
# Muränen in den hohen Löchern: wohnen deutlich über dem Grund, schnappen auf beiden Seiten zu und treffen dort, wo man ihren Kopf sieht
loch=ev('''()=>{
  Save.d.hero='matti'; startLevel('kor');G.st='play';G.skip=true;UI.hudInit();UI.hud();bonusRein(null);
  const p=G.P[0],L=G.L,alle=L.tiere.filter(o=>o.loch),aus=[];
  for(const o of alle){
    L.stars=[];L.tiere=[o];Object.assign(p,{inv:9,hurt:0,vx:0,vy:0,hp:4,x:o.wx-o.f*150,y:o.wy+60});G.cam.x=p.x-300;o.angriff=0;o.ruhe=0;
    let max=0,kopf=0; for(let i=0;i<150;i++){G.cam.x=p.x-300-150/120;sim(1/120);if(o.aus>max){max=o.aus;kopf=o.x;}}
    o.angriff=.85;p.inv=0;p.hurt=0;p.x=o.wx-o.f*124;p.y=o.wy+18;G.cam.x=p.x-300;const hp=p.hp;sim(1/120);render(0);
    aus.push([max>.95,Math.sign(o.wx-kopf)===o.f,p.hp===hp-.5,o.wy<520]);
  }
  Tauchen.aufraeumen(); return aus;
}''')
print('Hohe Muränen',loch)
assert len(loch)==7 and all(all(z) for z in loch), loch
print('Gleiten, Fisch, Seeigel, Muräne, Sterne und Trefferpause OK')
tauch=(ev("""()=>['matti','piet'].map(w=>{
Save.d.hero=w;startLevel('kor');G.st='play';G.skip=true; UI.hudInit();UI.hud();
const L=G.L,p=G.P[0], log=[],tor=L.ents.find(o=>o.type==='spalte');bonusRein(tor);
let hp=p.hp,m=8;
for(let i=0;i<11000 && G.st==='play';i++){
  let x=p.x;
  let y= x>2390&&x<2870?543:x>11155&&x<12120? (x<11530?375:x<11810?456:364):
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
 sim(.005);if(!G.P.every(q=>q.ab)||G.blende)return false; p.pad.d=0;      // Kopfsprung ins blaue Loch, erst danach die Blende
 for(let i=0;i<300&&!G.blende;i++)sim(1/120); if(!G.blende)return false;
 for(let i=0;i<14 && G.blende;i++)blendeSchritt(.1);
 if(!G.bonus || document.querySelectorAll('.luft').length!==2)return false;
 G.skip=true;
 for(let i=0;i<3000&&!G.blende;i++)sim(1/120);
 if(!G.blende||G.L.erfolg)return false;
 G.skip=false;for(let i=0;i<14 && G.blende;i++)blendeSchritt(.1);
 return L===G.L && !G.bonus && G.P.every(q=>!q.ab && !q.fort && !q.kl) && !p.tauch && p.hp===2 && !document.querySelector('.luft') && G.P.every(q=>q.x>tor.x && isFinite(L.raw(q.x)));
}""")
assert ev('''()=>{ // beide nebeneinander: beide springen, danach sind sie im Tauchgang
 Save.d.two=true; startLevel('kor');G.st='play';G.skip=false;G.paused=true; UI.hudInit();UI.hud(); const tor=G.L.ents.find(o=>o.type==='spalte');
 G.P.forEach((q,i)=>Object.assign(q,{x:tor.x-i*70,y:tor.y,gr:true})); G.zone=zoneAt(tor.x); camSnap(); G.P[1].pad.d=1; sim(.005); G.P[1].pad.d=0;
 for(let i=0;i<400&&!G.blende;i++)sim(1/120); if(!G.blende||!G.P.every(q=>q.fort))return false;
 for(let i=0;i<14&&G.blende;i++)blendeSchritt(.1); const ok=!!G.bonus&&G.P.every(q=>q.tauch&&!q.fort&&!q.ab); Tauchen.aufraeumen(); Save.d.two=false; return ok;
}''')
assert ev('''()=>{ // Felsloch: ein Sprung trägt hinüber, ohne Sprung geht es hinein, nach dem Tauchgang wirft der Sprudel heraus
 if(LOCH!==2)return false; const start=()=>{ Save.d.two=false; startLevel('kor');G.st='play';G.skip=false;G.paused=true; UI.hudInit();UI.hud(); const k=G.L.kor.blau,p=G.P[0]; Object.assign(p,{x:k.x-300,y:G.L.raw(k.x-300),gr:true}); G.zone=zoneAt(p.x); camSnap(); return [k,p,G.L.ents.find(o=>o.type==='spalte')]; };
 let [k,p,e]=start(), ab=0; for(let i=0;i<300;i++){ p.pad.r=1; if(p.gr&&p.x>k.x-110&&p.x<k.x-80){p.pad.j=1;p.pad.jp=0;} sim(1/120); ab|=!!p.ab; if(p.x>k.x+240)break; }
 if(ab||p.x<k.x+200||p.hp<1||e.zu)return 'Sprung '+[ab,p.x-k.x,p.hp];
 [k,p,e]=start(); for(let i=0;i<400&&!p.ab;i++){ p.pad.r=1; sim(1/120); } if(!p.ab)return 'kein Einstieg';
 for(const f of [1,-1]) { [k,p,e]=start(); e.zu=true; const hp=p.hp; Object.assign(p,{x:k.x,y:k.y,f,gr:true,vy:0}); for(let i=0;i<260;i++)sim(1/120); if(p.ab||p.hp!==hp||!p.gr||Math.abs(p.x-k.x)<80)return 'Sprudel '+[f,p.x-k.x,p.gr]; }
 return true;
}''') is True
q=b.new_page(viewport={'width':1024,'height':768},service_workers='block'); q.on('pageerror',lambda e:errors.append(e.stack))
q.goto('http://127.0.0.1:%s/?loch=1' % server.server_port); q.wait_for_function("typeof UI!=='undefined'&&UI.cur==='title'")
assert q.evaluate('''()=>{ // Variante 1 bleibt spielbar: hinten im Meer, ↓ springt hinein
 startLevel('kor');G.st='play';G.skip=false;G.paused=true; UI.hudInit();UI.hud(); const e=G.L.ents.find(o=>o.type==='spalte'),p=G.P[0]; if(LOCH!==1||G.L.kor.blau.weg)return false;
 Object.assign(p,{x:e.x,y:e.y,gr:true}); G.zone=zoneAt(p.x); camSnap(); for(let i=0;i<30;i++)sim(1/120); if(p.ab)return false; p.pad.d=1; sim(1/120); p.pad.d=0; for(let i=0;i<300&&!G.blende;i++)sim(1/120); if(!G.blende)return false;
 for(let i=0;i<14&&G.blende;i++)blendeSchritt(.1); return !!G.bonus&&!!p.tauch;
}''')
assert not errors, errors
print('Bonuszugang und Rückkehr nach Fehlschlag zu zweit OK')
b.close()
a.stop()
server.shutdown()
