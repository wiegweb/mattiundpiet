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
    assert result[:3]==[True,6,False] and result[3]>=125
assert not errors,errors
b.close();a.stop();server.shutdown()
