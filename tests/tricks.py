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
BON="""async (hut)=>{ Save.d=Save.neu(); Save.d.hero='matti'; Save.d.two=true; Save.d.hat={matti:hut,piet:hut}; await loadFigs(); await Promise.all(['matti','piet'].map(w=>loadTrick(w))); }"""
# Jede Figur zeichnet jeden Trick und jeden Grind aus ihrem eigenen Bogen
for hut in ['none','pirate','knight','ninja','hero','batman','nacht','dino','feuer']:
    ev(BON, hut)
    fehlt=ev("""()=>{ const c=document.createElement('canvas').getContext('2d'), aus=[], leer=()=>{ const d=c.getImageData(0,0,300,300).data; let n=0; for(let i=3;i<d.length;i+=4) n+=d[i]>99; return n; };
      const zeig=(name,f)=>{ c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,300,300); c.translate(150,210); f(); const n=leer(); if(n<700) aus.push([name,n]); };
      for(const who of ['matti','piet']) { const bat=!LUFT[figKey(who)];
        for(const a in TRICKNAME) if(!bat||!LUFTB[a]) for(const u of [.1,.5,.8]) zeig(who+a+u,()=>trickBild(c,who,{a,t:u,d:1,u},u));
        for(const g in GRINDNAME) if(g&&(!bat||!LUFTB[g])) zeig(who+g,()=>LUFTB[g]?luftBild(c,who,g):grindBild(c,who,GRINDS[g]));
        if(!bat) zeig(who+'manual',()=>luftBild(c,who,'manual')); }
      return aus; }""")
    assert not fehlt, (hut, fehlt)
# Der Skatepark wird wirklich gefahren: rechts halten, an Rampen, vor Stangen und an ihrem Ende springen
for who in ['matti','piet']:
    ev(BON,'none')
    r=ev("""who=>{ Save.d.hero=who; Save.d.two=false; startLevel('dus'); G.st='play'; bonusRein(null);; G.skip=G.paused=true; UI.hudInit(); UI.hud();
      const L=G.L, q=G.P[0], T=new Set(), R=new Set(); let man=0, bub=0, letzte=-99, ende=G.L.goalX;
      for(let i=0;i<120*90 && G.st==='play' && q.x<ende-60;i++) {
        const stange=q.on?.kind==='rail', nah=L.plats.find(s=>s.kind==='rail'&&s.x-q.x>0&&s.x-q.x<150), kante=L.gaps.find(g=>g.x0-q.x>0&&g.x0-q.x<70);
        const los=(q.gr||q.on)&&i-letzte>30&&(stange?q.on.x+q.on.w-q.x<60:(q.gvy||0)<-150&&L.ground(q.x+45,G.t)>=L.ground(q.x+25,G.t)||nah||kante);
        if(los) { q.pad.jp=0; letzte=i; } q.pad.j=+(i-letzte<40); q.pad.r=1; q.pad.jp+=1/120; q.hp=5; G.fr++; sim(1/120);
        if(stange) R.add(q.gz); if(q.man>0) man++; if(q.bub) bub++; for(const a of q.tset||[]) T.add(a);
      } return {who,tricks:[...T],grinds:[...R],man,bub,x:q.x|0,ende,st:G.st,sterne:G.stars||q.stars||0}; }""",who)
    print(r)
    assert len(r['tricks'])>=6 and len(r['grinds'])>=3 and r['man']>0, r
# Haus auf der Skatestrecke: ohne Ducken fliegt man vom Brett und beginnt weiter hinten neu, beim dritten Mal hilft das Spiel; rechtzeitig geduckt geht es ohne Treffer durch
for hz in [30,60,120]:
    r=ev("""hz=>{ const F=(nr,duck,hp,inv)=>{ Save.d=Save.neu(); Save.d.hero='matti'; Save.d.two=false; startLevel('dus'); G.st='play'; G.skip=true; G.paused=false; UI.hudInit(); UI.hud();
      const p=G.P[0], e=G.L.ents.filter(q=>q.type==='sperre')[nr], x0=e.x-560; G.L.ents=G.L.ents.filter(q=>q.type==='sperre'); Input.clear(); enterMode(p,'skate'); Object.assign(p,{mode:'skate',x:x0,y:G.L.ground(x0,0),vx:600,vy:0,gr:true,hp,inv}); camSnap();
      let wuerfe=0, war=0; for(let i=0;i<hz*14 && p.x<e.x+300;i++) { Input.keys.ArrowDown=duck&&e.x-p.x<duck&&p.x<e.x?1:0; p.pad.d=0; tick(1/hz); if(p.wurf&&!war) wuerfe++; war=!!p.wurf; }
      Input.clear(); return [wuerfe, p.x>=e.x+300, p.hp, p.ko, !!p.bub]; };
      const aus=[F(0,0,4,0),F(1,0,4,0),F(0,0,.5,0),F(0,0,4,1.5),F(0,300,4,0),F(1,170,4,0)]; G.paused=true; return aus; }""",hz)
    print(hz,r)
    assert r[0]==[2,True,3,0,False] and r[1]==[2,True,3,0,False], r      # zweimal vom Brett, je ein halbes Herz, dann hindurch
    assert r[2]==[2,True,.5,0,False], r                                    # das letzte halbe Herz bleibt
    assert r[3][0]==2 and r[3][1], r                                       # auch kurz nach einem Treffer ist das Haus fest
    assert r[4]==[0,True,4,0,False] and r[5]==[0,True,4,0,False], r        # früh und knapp geduckt
assert not errors, errors
b.close(); a.stop(); server.shutdown()
print('OK')
