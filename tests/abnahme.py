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
p.emulate_media(reduced_motion="reduce")
p.goto('http://127.0.0.1:%s' % server.server_port)
ev = p.evaluate
titel = "window.UI?.cur==='title' && !document.getElementById('ladering')"
p.wait_for_function(titel)
assert ev("!$('dreh').offsetWidth && !!$('b-play').offsetWidth")
print('Titelbild direkt nach dem Laden OK')

# Ladering, solange das Titelbild fehlt.
anfragen = []
muster = '**/bg/titel.webp*'
p.route(muster, lambda route: anfragen.append(route))
p.reload(wait_until='domcontentloaded')
assert ev("!!document.getElementById('ladering')?.offsetWidth && UI.cur==='startbild'")
for route in anfragen:
    route.continue_()
p.unroute(muster)
p.wait_for_function(titel)
print('Ladeanzeige OK')

# Hochkant liegt der Drehhinweis über allem. Tippen und Tasten lösen nichts aus.
p.set_viewport_size({'width':768,'height':1024})
assert ev("document.elementFromPoint(384,600).id") == 'dreh'
p.keyboard.press('Enter')
assert ev("UI.cur") == 'title'
p.set_viewport_size({'width':1024,'height':768})
assert ev("!$('dreh').offsetWidth")
print('Drehhinweis OK')

# Ein verspäteter Download darf weder die Einstellungen noch einen neu geöffneten Titel verlassen.
for zurueck, fehler in [(False, False), (True, False), (False, True)]:
    ev("""async()=>{
      await UI.menu;
      UI.menu=new Promise((ok,nein)=>{window.freigeben=fehler=>fehler?nein():ok()});
    }""")
    p.locator('#b-play').tap()
    assert ev("$('b-play').classList.contains('wart')")
    p.locator('#b-einst').tap()
    if zurueck:
        p.locator('#b-einz').tap()
    ev("fehler=>freigeben(fehler)", fehler)
    assert ev("UI.cur") == ('title' if zurueck else 'einst')
    assert not ev("$('b-play').classList.contains('wart')")
    if not zurueck:
        p.locator('#b-einz').tap()
p.locator('#b-play').tap()
p.wait_for_function("UI.cur==='wahl'")
assert not ev("$('b-play').classList.contains('wart')")
p.locator('#b-wahlz').tap()
print('Verzögerter Menüwechsel OK')


def load(world):
    ev("id=>{G.skip=false;UI.load(id)}", world)
    p.wait_for_function("id=>G.st==='play' && G.id===id && !G.bonus", arg=world)
    ev("G.skip=G.paused=true")


# Die Elternabfrage muss eine zurückgenommene Lösung verwerfen.
ev("""()=>{
  Save.d.bank=444; UI.einst(); UI.loeschen();
  for(const z of String(UI.ca[0]*UI.ca[1])) UI.ziffer(z);
  UI.ziffer('<');
}""")
p.wait_for_timeout(450)
assert ev("Save.d.bank") == 444
ev("UI.back()")

# Defekte Teildaten dürfen die intakten Rekorde und das Guthaben nicht löschen.
assert ev("""()=>{
  localStorage.setItem(Save.key, JSON.stringify({
    bank:701,items:{ost:[1]},hs:{ost:{},kor:[null,{w:'piet',p:410,z:20,g:0}]},
    bonus:{kor:true},best:{atl:{stars:23,time:19,med:2}}
  }));
  Save.load();
  return Save.d.bank===701 && Save.d.items.ost.join('')==='100' && !Save.d.hs.ost.length
    && Save.d.hs.kor[0].p===410 && Save.d.best.atl.stars===23 && Save.d.bonus.kor.s===0;
}""")
# Jeden Kauf mit einem Stern zu wenig und mit passendem Guthaben prüfen.
prices = ev("""async()=>{
  await Promise.all([UI.menu,loadImg('vor','fig/vorschau.webp')]);
  const geprueft={};
  for(const [w,extras] of [['matti',false],['matti',true],['piet',true]]){
    UI.hs=extras;
    const auswahl=extras ? [WEIT[w],...SPEZ,{id:'slot2',cost:1200,n:'Zweites Extra'}] : OUTFITS;
    for(const [i,o] of auswahl.entries()){
      if(!o.cost || o.id in geprueft)continue;
      const waehle=n=>{
        Save.d=Save.neu(); Save.d.bank=n; UI.hut(w);
        document.querySelectorAll('#hutliste button')[i].click();
      };
      waehle(o.cost-1);
      if($('k-p').textContent!=='Noch 1 Stern!' || !$('k-ja').disabled)throw Error('Fehlbetrag '+o.id);
      UI.start();
      if(document.activeElement!==$('k-nein'))throw Error('Fokus ohne Guthaben '+o.id);
      $('k-nein').click();
      waehle(o.cost);
      if($('k-p').textContent!==o.cost.toLocaleString('de-DE') || $('k-ja').disabled ||
         $('k-n').textContent!==o.n)throw Error('Anzeige '+o.id);
      UI.start();
      if(document.activeElement!==$('k-ja'))throw Error('Kauffokus '+o.id);
      $('k-ja').click();
      if(Save.d.bank!==0)throw Error('Abrechnung '+o.id);
      geprueft[o.id]=o.cost;
    }
  }
  Save.d=Save.neu();Save.put();return geprueft;
}""")
print('Shop',prices)
assert len(prices)==16 and prices['slot2']==1200
load('ost')
ev("""()=>{
  window.neu=(id,two=false,grade=1)=>{
    Save.d=Save.neu(); Save.d.two=two; Save.d.grade.matti=Save.d.grade.piet=grade;
    startLevel(id); G.st='play'; G.skip=G.paused=true; UI.hudInit(); UI.hud(); Input.clear();
    return G.P[0];
  };
  window.ticks=(n=1)=>{
    for(let i=0;i<n;i++){
      G.fr++;
      if(G.blende) blendeSchritt(1/120); else sim(1/120);
      for(const p of G.P) p.pad.jp+=1/120;
    }
  };
  window.setze=(p,x)=>{Object.assign(p,{x,y:G.L.raw(x),gr:true,mode:zoneAt(x).mode});camSnap()};
}""")
assert ev("""()=>{
  Input.clear(); Input.tipp.Space=true; Input.poll(.01,false);
  Input.poll(.01,false); Input.tipp.Space=true; Input.poll(.01,false);
  if(Input.pads[0].jp!==0) return false;
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[null,{axes:[1,0],buttons:[]}]});
  Input.poll(.01,true); const ok=!Input.pads[0].r && Input.pads[1].r;
  delete navigator.getGamepads; Input.clear(); return !!ok;
}""")

# Alle Weltvarianten bauen. Die sieben Reiseziele haben verschiedene Kristalle.
counts = ev("""()=>{
  const counts={};
  if(new Set(ORDER.filter(id=>id!=='boss').map(id=>LEVELS[id].gem)).size!==7)throw Error('Kristall');
  for(const id of ORDER) for(let g=0;g<4;g++){
    neu(id,false,g); const L=G.L;
    const fahnen=id==='tur'?[11,11,11,5]:id==='kor'?[5,5,4,3]:id==='atl'?[6,5,4,3]:id==='tha'?[4,4,4,1]:id==='boss'?[4,3,3,1]:[3,2,2,1];
    if(L.checks.length!==fahnen[g])throw Error('Fahnen '+id+' '+g+' '+L.checks.length);
    if(L.items.length!==3 || L.checks.some(o=>!Number.isFinite(L.raw(o.x))) ||
       L.stars.some(s=>!Number.isFinite(s.x)||(!s.fl&&!Number.isFinite(s.y))||s.x>L.goalX))
      throw Error('Platzierung '+id+' '+g+' '+L.items.length+' '+L.checks.map(o=>[Math.round(o.x),L.raw(o.x)])+' '+L.stars.filter(s=>!(s.x<=L.goalX)).length);
    if(L.deco.some(d=>d.n==='wolkh'))throw Error('Wolkenanker '+id);
    const pend=L.plats.filter(q=>q.pend), lift=L.plats.filter(q=>q.kind==='hebe');
    if(lift.some(q=>!q.halt) || pend.some(q=>!q.halt && id!=='tha'))throw Error('Aufhängung '+id);
    if(g===1) counts[id]=[pend.length,lift.length,L.stars.length+L.ents.filter(e=>e.type==='ring').reduce((n,e)=>n+(e.wert||3),0)];
  }
  return counts;
}""")
print('Schaukeln, Aufzüge, Sternwert mit Ringen', counts)
budget = [v for k,(_,_,v) in counts.items() if k != 'boss']
assert min(budget) >= 330 and max(budget) <= 400 and max(budget)-min(budget) <= 50
assert ev("SPEZ[0].cost") <= min(budget)/2
fund = ev("""()=>ORDER.map(id=>{
  const p=neu(id),L=G.L;
  const kisten=L.ents.filter(e=>e.type==='crate');
  for(const e of kisten){
    if(L.stars.some(s=>Math.abs(s.x-e.x)<54 && Math.abs(s.y-e.y+29)<54))
      throw Error('Stern in der Kiste '+id+' '+e.x);
    if(!e.gut)continue;
    if(!L.plats.some(q=>!q.T && e.x-27>=q.x && e.x+27<=q.x+q.w && Math.abs(e.y-oben(q,e.x))<2))
      throw Error('Halt der Kiste '+id+' '+e.x);
    const alt=L.ents.length;
    Object.assign(p,{vx:0,vy:0,on:null,bub:null,inv:100});p.pad.sp=p.pad.jp=9;
    setze(p,e.x);
    for(let i=0;i<118&&!e.dead;i++){p.pad.j=1;if(i===2||i===43)p.pad.jp=0;ticks();}
    if(!e.dead || !L.ents.slice(alt).some(f=>f.type==='fund'))throw Error('Fund '+id+' '+e.x);
  }
  return kisten.filter(e=>e.gut).length;
})""")
print('Fundkisten ohne Extra geöffnet',fund)
assert all(fund)
bonus = ev("""()=>ORDER.map(id=>{
  neu(id); bonusRein(null);
  const L=G.L;
  const wert=L.stars.length*(L.D.dive ? 2:1)+L.ents.filter(e=>e.type==='ring').reduce((n,e)=>n+(e.wert||3),0);
  if(L.stars.some((s,i)=>!Number.isFinite(s.y)||s.x<0||s.x>L.len||
       L.stars.slice(i+1).some(q=>Math.hypot(s.x-q.x,s.y-q.y)<34)))throw Error('Bonussterne '+id);
  if(L.D.dive) Tauchen.aufraeumen();
  return wert;
})""")
print('Bonuswerte',bonus)
# Im Inselflug liegen Sterne in zwei Etagen; auf einer Fahrt erreicht man immer nur eine davon.
assert min(bonus)>=140 and max(bonus[1:])<=195 and bonus[0]<=245
# Lanzarote hat statt der Klippe (zwei Schwingseile, ein Aufzug) den Aufstieg an der Famara.
assert counts['lan'][:2] == [0,0] and counts['dus'][:2] == [0,0]      # Düsseldorf: Wäscheleinen und Riesenrad statt Hochweg
assert sum(x[0] for x in counts.values()) >= 12 and sum(x[1] for x in counts.values()) >= 3   # die Burg zeigt statt Schaukeln den Erinnerungssturm
assert ev("""()=>{
  const p=neu('ost'); setze(p,G.L.goalX-43);
  Object.assign(p,{ko:4,hp:0,vx:120,vy:0}); ticks(8);
  return G.st==='play' && !Save.d.done.ost;
}""")
assert ev("""()=>{
  const p=neu('ost'); setze(p,G.L.goalX-42); p.vx=345; p.pad.r=1;
  G.L.stars=[{x:p.x+85,y:p.y-52}]; G.stars=10; ticks(120);
  return G.st==='win' && G.stars===10 && Save.d.bank===10 && Save.d.best.ost.stars===10;
}""")

# Grummels Wolkenschrein: beide Kinder laufen ohne Sprung die Stufen hinauf bis zum Kristall.
schrein = ev("""()=>['ost','dus','atl','kor','tur','lan','tha'].filter(id=>{
  const p=neu(id); p.inv=9; setze(p,G.L.goalX-380); G.L.ents=[]; p.pad.r=1;
  for(let i=0;i<300 && G.st==='play';i++) ticks(1);
  return G.st!=='win';
})""")
assert not schrein, schrein

# Der erstarrte Kraterdeckel trägt beim Darüberlaufen. Drei Sprünge oder ein Donnerstampfer brechen ihn auf.
kruste = ev("""()=>{
  const p=neu('lan'),v=G.L.verst[0],q=v.kruste,e=G.L.ents.find(o=>o.type==='kruste');
  setze(p,v.x0+230); p.y=v.rand; p.pad.r=1; ticks(140); const lauf=!q.gone && p.x>v.x0+500;
  p.pad.r=0; setze(p,v.x0+395); p.y=v.rand; p.vx=0; p.gr=false; ticks(40); let n=0;
  while(!q.gone && n<8){n++; p.pad.j=1; p.pad.jp=0; ticks(40); p.pad.j=0; ticks(100);}
  ticks(120);
  const r=neu('lan'),w=G.L.verst[0]; setze(r,w.x0+395); r.y=w.rand-200; r.gr=false; stampfStart(r); ticks(120);
  return [lauf,n,p.y>v.rand+90,!!w.kruste.gone];
}""")
print('Kraterdeckel',kruste)
assert kruste == [True,3,True,True]

# Ein Rücksprung zum Ausgang in der Magmakammer muss ohne Spezialfähigkeit klappen.
assert ev("""()=>{
  const p=neu('lan'),v=G.L.verst[0], e=G.L.ents.find(o=>o.type==='portal');
  v.kruste.gone=1; G.L.ents.find(o=>o.type==='kruste').dead=1;
  setze(p,v.x0+395); p.y=v.rand; p.gr=false;
  for(let i=0;i<320&&!e.zu;i++){
    if(i===150){p.pad.j=1;p.pad.jp=0;p.pad.l=1;}
    if(p.x<e.x+16)p.pad.l=0;
    ticks();
  }
  return !!e.zu;
}""")
# Gemeinsame Ringe zählen einmal, der Nachzügler kann wieder mitspielen.
p.set_viewport_size(dict(width=390,height=844))
ev("resize()")
flight = ev("""()=>{
  const p=neu('ost',true),q=G.P[1];
  bonusRein(G.L.ents.find(o=>o.type==='portal'));
  const r=G.L.ents.find(e=>e.type==='ring');
  const test={...r,x:p.x,y:p.y-60}; const vorher=q.x; q.x=p.x;
  E.ring.u(test,1/120); q.x=vorher;
  if(G.stars!==2)throw Error('Wert Drachenring '+G.stars);
  p.pad.r=1; q.pad.l=1;
  let b=null,n=0,stuck=0;
  for(let i=0;i<10000 && G.st==='play';i++){
    if(q.bub){q.pad.l=0;q.pad.r=1;}
    ticks();
    if(q.bub && q.bub!==b)n++;
    if(q.bub)stuck++;
    b=q.bub;
  }
  return [G.st,n,stuck/120];
}""")
print('Drachenfahrt', flight)
assert flight[0]=='win' and flight[1]==1 and flight[2]<2

load('atl')
aim = ev("""()=>[0,240,345,396,-345].map(v=>{
  const p=neu('atl'), e=G.L.ents.find(o=>o.type==='zapfi');
  p.x=e.gebiet.von+(v>=0?360:830); p.vx=v; p.y=G.L.raw(p.x); p.inv=100;
  let x;
  for(let i=0;i<420;i++){
    E.zapfi.u(e,1/120);
    if(e.z==='ziel' && x==null)x=e.zx;
    if(x!=null && x!==e.zx) throw Error('Ziel wandert');
    if(e.z==='taumel')return Math.round(e.x-p.x);
    if(x!=null)p.x+=v/120;
  }
  throw Error('Keine Landung');
})""")
print('Zapfis Abweichungen', aim)
assert max(map(abs,aim)) <= 6

# Beide Figuren folgen nur über die Tasten ↑ und ↓ der Sternspur.
# Schwimmtempo, Kollisionen und Sauerstoff werden normal simuliert.
load('kor')
dives = ev("""()=>[20,30,60,120].flatMap(hz=>['matti','piet'].map(w=>{
  Save.d=Save.neu(); Save.d.hero=w; startLevel('kor'); G.st='play'; G.skip=G.paused=true;
  UI.hudInit(); UI.hud(); bonusRein(null);
  const p=G.P[0], L=G.L, hp=p.hp, spur=[...L.stars];      // Kiste und Sterne des Fischschwarms kommen als Zugabe obendrauf
  const route=[p,...L.stars,{x:L.goalX+60,y:152}].map(s=>({x:s.x,y:s.y<190?150:s.y}));
  let j=0, luft=12;
  for(let i=0;i<90*hz && G.st==='play';i++){
    const x=p.x+20;
    while(j<route.length-2 && route[j+1].x<x)j++;
    const a=route[j], b=route[j+1], y=lerp(a.y,b.y,(x-a.x)/(b.x-a.x)), z=p.y+p.vy*.10;
    p.pad.j=+(z>y+3); p.pad.d=+(z<y-3);
    G.fr++; sim(1/hz);
    luft=Math.min(luft,p.tauch.luft);
  }
  const ok=!!L.erfolg && p.hp===hp && luft>0 && G.stars>=2*spur.length && spur.every(s=>s.got);
  Tauchen.aufraeumen();
  return [w,hz,ok,G.stars];
}))""")
print('Tauchroute', dives)
assert all(row[2] for row in dives)
load('boss')
assert ev("""()=>{
  const p=neu('boss',true,0),q=G.P[1],x=G.L.bossX;
  setze(p,x+90); setze(q,x+120); ticks(12); q.pad.r=1; ticks(345);
  return !!G.boss && G.P.every(o=>o.x-G.cam.x>=20 && o.x-G.cam.x<=VW-20 && !o.bub);
}""")
ev("""()=>{
  G.goal={x:G.P[0].x,y:G.P[0].y-260}; goalWin(); UI.result();
}""")
p.wait_for_function("document.getElementById('e-gb').naturalWidth===512")
assert ev("document.getElementById('e-t').textContent.includes('Grummel')")
assert not errors, errors
print('Abnahme OK')
b.close()
a.stop()
server.shutdown()
