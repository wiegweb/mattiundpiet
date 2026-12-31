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
def level(w):
    ev("id=>{G.skip=false;UI.load(id)}",w)
    p.wait_for_function("id=>G.st==='play' && G.id===id",arg=w)
    ev("G.skip=G.paused=true")
ev("""()=>{
  window.neuerWeg=(id,w)=>{
    Save.d=Save.neu();Save.d.hero=w;Save.d.grade[w]=1;startLevel(id);
    G.st='play';G.skip=G.paused=true;Input.clear();UI.hudInit();UI.hud();return G.P[0];
  };
  window.taktSchritt=p=>{G.fr++;sim(1/120);p.pad.jp+=1/120};
}""")
# Neue Gegnerkarten auch dann auslösen, wenn die zweite Figur vorläuft.
for welt,monster in [('dus','hopsi'),('atl','zapfi'),('kor','kiesel')]:
    level(welt)
    assert ev("""([id,typ])=>{
      Save.d=Save.neu();Save.d.two=true;startLevel(id);
      G.st='play';G.skip=false;G.paused=true;
      const e=G.L.ents.find(o=>o.type==='tipp'&&o.txt===typ);
      const [p,q]=G.P;
      p.x=e.x-420;q.x=e.x+1;q.bub=1;
      E.tipp.u(e);
      if(e.dead)return false;
      q.bub=0;E.tipp.u(e);
      G.skip=true;
      return !!e.dead&&G.kq.some(k=>k.k===typ);
    }""",[welt,monster])
    print('Karte im Koop',monster)
# Tatsächliche Pixel prüfen. Eine Kollision allein verrät keine fehlende Grafik.
for welt in ['dus','ost','tha']:
    level(welt)
    fehler=ev("""()=>{
      const f=[], cv=mk(700,144),c=cv.getContext('2d',{willReadFrequently:true});
      for(const q of G.L.plats){
        if(!['wolke','holz','bambus','fels','teller','schaukel'].includes(q.kind))continue;
        c.clearRect(0,0,700,144);c.save();
        c.translate(350-q.x-q.w/2,36-q.y);
        // Die Leuchtturmbretter sind nur von innen sichtbar.
        drawPlat(c,q.nur?{...q,nur:{a:0}}:q,0);c.restore();
        const d=c.getImageData(0,0,700,144).data;
        let l=700,r=0;
        for(let i=3;i<d.length;i+=4)if(d[i]>128){
          const x=(i>>2)%700;l=Math.min(l,x);r=Math.max(r,x);
        }
        if(l>=r || (['bambus','fels'].includes(q.kind)&&
           (Math.abs(l+r-700)>18||Math.abs(r-l-q.w)>q.w*.18)))f.push([q.kind,q.w,l,r]);
      }
      return f;
    }""")
    print('Grafik',welt,fehler)
    assert not fehler
for welt in ['ost','tha']:
    level(welt)
    for wer in ['piet','matti']:
        if welt=='ost':
            hinweis=ev("""w=>[false,true].map(springen=>{
              const p=neuerWeg('ost',w), L=G.L, v=L.verst[0];
              const stern=L.stars.find(s=>!s.nur&&s.x===v.c);
              Object.assign(p,{x:v.c-220,y:v.yu,gr:true});camSnap();
              p.pad.r=1;
              for(let i=0;i<180&&p.x<v.c+120;i++){
                if(springen&&!p.pad.j&&p.x>=v.c-60){p.pad.j=1;p.pad.jp=0}
                taktSchritt(p);
              }
              return [!!stern.got,!!v.da];
            })""",wer)
            print('Türstern im Laufen und Springen',wer,hinweis)
            assert hinweis==[[False,False],[True,True]]
        ergebnis=ev("""([id,w])=>{
          const p=neuerWeg(id,w), L=G.L, v=L.verst[0], e=L.ents.find(o=>o.type==='portal');
          const startX=v.c||v.x0-82;
          Object.assign(p,{x:startX,y:v.yu,gr:true});camSnap();
          const log=[];
          if(id==='ost'){
            const treppe=L.plats.filter(q=>q.nur===v);
            for(const q of treppe){
              p.pad.j=1;p.pad.jp=0;
              for(let i=0;i<140 && !e.zu;i++){
                const dx=q.x+q.w/2-p.x-p.vx*.052;
                p.pad.r=+(dx>7);p.pad.l=+(dx< -7);
                taktSchritt(p);
                if(p.gr&&i>10)break;
              }
              log.push([Math.round(p.x-v.x0),Math.round(v.yu-p.y),p.on===q]);
              if(e.zu)break;
            }
          }else{
            // Durchlaufen öffnet das Tor nicht. Die Lichter hängen über Kopfhöhe.
            p.pad.r=1;
            for(let i=0;i<300&&p.x<e.x;i++)taktSchritt(p);
            if(e.zu||v.lichter.some(l=>l.an))throw Error('Höhle ohne Sprung');
            for(const x of [v.lichter[1].x,v.lichter[0].x,e.x]){
              let sprang=false;
              for(let i=0;i<340&&!e.zu;i++){
                const dx=x-p.x-p.vx*.05;
                p.pad.r=+(dx>6);p.pad.l=+(dx< -6);
                if(!sprang&&Math.abs(dx)<38){sprang=true;p.pad.jp=0;p.pad.j=1}
                taktSchritt(p);
                if(sprang&&p.gr)break;
              }
              log.push([Math.round(p.x-v.x0),v.lichter.filter(l=>l.an).length]);
            }
          }
          return [v.hell,!!e.zu,log];
        }""",[welt,wer])
        print(welt,wer,ergebnis)
        assert ergebnis[:2]==[True,True]
# Leuchtturm: Ohne Licht oben angekommen, führt der Weg wieder hinunter, durch die Luke und mit ▼.
level('ost')
for wer in ['piet','matti']:
    for art in ['luke','runter']:
        weg=ev("""([w,art])=>{
          const p=neuerWeg('ost',w), v=G.L.verst[0], e=G.L.ents.find(o=>o.type==='portal');
          Object.assign(p,{x:e.x,y:v.yu-656,vx:0,vy:0,innen:v,gr:false,on:null});camSnap();
          for(let i=0;i<40;i++)taktSchritt(p);
          const oben=p.on===v.oben, zu=!e.zu;
          for(let i=0;i<900&&v.yu-p.y>20;i++){
            // erst die Etage verlassen, danach über die Bretter nach links und rechts bis zum Boden
            p.pad.d=+(art==='runter'&&p.on===v.oben);
            p.pad.l=+(art==='luke'&&p.on===v.oben || !!p.on&&p.on!==v.oben&&p.on.x+p.on.w/2>v.c);
            p.pad.r=+(!!p.on&&p.on!==v.oben&&p.on.x+p.on.w/2<=v.c);
            taktSchritt(p);
          }
          return [oben,zu,v.yu-p.y<21,p.innen===v,!e.zu];
        }""",[wer,art])
        print('Leuchtturm hinunter',wer,art,weg)
        assert weg==[True]*5
# Fluchttiere müssen vom Ruhebild in den Lauf und bis zum Versteck kommen.
for welt,tier in [('tha','affe'),('kor','echse')]:
    level(welt)
    lauf=ev("""([id,typ])=>{
      const p=neuerWeg(id,'piet');
      return G.L.ents.filter(e=>e.type===typ).map(e=>{
        const start=e.x;
        Object.assign(p,{x:e.x-190,y:e.y});
        let rennt=false;
        for(let i=0;i<1200&&!e.dead;i++){
          E[typ].u(e,1/120);
          if(e.st===2&&e.ph>0 || e.schritt>0)rennt=true;
        }
        return rennt&&!!e.dead&&e.x>start;
      })
    }""",[welt,tier])
    print(tier,len(lauf),lauf)
    assert lauf and all(lauf)
# Im Hafen von Bord springen. Im Bonus reichen die automatischen Absprünge.
level('dus')
for schub in [0,.25,.5,.75,1]:
    result=ev("""schub=>{
      const p=neuerWeg('dus','piet'),L=G.L;
      const x=L.plats.find(q=>q.kind==='schiff').x-1100;
      Object.assign(p,{x,y:L.raw(x),vx:650,gr:true});
      p.pad.r=schub;camSnap();
      const anBord=new Set();
      for(let i=0;i<800 && p.x<x+2400 && !p.bub;i++){
        if(p.on?.kind==='schiff'){
          anBord.add(p.on);
          if(p.on.x+p.on.w-p.x<80){p.pad.jp=0;p.pad.j=1}
        }
        taktSchritt(p);
      }
      return [anBord.size,!!p.bub,p.x>=x+2400];
    }""",schub)
    print('Medienhafen',schub,result)
    assert result==[2,False,True]
for schub in [0,.5,1]:
    result=ev("""schub=>{
      const p=neuerWeg('dus','matti');
      bonusRein(null);
      const L=G.L;
      p.pad.r=schub;
      let loops=0,sturz=false,peak=0;
      for(let i=0;i<11000 && G.st==='play';i++){
        const vorher=p.loop;
        taktSchritt(p);
        if(p.loop&&!vorher)loops++;
        if(p.bub)sturz=true;
        peak=Math.max(peak,p.vx);
      }
      return [G.st==="win",loops,sturz,L.stars.filter(a=>a.got).length,Math.round(peak)];
    }""",schub)
    print('Skatepark',schub,result)
    assert result[:3]==[True,6,False] and 50<=result[3]<=110      # Mitfahren allein bringt absichtlich wenig
# Fahrten mit und ohne Sprung, jeweils vom Bonusstart bis zur Wertung.
# Die Zielringe müssen auf der hohen Spur liegen, die untere bleibt frei.
for welt in ['atl','lan','tha']:
    level(welt)
    for wer,gas in [('matti',0),('piet',1)]:
        daten=ev("""([id,wer,gas])=>['unten','halten','dauer','pfeil','kurz','ziel'].map(stil=>{
          const ziel=stil==='ziel', springen=ziel||stil==='pfeil'||stil==='kurz';
          const p=neuerWeg(id,wer);
          G.t=springen?81:13;
          bonusRein(null);
          const L=G.L, marker=L.ents.filter(e=>e.type==='sprungpfeil');
          let i=0, ab=-1000, salto=false, sturz=false, feuer=-1000;
          G.paused=false;
          for(let t=0;t<7200 && G.st==='play';t++){
            if(springen && i<marker.length && p.x>=marker[i].x){
              salto=marker[i++].doppelt;ab=t;
            }
            const dx=L.fahrziele[0].x-p.x;
            if(ziel && id==='lan' && dx<=535 && feuer<0) feuer=t;
            const duck=ziel && id!=='lan' && L.fahrziele.some(q=>
              q.x-p.x<(id==='atl'?1800:380) && q.x-p.x>-100);
            const n=t-ab;
            const kurz=n<18 || (salto && n>=38 && n<56);
            const lang=n<115 && !(salto && n>=42 && n<46);
            Input.touch[0]={r:gas,d:duck,j:t-feuer<22||stil==='halten'||(stil==='dauer' && t%40<18)||
                                   (springen && (stil==='kurz'?kurz:lang))};
            tick(1/120);
            if(p.bub)sturz=true;
          }
          G.paused=true;
          return [G.st,sturz,L.sprungringe.filter(r=>r.done).length,L.stars.length,
                  L.stars.filter(s=>s.sprung&&s.got).length,Save.d.bonus[id].v, G.stars, L.jubel!=null,
                  L.fahrziele.filter(e=>e.done).length, G.ende[3]];
        })""",[welt,wer,gas])
        unten,halten,dauer,oben,kurz,ziel=daten
        print(welt,wer,'ohne Sprung, halten, Dauertippen, gezielt lang, kurz und Sonderaufgabe',daten)
        assert unten[:3]==halten[:3]==['win',False,0] and dauer[0]=='win'
        assert all(not probe[7] and probe[2]<3 for probe in (unten,halten,dauer))
        for probe in (oben,kurz):
            assert probe[:3]==['win',False,3] and probe[7] and probe[6]>=unten[6]+20
            assert probe[3]==unten[3] and min(probe[5],unten[5])>0
        assert oben[4]>=10
        assert ziel[:3]==['win',False,3] and ziel[8]==(3 if welt=='tha' else 1)
        assert ziel[9] and ziel[6]>=oben[6]
        if welt!='atl' or not gas:
            assert oben[8]==0 and ziel[6]>oben[6]

# Beide treffen denselben Ring. Die Serie zählt für das Team, jeder Ring nur einmal.
assert ev("""()=>{
  Save.d=Save.neu(); Save.d.two=true; startLevel('tha'); bonusRein(null);
  const L=G.L;
  for(const r of L.sprungringe){
    for(const p of G.P) Object.assign(p,{x:r.x,y:r.y+60});
    E.ring.u(r,1/120); E.ring.u(r,1/120);
  }
  const blume=L.fahrziele[0];
  for (const p of G.P) Object.assign(p,{x:blume.x,gr:true,duck:true});
  E.fahrziel.u(blume); E.fahrziel.u(blume);
  const komplett=G.stars===3*3+30+2 && L.jubel!=null;
  bonusNeu();
  return komplett && G.stars===0 && !G.L.fahrziele.some(e=>e.done) && G.L.jubel==null && G.L.sprungringe.every(e=>!e.done);
}""")

# Einen Fund im Bonus erzwingen. Auch nach einem Neustart im Bonus müssen
# beide Kinder am Ausgang genau ihre ursprüngliche Ausrüstung zurückhaben.
assert ev("""()=>{
  Save.d=Save.neu();Save.d.two=true; startLevel('tha');
  G.st='play';G.skip=G.paused=true;Input.clear();UI.hudInit();UI.hud();
  const [p,q]=G.P,L=G.L,tor=L.ents.find(e=>e.type==='portal');
  Object.assign(p,{sz:'magnet',hp:2,dcd:1.75});
  Object.assign(q,{sz:'schild',blase:0,lade:3.25,hp:3});
  G.stars=17;G.time=87;
  bonusRein(tor);
  const fund=()=>{for(const r of G.P)fundNehmen({was:'spez',id:r===p?'schild':'magnet',x:r.x,y:r.y},r)};
  fund();
  if(p.sz!=='schild'||q.sz!=='magnet') return false;
  bonusNeu();
  if(p.sz!=='magnet'||q.sz!=='schild')return false;
  fund();
  let rekord=0;
  q.pad.r=1;
  for(let i=0;i<7200 && G.st==='play';i++){
    taktSchritt(p);
    for(const r of G.P) if(!r.bub&&!r.ko)rekord=Math.max(rekord,r.vx);
  }
  const bank=Save.d.bank;
  if(G.st!=='win'||!bank||bank!==G.stars||Save.d.bonus.tha.v!==kmh(rekord))return false;
  for(let i=0;i<600 && (G.bonus||G.blende);i++){
    if(G.blende)blendeSchritt(1/120);else taktSchritt(p);
  }
  return !G.blende&&!G.bonus&&G.L===L&&G.stars===17&&G.time===87&&Save.d.bank===bank
    &&p.sz==='magnet'&&q.sz==='schild'&&p.hp===2&&q.hp===3&&p.dcd===1.75
    &&!q.blase&&q.lade===3.25;
}""")
print('Bonus, Neustart, gemeinsames Höchsttempo und Rückkehr im Koop OK')
assert not errors,errors
b.close();a.stop();server.shutdown()
